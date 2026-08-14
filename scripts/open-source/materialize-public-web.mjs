import { existsSync } from 'node:fs'
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, relative, resolve, sep } from 'node:path'

import { canonicalJson, validatePublicPromptItem } from '../../packages/content-schema/src/index.mjs'
import { validatePublicProjectionDirectory } from './validate-public-projection.mjs'

const ROOT = resolve(import.meta.dirname, '../..')
const PUBLIC_WEB_MANIFEST = 'public-web-manifest.json'

/**
 * Materializes only an already-released public projection into Worker-served
 * static pages. Empty/first-release-pending states retain the fixture noindex
 * boundary; a pending update never replaces a previously released frontend.
 */
export async function materializePublicWeb(projectRoot = ROOT) {
  const root = resolve(projectRoot)
  const publicData = resolve(root, 'data/public')
  const prototype = resolve(root, 'prototype')
  const projection = validatePublicProjectionDirectory(publicData)
  const priorWebManifest = await readOptionalJson(resolve(prototype, PUBLIC_WEB_MANIFEST))

  if (projection.state === 'pending') {
    if (!priorWebManifest) await assertFixtureNoindex(prototype)
    return { state: 'pending', generated: 0, retainedRelease: priorWebManifest?.releaseId ?? null }
  }

  if (projection.state === 'empty') {
    await removePriorGeneratedFiles(prototype, priorWebManifest)
    await setIndexRobots(prototype, false)
    await writeSitemap(prototype, [])
    await rm(resolve(prototype, PUBLIC_WEB_MANIFEST), { force: true })
    await assertFixtureNoindex(prototype)
    return { state: 'empty', generated: 0, retainedRelease: null }
  }

  const manifest = projection.manifest
  if (projection.state !== 'released' || !/^[a-f0-9]{40}$/.test(manifest.release.id)) {
    throw new Error('frontend publication requires a released manifest with an immutable Git SHA')
  }
  if (manifest.itemCount < 1) throw new Error('released frontend publication requires at least one approved public item')

  const prompts = await readPublicPrompts(publicData, manifest)
  await removePriorGeneratedFiles(prototype, priorWebManifest)
  const generatedPaths = []
  const indexable = prompts.filter((prompt) => prompt.canonicalNoindex === 'index')

  generatedPaths.push(await writePage(prototype, 'library/index.html', renderLibrary(prompts, manifest, indexable.length > 0)))
  for (const prompt of prompts) {
    generatedPaths.push(await writePage(prototype, `p/${prompt.slug}-${prompt.id}/index.html`, renderPrompt(prompt, manifest)))
  }
  generatedPaths.push(await writePage(prototype, 'public-release.json', canonicalJson(manifest)))

  await setIndexRobots(prototype, true)
  await writeSitemap(prototype, [
    { route: '/', lastmod: manifest.generatedAt },
    { route: '/library', lastmod: manifest.generatedAt },
    ...indexable.map((prompt) => ({ route: `/p/${prompt.slug}-${prompt.id}`, lastmod: manifest.generatedAt })),
  ])

  const webManifest = {
    schemaVersion: 'public-web.v1',
    releaseId: manifest.release.id,
    projectionSchemaVersion: manifest.projectionSchemaVersion,
    generatedFrom: manifest.generatedAt,
    generatedPaths: generatedPaths.sort((left, right) => left.localeCompare(right, 'en')),
    indexablePromptCount: indexable.length,
    promptCount: prompts.length,
  }
  await writeFile(resolve(prototype, PUBLIC_WEB_MANIFEST), canonicalJson(webManifest), 'utf8')
  return { state: 'released', generated: generatedPaths.length, retainedRelease: manifest.release.id }
}

async function readPublicPrompts(publicData, manifest) {
  const paths = manifest.managedPaths.filter((path) => path.startsWith('prompts/'))
  const prompts = []
  for (const path of paths) {
    const value = JSON.parse(await readFile(resolveChild(publicData, path), 'utf8'))
    validatePublicPromptItem(value, { path })
    assertRenderablePrompt(value, path)
    prompts.push(value)
  }
  if (prompts.length !== manifest.itemCount) throw new Error('released prompt count does not match manifest')
  return prompts.sort((left, right) => left.slug.localeCompare(right.slug, 'en') || left.id.localeCompare(right.id, 'en'))
}

function assertRenderablePrompt(prompt, path) {
  for (const [field, value] of [['title', prompt.content?.title], ['summary', prompt.content?.summary]]) {
    if (typeof value !== 'string' || !value.trim()) throw new Error(`${path} needs a public ${field} before frontend publication`)
  }
  if (!prompt.sources?.some((source) => typeof source.permalink === 'string')) throw new Error(`${path} needs public source attribution before frontend publication`)
  if (prompt.canonicalNoindex === 'index') {
    const reusable = prompt.provenance?.authorPrompt?.text ?? prompt.provenance?.reconstructedPrompt?.prompt ?? prompt.content?.canonicalPrompt
    if (typeof reusable !== 'string' || !reusable.trim()) throw new Error(`${path} cannot be indexable without public reusable prompt text`)
  }
}

