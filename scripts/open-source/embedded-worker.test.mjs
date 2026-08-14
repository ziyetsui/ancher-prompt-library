import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import test from 'node:test'
import vm from 'node:vm'

const root = resolve(import.meta.dirname, '../..')

test('embedded direct-release worker inherits the governed global security headers', async (context) => {
  const directory = await mkdtemp(join(tmpdir(), 'ancher-embedded-worker-'))
  const output = join(directory, 'worker.mjs')
  context.after(() => rm(directory, { recursive: true, force: true }))

  execFileSync(process.execPath, ['scripts/open-source/build-embedded-worker.mjs'], {
    cwd: root,
    env: { ...process.env, ANCHER_EMBEDDED_WORKER_OUT: output },
    stdio: 'pipe',
  })

  const generated = await readFile(output, 'utf8')
  assert.ok(Buffer.byteLength(generated) < 180_000, 'direct-release artifact should stay small enough for an audited upload')
  const match = generated.match(/const SECURITY_HEADERS = (\{.*?\});\n/)
  assert.ok(match, 'generated Worker must contain its serialized global headers')
  const headers = JSON.parse(match[1])

  assert.match(headers['Content-Security-Policy'], /script-src[^;]*https:\/\/platform\.twitter\.com/)
  assert.match(headers['Content-Security-Policy'], /img-src[^;]*https:\/\/pbs\.twimg\.com/)
  assert.match(headers['Content-Security-Policy'], /media-src[^;]*https:\/\/video\.twimg\.com/)
  assert.match(headers['Content-Security-Policy'], /frame-src[^;]*https:\/\/platform\.twitter\.com/)
  assert.equal(headers['X-Robots-Tag'], 'noindex, follow')

  let fetchListener
  const sandbox = {
    Blob,
    DecompressionStream,
    Headers,
    Request,
    Response,
    URL,
    Uint8Array,
    atob,
    addEventListener(type, listener) {
      if (type === 'fetch') fetchListener = listener
    },
  }
  vm.runInNewContext(generated, sandbox)
  assert.equal(typeof fetchListener, 'function')

  let responsePromise
  fetchListener({
    request: new Request('https://ancher.us/data.js'),
    respondWith(value) { responsePromise = value },
  })
  const response = await responsePromise
  assert.equal(response.status, 200)
  assert.match(await response.text(), /fixture-2026\.08\.15-x-embed-r1/)
  assert.equal(response.headers.get('content-security-policy'), headers['Content-Security-Policy'])
})
