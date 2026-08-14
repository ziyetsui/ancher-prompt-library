import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

import { ProjectionValidationError } from '../../content-schema/src/index.mjs'
import { exportApprovedProjection, readManifest, resolveReleaseManifest, validateProjection, writeProjection } from '../src/index.mjs'
import { approvedItem, secondApprovedItem } from './fixtures/approved-items.mjs'

const generatedAt = '2026-08-15T00:00:00.000Z'

test('same approved revision produces byte-identical data-only output and writes manifest last', () => {
  const input = { items: [secondApprovedItem(), approvedItem()], generatedAt }
  const first = exportApprovedProjection(input)
  const second = exportApprovedProjection(input)
  assert.deepEqual(first.files, second.files)
  assert.equal(first.files.at(-1).path, 'manifest.json')
  assert.doesNotThrow(() => validateProjection(first))
  assert.equal(first.prompts[0].media[0].checksum, 'b'.repeat(64))
  const serialized = first.files.map(({ path, content }) => `${path}\n${content}`).join('\n')
  assert.doesNotMatch(serialized, /rawSourceText|private\.example|private-provider-trace|permissionLicenseBasis/)
  assert.ok(!serialized.includes('f'.repeat(64)), 'private source SHA-256 must not escape through media checksum fallback')
})

test('incomplete review or media-rights inputs fail closed before any public projection exists', () => {
  assert.throws(
    () => exportApprovedProjection({ items: [approvedItem({ publicationReview: { publish: true } })], generatedAt }),
    /incomplete public review/,
  )
  assert.throws(
    () => exportApprovedProjection({ items: [approvedItem({ gallery: [{ rightsReviewState: 'pending', publicDecision: 'allowed' }] })], generatedAt }),
    /media is not rights-approved/,
  )
  assert.throws(
    () => exportApprovedProjection({ items: [approvedItem({ publicationReview: {
      sourceAttribution: true,
      rightsMedia: true,
      englishEditorial: true,
      publish: true,
      targetCanonicalRevisionHash: 'e'.repeat(64),
      targetSourcePublicRevisionHash: 'e'.repeat(64),
      targetMediaPublicChecksums: ['e'.repeat(64)],
    } })], generatedAt }),
    /stale canonical revision/,
  )
  assert.throws(
    () => exportApprovedProjection({ items: [approvedItem({ gallery: [{
      rightsReviewState: 'approved',
      publicDecision: 'allowed',
      publicURL: 'https://cdn.ancher.us/missing-public-checksum.webp',
      altText: { en: 'Approved media without a public checksum.' },
    }] })], generatedAt }),
    /explicit publicChecksum/,
  )
})

test('release SHA stays a placeholder until protected main supplies an immutable SHA', () => {
  const projection = exportApprovedProjection({ items: [approvedItem()], generatedAt })
  assert.deepEqual(projection.manifest.release, { state: 'pending', id: 'pending', commitShaPlaceholder: '${GIT_COMMIT_SHA}' })
  const resolved = resolveReleaseManifest(projection.manifest, 'f'.repeat(40))
  assert.equal(resolved.release.state, 'released')
  assert.equal(resolved.release.id, 'f'.repeat(40))
  assert.throws(() => resolveReleaseManifest(projection.manifest, 'not-a-sha'), ProjectionValidationError)
})

test('targeted takedown removes only prior managed paths and preserves the new release tree', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'ancher-public-export-'))
  try {
    const first = exportApprovedProjection({ items: [approvedItem(), secondApprovedItem()], generatedAt })
    await writeProjection(directory, first)
    const prior = await readManifest(directory)
    const second = exportApprovedProjection({ items: [approvedItem(), secondApprovedItem()], generatedAt, retractedItemIds: ['prompt_alpha'] })
    const result = await writeProjection(directory, second, { previousManifest: prior })
    assert.ok(result.removedPaths.includes('prompts/alpha-prompt-prompt_alpha.json'))
    await assert.rejects(stat(join(directory, 'prompts/alpha-prompt-prompt_alpha.json')))
    assert.equal(JSON.parse(await readFile(join(directory, 'manifest.json'), 'utf8')).itemCount, 1)
    assert.equal(JSON.parse(await readFile(join(directory, 'prompts/beta-prompt-prompt_beta.json'), 'utf8')).id, 'prompt_beta')
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
})