function renderLibrary(prompts, manifest, indexable) {
  const cards = prompts.map((prompt) => `<article class="prompt-tile">
    <p class="tile-meta"><span>${escapeHtml(prompt.models.join(', ') || 'Model unavailable')}</span><span>${escapeHtml(prompt.locale)}</span></p>
    <h2><a href="/p/${escapeHtml(prompt.slug)}-${escapeHtml(prompt.id)}">${escapeHtml(prompt.content.title)}</a></h2>
    <p>${escapeHtml(prompt.content.summary)}</p>
    <p class="tile-source">${escapeHtml(prompt.sources[0]?.displayAuthor ?? 'Attributed source')} · ${escapeHtml(prompt.provenance.reconstructedPrompt?.label ?? (prompt.provenance.authorPromptPresent ? 'Author-provided prompt' : 'Reviewed prompt'))}</p>
  </article>`).join('\n')
  const body = `<main id="main"><section class="collection-hero"><div class="shell"><p class="strap">Released public catalogue</p><h1>Reviewed AI <em>Prompt Library</em></h1><p class="hero-lede">Every record passed the CMS attribution, rights, English editorial and publication gates before entering this immutable release.</p><p class="gate-note">Release ${escapeHtml(manifest.release.id)} · ${prompts.length} approved prompt${prompts.length === 1 ? '' : 's'}</p></div></section><section class="gallery"><div class="shell"><div class="prompt-list">${cards}</div></div></section></main>`
  return pageShell({
    title: 'Reviewed AI Prompt Library | Ancher',
    description: 'A released, source-attributed collection of reviewed AI prompts.',
    route: '/library',
    robots: indexable ? 'index,follow' : 'noindex,follow',
    releaseId: manifest.release.id,
    body,
    schema: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Ancher reviewed AI Prompt Library', numberOfItems: prompts.length },
  })
}

function renderPrompt(prompt, manifest) {
  const route = `/p/${prompt.slug}-${prompt.id}`
  const source = prompt.sources[0]
  const reconstructed = prompt.provenance.reconstructedPrompt
  const author = prompt.provenance.authorPrompt
  const reusablePrompt = author?.text ?? reconstructed?.prompt ?? prompt.content.canonicalPrompt
  const promptLabel = author ? 'Author-provided prompt' : reconstructed ? reconstructed.label : 'Reviewed English prompt'
  const media = prompt.media.map((entry) => `<li><a href="${escapeHtml(entry.url)}" rel="noreferrer">${escapeHtml(entry.altText)}</a> · ${escapeHtml(entry.kind)}</li>`).join('')
  const body = `<main id="main"><section class="detail-hero"><div class="shell"><p class="strap">${escapeHtml(prompt.locale)} / ${escapeHtml(promptLabel)}</p><h1 class="detail-title">${escapeHtml(prompt.content.title)}</h1><p>${escapeHtml(prompt.content.summary)}</p></div></section><div class="shell detail-grid"><aside class="detail-evidence"><dl class="source-box"><dt>Source</dt><dd>${escapeHtml(source?.displayAuthor ?? 'Attributed creator')}</dd><dt>Source language</dt><dd>${escapeHtml(source?.sourceLanguage ?? 'Unavailable')}</dd><dt>Models</dt><dd>${escapeHtml(prompt.models.join(', ') || 'Unavailable')}</dd><dt>Revision</dt><dd>${escapeHtml(prompt.contentRevisionHash)}</dd></dl><a class="source-action" href="${escapeHtml(source?.permalink)}" target="_blank" rel="noreferrer">View original source ↗</a>${media ? `<ul>${media}</ul>` : ''}</aside><article><section class="prompt-block"><p class="strap">01 / Reviewed result</p><h2>${escapeHtml(promptLabel)}</h2><div class="prompt-text">${escapeHtml(reusablePrompt ?? 'No reusable public prompt text is available.')}</div></section>${reconstructed ? `<section class="prompt-block"><p class="strap">02 / Reconstruction evidence</p><h2>${escapeHtml(reconstructed.confidence)} confidence</h2><p>${escapeHtml(reconstructed.evidenceBasis)}</p></section>` : ''}<section class="prompt-block"><p class="strap">03 / Release provenance</p><p>Public release ${escapeHtml(manifest.release.id)} · content hash ${escapeHtml(prompt.contentHash)}</p></section></article></div></main>`
  return pageShell({
    title: `${prompt.content.title} — AI Prompt | Ancher`,
    description: prompt.content.summary,
    route,
    robots: `${prompt.canonicalNoindex},follow`,
    releaseId: manifest.release.id,
    body,
    schema: { '@context': 'https://schema.org', '@type': 'CreativeWork', name: prompt.content.title, url: absolute(route), isBasedOn: source?.permalink, inLanguage: prompt.locale },
  })
}

