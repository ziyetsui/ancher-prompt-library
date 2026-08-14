import { createHash } from 'node:crypto'

export const PROJECTION_SCHEMA_VERSION = '1.0.0'
export const PENDING_RELEASE_ID = 'pending'
export const COMMIT_SHA_PLACEHOLDER = '${GIT_COMMIT_SHA}'

const FORBIDDEN_KEY = /(?:^raw|raw(?:_|-)?response|source(?:_|-)?text|metric(?:_|-)?snapshot|hidden(?:_|-)?metric|bearer(?:_|-)?token|api(?:_|-)?key|database(?:_|-)?uri|payload(?:_|-)?secret|private(?:_|-)?media|editorial(?:_|-)?note|submitter(?:_|-)?email|rights(?:_|-)?document|moderation(?:_|-)?note|storage(?:_|-)?key|provider(?:_|-)?request|provider(?:_|-)?response)/i
const SHA256 = /^[a-f0-9]{64}$/
const GIT_SHA = /^[a-f0-9]{40}$/
const SAFE_ID = /^[a-z0-9][a-z0-9_-]{2,127}$/
const SAFE_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/** Returns deterministic, recursively key-sorted JSON with a trailing newline. */
export function canonicalJson(value) {
  return `${JSON.stringify(canonicalize(value), null, 2)}\n`
}

/** Normalizes a JSON-compatible value without silently accepting undefined values. */
export function canonicalize(value) {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return value
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) throw new ProjectionValidationError('non_finite_number')
    return Object.is(value, -0) ? 0 : value
  }
  if (Array.isArray(value)) return value.map(canonicalize)
  if (typeof value === 'object') {
    const result = {}
    for (const key of Object.keys(value).sort((left, right) => left.localeCompare(right, 'en'))) {
      if (value[key] === undefined) throw new ProjectionValidationError(`undefined_value:${key}`)
      result[key] = canonicalize(value[key])
    }
    return result
  }
  throw new ProjectionValidationError(`unsupported_json_value:${typeof value}`)
}

export function sha256(value) {
  const text = typeof value === 'string' ? value : canonicalJson(value)
  return createHash('sha256').update(text, 'utf8').digest('hex')
}

export function contentHash(item) {
  const { contentHash: _ignored, ...withoutHash } = item
  return sha256(withoutHash)
}

export function validatePublicPromptItem(item, { path = '$' } = {}) {
  const errors = []
  checkPlainObject(item, path, errors)
  assertAllowedKeys(item, ['projectionSchemaVersion', 'id', 'slug', 'contentRevisionHash', 'contentHash', 'locale', 'content', 'models', 'taxonomyTermIds', 'primaryOutcomeId', 'sources', 'media', 'provenance', 'generator', 'canonicalNoindex'], path, errors)
  forbidPrivateFields(item, path, errors)
  requireString(item, 'projectionSchemaVersion', path, errors, PROJECTION_SCHEMA_VERSION)
  requireString(item, 'id', path, errors, SAFE_ID)
  requireString(item, 'slug', path, errors, SAFE_SLUG)
  requireString(item, 'contentRevisionHash', path, errors, SHA256)
  requireString(item, 'contentHash', path, errors, SHA256)
  requireString(item, 'locale', path, errors, /^[a-z]{2,3}(?:-[A-Z]{2})?$/)
  requirePlainObject(item, 'content', path, errors)
  if (item?.content && typeof item.content === 'object') assertAllowedKeys(item.content, ['title', 'summary', 'promptTitle', 'canonicalPrompt', 'negativePrompt', 'howToUse', 'expectedResult', 'parameters'], `${path}.content`, errors)
  requireSortedStrings(item, 'models', path, errors)
  requireSortedStrings(item, 'taxonomyTermIds', path, errors)
  requireArray(item, 'sources', path, errors, { min: 1 })
  requireArray(item, 'media', path, errors)
  requirePlainObject(item, 'provenance', path, errors)
  if (item?.provenance && typeof item.provenance === 'object') validateProvenance(item.provenance, `${path}.provenance`, errors)
  if (Array.isArray(item?.sources)) item.sources.forEach((source, index) => validateSource(source, `${path}.sources[${index}]`, errors))
  if (Array.isArray(item?.media)) item.media.forEach((media, index) => validateMedia(media, `${path}.media[${index}]`, errors))
  if (item?.generator !== undefined) validateGenerator(item.generator, `${path}.generator`, errors)
  if (!['index', 'noindex'].includes(item?.canonicalNoindex)) errors.push(`${path}.canonicalNoindex must be index or noindex`)
  if (typeof item?.contentHash === 'string' && SHA256.test(item.contentHash) && item.contentHash !== contentHash(item)) errors.push(`${path}.contentHash does not match canonical public content`)
  throwIfErrors(errors)
  return item
}

