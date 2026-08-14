import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import test from 'node:test'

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
  const match = generated.match(/const SECURITY_HEADERS = (\{.*?\});\n\naddEventListener/s)
  assert.ok(match, 'generated Worker must contain its serialized global headers')
  const headers = JSON.parse(match[1])

  assert.match(headers['Content-Security-Policy'], /script-src[^;]*https:\/\/platform\.twitter\.com/)
  assert.match(headers['Content-Security-Policy'], /img-src[^;]*https:\/\/pbs\.twimg\.com/)
  assert.match(headers['Content-Security-Policy'], /media-src[^;]*https:\/\/video\.twimg\.com/)
  assert.match(headers['Content-Security-Policy'], /frame-src[^;]*https:\/\/platform\.twitter\.com/)
  assert.equal(headers['X-Robots-Tag'], 'noindex, follow')
})