function pageShell({ title, description, route, robots, releaseId, schema, body }) {
  const canonical = absolute(route)
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="${escapeHtml(description)}">
    <meta name="robots" content="${escapeHtml(robots)}">
    <link rel="canonical" href="${canonical}">
    <link rel="stylesheet" href="/seo-pages.css">
    <title>${escapeHtml(title)}</title>
    <script type="application/ld+json">${jsonLd(schema)}</script>
  </head>
  <body><header class="page-nav"><div class="shell nav-inner"><a class="brand" href="/">ANCHER / PROMPT LIBRARY</a><nav class="nav-links"><a href="/library">Released library</a><a href="/source-policy">Source policy</a></nav></div></header>${body}<footer class="page-footer"><div class="shell footer-grid"><p class="brand">ANCHER / OPEN PROMPT INTELLIGENCE</p><p>Release ${escapeHtml(releaseId)}</p></div></footer></body>
</html>\n`
}

async function writePage(prototype, path, content) {
  const target = resolveChild(prototype, path)
  await mkdir(dirname(target), { recursive: true })
  await writeFile(target, content, 'utf8')
  return path
}

async function removePriorGeneratedFiles(prototype, manifest) {
  if (!manifest) return
  if (manifest.schemaVersion !== 'public-web.v1' || !Array.isArray(manifest.generatedPaths)) throw new Error('existing public web manifest is invalid')
  for (const path of manifest.generatedPaths) {
    if (!isGeneratedWebPath(path)) throw new Error(`refusing to remove unmanaged frontend path: ${String(path)}`)
    await rm(resolveChild(prototype, path), { force: true })
  }
}

async function setIndexRobots(prototype, released) {
  const indexPath = resolve(prototype, 'index.html')
  const headersPath = resolve(prototype, '_headers')
  let index = await readFile(indexPath, 'utf8')
  const robots = released ? 'index,follow' : 'noindex,follow'
  if (/<meta\s+name=["']robots["'][^>]*>/i.test(index)) {
    index = index.replace(/<meta\s+name=["']robots["'][^>]*>/i, `<meta name="robots" content="${robots}" />`)
  } else {
    index = index.replace(/(<meta\s+name=["']viewport["'][^>]*>)/i, `$1\n    <meta name="robots" content="${robots}" />`)
  }
  await writeFile(indexPath, index, 'utf8')

  let headers = await readFile(headersPath, 'utf8')
  headers = headers.replace(/^[ \t]*X-Robots-Tag:[ \t]*(?:noindex|index),[ \t]*follow[ \t]*\r?\n/gim, '')
  if (!released) headers = headers.replace(/(\s+X-Frame-Options:\s*DENY\s*\n)/i, `$1  X-Robots-Tag: noindex, follow\n`)
  await writeFile(headersPath, headers, 'utf8')
}

async function assertFixtureNoindex(prototype) {
  const [index, headers] = await Promise.all([
    readFile(resolve(prototype, 'index.html'), 'utf8'),
    readFile(resolve(prototype, '_headers'), 'utf8'),
  ])
  if (!/<meta\s+name=["']robots["'][^>]*content=["']noindex,follow["']/i.test(index)) throw new Error('fixture home must carry a noindex robots meta tag')
  if (!/^\s*X-Robots-Tag:\s*noindex,\s*follow\s*$/im.test(headers)) throw new Error('fixture assets must carry a global X-Robots-Tag noindex header')
}

async function writeSitemap(prototype, entries) {
  const body = entries.map(({ route, lastmod }) => `  <url><loc>${escapeXml(absolute(route))}</loc><lastmod>${escapeXml(lastmod.slice(0, 10))}</lastmod></url>`).join('\n')
  await writeFile(resolve(prototype, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body ? `\n${body}\n` : ''}</urlset>\n`, 'utf8')
}

async function readOptionalJson(path) {
  if (!existsSync(path)) return null
  return JSON.parse(await readFile(path, 'utf8'))
}

function isGeneratedWebPath(path) {
  return typeof path === 'string' && (path === 'library/index.html' || path === 'public-release.json' || /^p\/[a-z0-9-]+-[a-z0-9_-]+\/index\.html$/.test(path))
}

function resolveChild(root, path) {
  const target = resolve(root, path)
  const child = relative(root, target)
  if (child === '..' || child.startsWith(`..${sep}`)) throw new Error(`path escapes generated root: ${path}`)
  return target
}

function absolute(route) {
  return new URL(route, 'https://ancher.us').href
}

function escapeHtml(value = '') {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;')
}

function escapeXml(value) {
  return escapeHtml(value)
}

function jsonLd(value) {
  return JSON.stringify(value).replaceAll('<', '\\u003c')
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const result = await materializePublicWeb()
    console.log(`public web materialization passed: ${result.state}, ${result.generated} generated file(s)${result.retainedRelease ? `, release ${result.retainedRelease}` : ''}`)
  } catch (error) {
    console.error(`public web materialization failed: ${error instanceof Error ? error.message : String(error)}`)
    process.exitCode = 1
  }
}
