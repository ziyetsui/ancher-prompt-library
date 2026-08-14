import assert from 'node:assert/strict'
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

import { exportApprovedProjection, writeProjection } from '../../packages/content-exporter/src/index.mjs'
import { approvedItem } from '../../packages/content-exporter/test/fixtures/approved-items.mjs'
import { materializePublicWeb } from './materialize-public-web.mjs'

const generatedAt = '2026-08-15T00:00:00.000Z'

async function workspace() {
  const root = await mkdtemp(join(tmpdir(), 'ancher-public-web-'))
  await mkdir(join(root, 'data/public'), { recursive: true })
  await mkdir(join(root, 'prototype'), { recursive: true })
  await writeFile(join(root, 'prototype/index.html'), '<head><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex,follow" /></head>\n', 'utf8')
  await writeFile(join(root, 'prototype/_headers'), '/*\n  X-Frame-Options: DENY\n  X-Robots-Tag: noindex, follow\n', 'utf8')
  await writeFile(join(root, 'prototype/sitemap.xml'), '<?xml version="1.0"?><urlset></urlset>\n', 'utf8')
  return root
}

test('empty projection preserves fixture noindex and generates no public pages', async () => {
  const root = await workspace()
  try {
    await writeFile(join(root, 'data/public/.gitkeep'), '', 'utf8')
    const result = await materializePublicWeb(root)
    assert.equal(result.state, 'empty')
    assert.match(await readFile(join(root, 'prototype/index.html'), 'utf8'), /noindex,follow/)
    assert.match(await readFile(join(root, 'prototype/_headers'), 'utf8'), /X-Robots-Tag: noindex, follow/)
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})

test('pending projection cannot cross the frontend publication gate', async () => {
  const root = await workspace()
  try {
    await writeProjection(join(root, 'data/public'), exportApprovedProjection({ items: [approvedItem()], generatedAt }))
    const result = await materializePublicWeb(root)
    assert.equal(result.state, 'pending')
    assert.match(await readFile(join(root, 'prototype/index.html'), 'utf8'), /noindex,follow/)
    await assert.rejects(readFile(join(root, 'prototype/library/index.html'), 'utf8'))
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})

test('released projection removes the fixture blanket and materializes only reviewed public pages', async () => {
  const root = await workspace()
  try {
    const release = { state: 'released', id: 'e'.repeat(40), commitShaPlaceholder: '${GIT_COMMIT_SHA}' }
    await writeProjection(join(root, 'data/public'), exportApprovedProjection({ items: [approvedItem()], generatedAt, release }))
    const result = await materializePublicWeb(root)
    assert.equal(result.state, 'released')
    assert.equal(result.generated, 3)
    assert.match(await readFile(join(root, 'prototype/index.html'), 'utf8'), /content="index,follow"/)
    assert.doesNotMatch(await readFile(join(root, 'prototype/_headers'), 'utf8'), /X-Robots-Tag/)
    assert.match(await readFile(join(root, 'prototype/library/index.html'), 'utf8'), /Released public catalogue/)
    assert.match(await readFile(join(root, 'prototype/p/alpha-prompt-prompt_alpha/index.html'), 'utf8'), /Example creator/)
    assert.match(await readFile(join(root, 'prototype/sitemap.xml'), 'utf8'), /alpha-prompt-prompt_alpha/)
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})
