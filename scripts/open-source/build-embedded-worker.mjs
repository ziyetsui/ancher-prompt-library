/**
 * Build a deterministic, self-contained Worker for an owner-authorized direct
 * deployment when Wrangler OAuth is unavailable. The normal Git-connected
 * production path remains Workers Static Assets via wrangler.jsonc.
 */
import { createHash } from 'node:crypto'
import { readFile, readdir, stat, writeFile } from 'node:fs/promises'
import { extname, join, relative, resolve, sep } from 'node:path'
import { gzipSync } from 'node:zlib'

import { validatePublicProjectionDirectory } from './validate-public-projection.mjs'

const root = resolve(import.meta.dirname, '../..')
const assetRoot = resolve(root, 'prototype')
const output = process.env.ANCHER_EMBEDDED_WORKER_OUT
const projection = validatePublicProjectionDirectory(resolve(root, 'data/public'))
const releasedProjection = projection.state === 'released'
const securityHeaders = parseGlobalHeaders(await readFile(resolve(assetRoot, '_headers'), 'utf8'))

if (releasedProjection) delete securityHeaders['X-Robots-Tag']

if (!output) {
  throw new Error('ANCHER_EMBEDDED_WORKER_OUT is required')
}

const ignored = new Set(['/_headers', '/README.md'])
const fileNames = await walk(assetRoot)
const files = {}

for (const absolutePath of fileNames) {
  const route = `/${relative(assetRoot, absolutePath).split(sep).join('/')}`
  if (ignored.has(route)) continue
  const bytes = await readFile(absolutePath)
  files[route] = {
    body: bytes.toString('base64'),
    etag: `\"${createHash('sha256').update(bytes).digest('hex')}\"`,
    type: contentType(absolutePath),
  }
}

const canonicalFiles = JSON.stringify(Object.fromEntries(
  Object.entries(files).sort(([left], [right]) => left.localeCompare(right, 'en')),
))
const compressedFiles = gzipSync(Buffer.from(canonicalFiles), { level: 9 }).toString('base64')
const release = createHash('sha256').update(canonicalFiles).digest('hex').slice(0, 40)
const source = `/* Generated from prototype/ by build-embedded-worker.mjs. */
const COMPRESSED_FILES = ${JSON.stringify(compressedFiles)};
const RELEASE = ${JSON.stringify(release)};
const CANONICAL_HOST = 'ancher.us';
const SECURITY_HEADERS = ${JSON.stringify(securityHeaders)};
let filesPromise;

addEventListener('fetch', (event) => event.respondWith(handle(event.request)));

async function handle(request) {
  const files = await getFiles();
  const url = new URL(request.url);
  if (url.hostname.toLowerCase() === 'www.' + CANONICAL_HOST) {
    url.protocol = 'https:';
    url.hostname = CANONICAL_HOST;
    url.port = '';
    return redirectResponse(url.toString(), 301);
  }
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return respondText('Method Not Allowed', 405, { Allow: 'GET, HEAD' }, request.method);
  }
  const redirect = canonicalRedirect(url);
  if (redirect) return redirectResponse(redirect, 308);
  const assetPath = resolveAssetPath(url.pathname, files);
  const missing = !assetPath;
  const entry = missing ? files['/404.html'] : files[assetPath];
  if (!entry) return respondText('Not Found', 404, {}, request.method);
  const headers = new Headers(SECURITY_HEADERS);
  headers.set('Content-Type', entry.type);
  headers.set('ETag', entry.etag);
  headers.set('X-Ancher-Release', RELEASE);
  headers.set('Cache-Control', entry.type.startsWith('text/html') || assetPath?.endsWith('.js') || assetPath?.endsWith('.css')
    ? 'public, max-age=0, must-revalidate'
    : 'public, max-age=3600');
  if (!missing && request.headers.get('If-None-Match') === entry.etag) {
    return new Response(null, { status: 304, headers });
  }
  const body = request.method === 'HEAD' ? null : decode(entry.body);
  return new Response(body, { status: missing ? 404 : 200, headers });
}

function canonicalRedirect(url) {
  if (url.pathname !== '/' && url.pathname.endsWith('/')) {
    url.pathname = url.pathname.replace(/\\/+$/, '');
    return url.toString();
  }
  if (url.pathname === '/index.html') {
    url.pathname = '/';
    return url.toString();
  }
  if (url.pathname.endsWith('/index.html')) {
    url.pathname = url.pathname.slice(0, -'/index.html'.length) || '/';
    return url.toString();
  }
  return null;
}

function resolveAssetPath(pathname, files) {
  if (pathname === '/') return '/index.html';
  if (files[pathname]) return pathname;
  const directoryIndex = pathname + '/index.html';
  return files[directoryIndex] ? directoryIndex : null;
}

function getFiles() {
  if (!filesPromise) {
    const bytes = decode(COMPRESSED_FILES);
    const decompressed = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    filesPromise = new Response(decompressed).json();
  }
  return filesPromise;
}

function respondText(text, status, extra, method) {
  const headers = new Headers({ ...SECURITY_HEADERS, ...extra });
  headers.set('Content-Type', 'text/plain; charset=utf-8');
  headers.set('X-Ancher-Release', RELEASE);
  return new Response(method === 'HEAD' ? null : text, { status, headers });
}

function redirectResponse(location, status) {
  const headers = new Headers(SECURITY_HEADERS);
  headers.set('Location', location);
  headers.set('X-Ancher-Release', RELEASE);
  return new Response(null, { status, headers });
}

function decode(value) {
  return Uint8Array.from(atob(value), (character) => character.charCodeAt(0));
}
`

await writeFile(resolve(output), source, 'utf8')
console.log(JSON.stringify({ bytes: Buffer.byteLength(source), files: Object.keys(files).length, output: resolve(output), release }))

async function walk(directory) {
  const result = []
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const absolutePath = join(directory, entry.name)
    if (entry.isDirectory()) result.push(...await walk(absolutePath))
    else if (entry.isFile() && (await stat(absolutePath)).size <= 25 * 1024 * 1024) result.push(absolutePath)
  }
  return result.sort((left, right) => left.localeCompare(right, 'en'))
}

function contentType(path) {
  return ({
    '.css': 'text/css; charset=utf-8',
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.txt': 'text/plain; charset=utf-8',
    '.xml': 'application/xml; charset=utf-8',
  })[extname(path).toLowerCase()] ?? 'application/octet-stream'
}

function parseGlobalHeaders(source) {
  const headers = {}
  let inGlobalBlock = false

  for (const rawLine of source.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (line === '/*') {
      inGlobalBlock = true
      continue
    }
    if (!inGlobalBlock) continue
    if (line.startsWith('/')) break
    if (!line) continue

    const separator = line.indexOf(':')
    if (separator < 1) throw new Error(`Invalid global header line in prototype/_headers: ${line}`)
    headers[line.slice(0, separator)] = line.slice(separator + 1).trim()
  }

  const required = ['Content-Security-Policy', 'Referrer-Policy', 'X-Content-Type-Options', 'X-Frame-Options']
  for (const name of required) {
    if (!headers[name]) throw new Error(`prototype/_headers global block is missing ${name}`)
  }
  return headers
}