export function validatePublicManifest(manifest, { path = '$' } = {}) {
  const errors = []
  checkPlainObject(manifest, path, errors)
  assertAllowedKeys(manifest, ['projectionSchemaVersion', 'exporterVersion', 'release', 'generatedAt', 'previousReleaseId', 'itemCount', 'indexCount', 'indexes', 'localeReadiness', 'managedPaths', 'retractedItemIds'], path, errors)
  forbidPrivateFields(manifest, path, errors)
  requireString(manifest, 'projectionSchemaVersion', path, errors, PROJECTION_SCHEMA_VERSION)
  requireString(manifest, 'exporterVersion', path, errors, /.+/)
  requireString(manifest, 'generatedAt', path, errors, /^\d{4}-\d{2}-\d{2}T/)
  if (!(manifest?.previousReleaseId === null || manifest?.previousReleaseId === PENDING_RELEASE_ID || (typeof manifest?.previousReleaseId === 'string' && GIT_SHA.test(manifest.previousReleaseId)))) errors.push(`${path}.previousReleaseId must be null, pending, or a Git SHA`)
  if (!Number.isInteger(manifest?.itemCount) || manifest.itemCount < 0) errors.push(`${path}.itemCount must be a non-negative integer`)
  if (!Number.isInteger(manifest?.indexCount) || manifest.indexCount < 0) errors.push(`${path}.indexCount must be a non-negative integer`)
  requireArray(manifest, 'indexes', path, errors)
  requirePlainObject(manifest, 'localeReadiness', path, errors)
  requireSortedStrings(manifest, 'managedPaths', path, errors)
  validateRelease(manifest?.release, `${path}.release`, errors)
  if (Array.isArray(manifest?.indexes)) manifest.indexes.forEach((index, number) => validateIndex(index, `${path}.indexes[${number}]`, errors))
  if (manifest?.retractedItemIds !== undefined) requireSortedStrings(manifest, 'retractedItemIds', path, errors)
  throwIfErrors(errors)
  return manifest
}

/** Validates public list-index shards before a frontend consumes them. */
export function validatePublicIndex(index, { path = '$' } = {}) {
  const errors = []
  checkPlainObject(index, path, errors)
  assertAllowedKeys(index, ['projectionSchemaVersion', 'items'], path, errors)
  forbidPrivateFields(index, path, errors)
  requireString(index, 'projectionSchemaVersion', path, errors, PROJECTION_SCHEMA_VERSION)
  requireArray(index, 'items', path, errors)
  if (Array.isArray(index?.items)) {
    index.items.forEach((item, position) => {
      const itemPath = `${path}.items[${position}]`
      checkPlainObject(item, itemPath, errors)
      assertAllowedKeys(item, ['id', 'slug', 'contentHash', 'title', 'summary', 'models', 'taxonomyTermIds', 'primaryOutcomeId', 'media'], itemPath, errors)
      requireString(item, 'id', itemPath, errors, SAFE_ID)
      requireString(item, 'slug', itemPath, errors, SAFE_SLUG)
      requireString(item, 'contentHash', itemPath, errors, SHA256)
      requireSortedStrings(item, 'models', itemPath, errors)
      requireSortedStrings(item, 'taxonomyTermIds', itemPath, errors)
      if (item.media !== undefined) {
        requirePlainObject(item, 'media', itemPath, errors)
        if (item.media && typeof item.media === 'object') {
          assertAllowedKeys(item.media, ['url', 'altText'], `${itemPath}.media`, errors)
          if (!isSafeHttpUrl(item.media.url)) errors.push(`${itemPath}.media.url must be a public http(s) URL`)
          if (typeof item.media.altText !== 'string' || !item.media.altText.trim()) errors.push(`${itemPath}.media.altText is required`)
        }
      }
    })
  }
  throwIfErrors(errors)
  return index
}

