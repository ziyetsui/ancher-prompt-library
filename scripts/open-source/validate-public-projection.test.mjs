import assert from 'node:assert/strict'
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

import { exportApprovedProjection, writeProjection } from '../../packages/content-exporter/src/index.mjs'
import { approvedItem } from '../../packages/content-exporter/test/fixtures/approved-items.mjs'
import { validatePublicProjectionDirectory } from './validate-public-projection.mjs'

const generatedAt = '2026-08-15T00:00:00.000Z'

async function temporaryDirectory() {
  return mkdtemp(join(tmpdir(), 'ancher-public-validation-'))
}

test('a lone empty .gitkeep is the only manifest-free public-data state', async () => {
  const directory = await temporaryDirectory()
  try {
    await writeFile(join(directory, '.gitkeep'), '', 'utf8')
    assert.equal(validatePublicProjectionDirectory(directory).state, 'empty')
    await writeFile(join(directory, 'orphan.json'), '{}\n', 'utf8')
    assert.throws(() => validatePublicProjectionDirectory(directory), /.gitkeep is allowed only/)
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
})

test('non-empty projection requires manifest and rejects undeclared files', async () => {
  const directory = await temporaryDirectory()
  try {
    await mkdir(join(directory, 'prompts'), { recursive: true })
    await writeFile(join(directory, 'prompts/orphan.json'), '{}\n', 'utf8')
    assert.throws(() => validatePublicProjectionDirectory(directory), /requires manifest.json/)
    await rm(join(directory, 'prompts'), { recursive: true, force: true })
    const projection = exportApprovedProjection({ items: [approvedItem()], generatedAt })
    await writeProjection(directory, projection)
    await writeFile(join(directory, 'undeclared.json'), '{}\n', 'utf8')
    assert.throws(() => validatePublicProjectionDirectory(directory), /outside the public projection contract|managedPaths/)
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
})

test('cross-file hashes and canonical JSON bytes are validated from disk', async () => {
  const directory = await temporaryDirectory()
  try {
    const projection = exportApprovedProjection({ items: [approvedItem()], generatedAt })
    await writeProjection(directory, projection)
    assert.equal(validatePublicProjectionDirectory(directory).state, 'pending')
    const indexPath = join(directory, projection.manifest.indexes[0].path)
    await writeFile(indexPath, '{"items":[],"projectionSchemaVersion":"1.0.0"}\n', 'utf8')
    assert.throws(() => validatePublicProjectionDirectory(directory), /index hash mismatch|non-canonical JSON bytes/)
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
})
