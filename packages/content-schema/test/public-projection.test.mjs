import assert from 'node:assert/strict'
import test from 'node:test'

import { ProjectionValidationError, contentHash, validatePublicPromptItem } from '../src/index.mjs'

function item() {
  const value = {
    projectionSchemaVersion: '1.0.0',
    id: 'prompt_alpha',
    slug: 'alpha-prompt',
    contentRevisionHash: 'a'.repeat(64),
    locale: 'en',
    content: { title: 'Alpha', summary: 'A safe fixture.' },
    models: ['model_alpha'],
    taxonomyTermIds: ['outcome_web'],
    sources: [{ permalink: 'https://x.com/example/status/1' }],
    media: [],
    provenance: { authorPromptPresent: false },
    canonicalNoindex: 'index',
  }
  return { ...value, contentHash: contentHash(value) }
}

test('public projection item validates when its content hash matches canonical content', () => {
  assert.doesNotThrow(() => validatePublicPromptItem(item()))
})

test('private field names fail even when nested inside a public-looking payload', () => {
  const invalid = item()
  invalid.content.generatorPayload = { bearerToken: 'never-public' }
  invalid.contentHash = contentHash(invalid)
  assert.throws(() => validatePublicPromptItem(invalid), ProjectionValidationError)
})

test('hash mismatch is rejected instead of silently accepting modified public data', () => {
  const invalid = item()
  invalid.content.title = 'Changed after hash'
  assert.throws(() => validatePublicPromptItem(invalid), /contentHash does not match/)
})