/** Recursively detects fields that are private by contract, including in user-supplied generator payloads. */
export function assertNoForbiddenPublicFields(value, path = '$') {
  const errors = []
  forbidPrivateFields(value, path, errors)
  throwIfErrors(errors)
}

function validateRelease(release, path, errors) {
  if (!release || typeof release !== 'object' || Array.isArray(release)) return errors.push(`${path} must be an object`)
  assertAllowedKeys(release, ['state', 'id', 'commitShaPlaceholder'], path, errors)
  if (!['pending', 'released'].includes(release.state)) errors.push(`${path}.state must be pending or released`)
  if (!(release.id === PENDING_RELEASE_ID || (typeof release.id === 'string' && GIT_SHA.test(release.id)))) errors.push(`${path}.id must be pending or a 40-character Git SHA`)
  if (release.state === 'pending' && release.id !== PENDING_RELEASE_ID) errors.push(`${path}.pending release must use id=pending`)
  if (release.state === 'released' && !(typeof release.id === 'string' && GIT_SHA.test(release.id))) errors.push(`${path}.released release must use a Git SHA`)
  if (release.commitShaPlaceholder !== COMMIT_SHA_PLACEHOLDER) errors.push(`${path}.commitShaPlaceholder must be ${COMMIT_SHA_PLACEHOLDER}`)
}

function validateIndex(index, path, errors) {
  if (!index || typeof index !== 'object' || Array.isArray(index)) return errors.push(`${path} must be an object`)
  assertAllowedKeys(index, ['path', 'contentHash', 'itemCount'], path, errors)
  if (typeof index.path !== 'string' || !index.path.startsWith('indexes/') || !index.path.endsWith('.json')) errors.push(`${path}.path must address an index JSON file`)
  if (typeof index.contentHash !== 'string' || !SHA256.test(index.contentHash)) errors.push(`${path}.contentHash must be a SHA-256`)
  if (!Number.isInteger(index.itemCount) || index.itemCount < 0) errors.push(`${path}.itemCount must be a non-negative integer`)
}

function validateSource(source, path, errors) {
  if (!source || typeof source !== 'object' || Array.isArray(source)) return errors.push(`${path} must be an object`)
  assertAllowedKeys(source, ['displayAuthor', 'permalink', 'postedAt', 'sourceLanguage'], path, errors)
  if (!isSafeHttpUrl(source.permalink)) errors.push(`${path}.permalink must be a public http(s) URL`)
  if (source.postedAt !== undefined && (typeof source.postedAt !== 'string' || Number.isNaN(Date.parse(source.postedAt)))) errors.push(`${path}.postedAt must be an ISO timestamp when present`)
}

function validateMedia(media, path, errors) {
  if (!media || typeof media !== 'object' || Array.isArray(media)) return errors.push(`${path} must be an object`)
  assertAllowedKeys(media, ['kind', 'url', 'checksum', 'altText', 'width', 'height', 'role'], path, errors)
  if (!['embed', 'derivative'].includes(media.kind)) errors.push(`${path}.kind must be embed or derivative`)
  if (!isSafeHttpUrl(media.url)) errors.push(`${path}.url must be a public http(s) URL`)
  if (typeof media.altText !== 'string' || !media.altText.trim()) errors.push(`${path}.altText is required`)
  if (typeof media.checksum !== 'string' || !SHA256.test(media.checksum)) errors.push(`${path}.checksum must be a SHA-256`)
}

function validateProvenance(provenance, path, errors) {
  assertAllowedKeys(provenance, ['authorPromptPresent', 'authorPrompt', 'reconstructedPrompt'], path, errors)
  if (typeof provenance.authorPromptPresent !== 'boolean') errors.push(`${path}.authorPromptPresent must be boolean`)
  if (provenance.authorPrompt !== undefined) {
    assertAllowedKeys(provenance.authorPrompt, ['kind', 'text'], `${path}.authorPrompt`, errors)
    if (!provenance.authorPromptPresent || provenance.authorPrompt.kind !== 'author_provided' || typeof provenance.authorPrompt.text !== 'string') errors.push(`${path}.authorPrompt must be an approved author_provided public block`)
  }
  if (provenance.reconstructedPrompt !== undefined) {
    const prompt = provenance.reconstructedPrompt
    if (prompt && typeof prompt === 'object') assertAllowedKeys(prompt, ['label', 'prompt', 'confidence', 'evidenceBasis', 'negativeConstraints', 'parameters'], `${path}.reconstructedPrompt`, errors)
    if (!prompt || typeof prompt !== 'object' || prompt.label !== 'Reconstructed Prompt' || !['high', 'medium', 'low'].includes(prompt.confidence) || typeof prompt.prompt !== 'string' || typeof prompt.evidenceBasis !== 'string') errors.push(`${path}.reconstructedPrompt must be labelled, confidence-scored public editorial output`)
  }
}

function validateGenerator(generator, path, errors) {
  if (!generator || typeof generator !== 'object' || Array.isArray(generator)) return errors.push(`${path} must be an object`)
  assertAllowedKeys(generator, ['target', 'payload'], path, errors)
  if (typeof generator.target !== 'string' || !generator.target.trim()) errors.push(`${path}.target is required`)
  if (generator.payload === undefined) errors.push(`${path}.payload is required`)
}

function requireString(object, key, path, errors, expected) {
  const value = object?.[key]
  const valid = typeof value === 'string' && (typeof expected === 'string' ? value === expected : expected.test(value))
  if (!valid) errors.push(`${path}.${key} is invalid or missing`)
}

function requirePlainObject(object, key, path, errors) {
  if (!object?.[key] || typeof object[key] !== 'object' || Array.isArray(object[key])) errors.push(`${path}.${key} must be an object`)
}

function requireArray(object, key, path, errors, { min = 0 } = {}) {
  if (!Array.isArray(object?.[key]) || object[key].length < min) errors.push(`${path}.${key} must be an array${min ? ` with at least ${min} item(s)` : ''}`)
}

function requireSortedStrings(object, key, path, errors) {
  requireArray(object, key, path, errors)
  if (!Array.isArray(object?.[key]) || object[key].some((value) => typeof value !== 'string' || !value)) errors.push(`${path}.${key} must contain non-empty strings`)
  if (Array.isArray(object?.[key]) && !isSortedUnique(object[key])) errors.push(`${path}.${key} must be stable-sorted and unique`)
}

function checkPlainObject(value, path, errors) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) errors.push(`${path} must be an object`)
}

function assertAllowedKeys(value, allowed, path, errors) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return
  const allowedKeys = new Set(allowed)
  for (const key of Object.keys(value)) if (!allowedKeys.has(key)) errors.push(`${path}.${key} is not a public projection field`)
}

function forbidPrivateFields(value, path, errors) {
  if (!value || typeof value !== 'object') return
  if (Array.isArray(value)) {
    value.forEach((entry, index) => forbidPrivateFields(entry, `${path}[${index}]`, errors))
    return
  }
  for (const [key, nested] of Object.entries(value)) {
    const nestedPath = `${path}.${key}`
    if (FORBIDDEN_KEY.test(key)) errors.push(`${nestedPath} is a forbidden private field`)
    forbidPrivateFields(nested, nestedPath, errors)
  }
}

function isSafeHttpUrl(value) {
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

function isSortedUnique(values) {
  return values.every((value, index) => index === 0 || values[index - 1].localeCompare(value, 'en') < 0)
}

function throwIfErrors(errors) {
  if (errors.length) throw new ProjectionValidationError(errors.join('; '))
}

export class ProjectionValidationError extends Error {
  constructor(message) {
    super(message)
    this.name = 'ProjectionValidationError'
  }
}
