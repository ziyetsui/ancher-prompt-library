import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join, normalize, relative, resolve } from 'node:path'

import {
  COMMIT_SHA_PLACEHOLDER,
  PENDING_RELEASE_ID,
  PROJECTION_SCHEMA_VERSION,
  ProjectionValidationError,
  assertNoForbiddenPublicFields,
  canonicalJson,
  contentHash,
  sha256,
  validatePublicManifest,
  validatePublicIndex,
  validatePublicPromptItem,
} from '../../content-schema/src/index.mjs'

export const EXPORTER_VERSION = '1.0.0'

/**
 * Produces a data-only, canonical public release. It intentionally accepts a
 * private editorial read model but maps only the contractually allowed fields.
 */
export function exportApprovedProjection({
  items,
  generatedAt,
  exporterVersion = EXPORTER_VERSION,
  previousReleaseId = null,
  retractedItemIds = [],
  release = pendingRelease(),
} = {}) {
  if (!Array.isArray(items)) throw new ProjectionValidationError('items must be an array')
  if (typeof generatedAt !== 'string' || Number.isNaN(Date.parse(generatedAt))) throw new ProjectionValidationError('generatedAt must be an ISO timestamp supplied by the caller')
  assertRelease(release)
  const retracted = sortedUniqueStrings(retractedItemIds, 'retractedItemIds')
  const seenIDs = new Set()
  const seenSlugs = new Set()
  const prompts = items
    .filter((item) => !retracted.includes(String(item?.id)))
    .map((item) => toPublicPromptItem(item))
    .sort(comparePromptItems)

  for (const prompt of prompts) {
    if (seenIDs.has(prompt.id)) throw new ProjectionValidationError(`duplicate approved prompt id: ${prompt.id}`)
    if (seenSlugs.has(prompt.slug)) throw new ProjectionValidationError(`duplicate approved prompt slug: ${prompt.slug}`)
    seenIDs.add(prompt.id)
    seenSlugs.add(prompt.slug)
  }

  const files = []
  for (const prompt of prompts) files.push(file(`prompts/${prompt.slug}-${prompt.id}.json`, canonicalJson(prompt)))

  const indexes = buildIndexes(prompts)
  for (const index of indexes) files.push(file(index.path, canonicalJson(index.body)))

  const managedPaths = [...files.map(({ path }) => path), 'manifest.json'].sort((left, right) => left.localeCompare(right, 'en'))
  const manifest = {
    projectionSchemaVersion: PROJECTION_SCHEMA_VERSION,
    exporterVersion,
    release,
    generatedAt,
    previousReleaseId,
    itemCount: prompts.length,
    indexCount: indexes.length,
    indexes: indexes.map(({ path, body }) => ({ path, contentHash: sha256(canonicalJson(body)), itemCount: body.items.length })),
    localeReadiness: localeReadiness(prompts),
    managedPaths,
    ...(retracted.length ? { retractedItemIds: retracted } : {}),
  }
  validatePublicManifest(manifest)
  // Manifest is deliberately last: an incomplete write can never advertise a complete release.
  files.push(file('manifest.json', canonicalJson(manifest)))
  return Object.freeze({ files: Object.freeze(files), manifest: Object.freeze(manifest), prompts: Object.freeze(prompts) })
}

/** Replaces only the release placeholder after protected-main has supplied its immutable SHA. */
export function resolveReleaseManifest(manifest, gitCommitSha) {
  if (!/^[a-f0-9]{40}$/i.test(gitCommitSha ?? '')) throw new ProjectionValidationError('gitCommitSha must be a 40-character Git SHA')
  const resolved = { ...manifest, release: { state: 'released', id: gitCommitSha.toLowerCase(), commitShaPlaceholder: COMMIT_SHA_PLACEHOLDER } }
  validatePublicManifest(resolved)
  return resolved
}

/**
 * Writes only declared public files, in export order. When a previous manifest
 * is supplied, stale declared paths are removed for a targeted takedown without
 * touching any non-exported repository file.
 */
export async function writeProjection(directory, projection, { previousManifest } = {}) {
  const root = resolve(directory)
  validateProjection(projection)
  const nextPaths = new Set(projection.files.map(({ path }) => path))
  const priorPaths = Array.isArray(previousManifest?.managedPaths) ? previousManifest.managedPaths : []
  for (const stalePath of priorPaths.filter((path) => !nextPaths.has(path))) {
    assertManagedPath(stalePath)
    await rm(resolvePublicPath(root, stalePath), { force: true })
  }
  for (const entry of projection.files) {
    assertManagedPath(entry.path)
    const target = resolvePublicPath(root, entry.path)
    await mkdir(dirname(target), { recursive: true })
    await writeFile(target, entry.content, 'utf8')
  }
  return { writtenPaths: [...nextPaths], removedPaths: priorPaths.filter((path) => !nextPaths.has(path)) }
}

/** Reads a prior manifest only; malformed/non-public JSON does not become deletion input. */
export async function readManifest(directory) {
  try {
    const value = JSON.parse(await readFile(join(directory, 'manifest.json'), 'utf8'))
    validatePublicManifest(value)
    return value
  } catch (error) {
    if (error?.code === 'ENOENT') return null
    throw error
  }
}

/** Validates the full in-memory tree, including cross-file manifest hashes. */
export function validateProjection(projection) {
  if (!projection || !Array.isArray(projection.files)) throw new ProjectionValidationError('projection.files must be an array')
  if (!projection.files.length || projection.files.at(-1)?.path !== 'manifest.json') throw new ProjectionValidationError('manifest.json must be the final write')
  const byPath = new Map()
  for (const entry of projection.files) {
    assertManagedPath(entry.path)
    if (byPath.has(entry.path)) throw new ProjectionValidationError(`duplicate output path: ${entry.path}`)
    if (typeof entry.content !== 'string' || !entry.content.endsWith('\n')) throw new ProjectionValidationError(`non-canonical file content: ${entry.path}`)
    const parsed = parseJsonText(entry.content, entry.path)
    if (canonicalJson(parsed) !== entry.content) throw new ProjectionValidationError(`non-canonical JSON bytes: ${entry.path}`)
    byPath.set(entry.path, entry.content)
  }
  const manifest = parseJsonFile(byPath, 'manifest.json')
  validatePublicManifest(manifest)
  const promptFiles = [...byPath.keys()].filter((path) => path.startsWith('prompts/'))
  if (promptFiles.length !== manifest.itemCount) throw new ProjectionValidationError('manifest itemCount does not match prompt files')
  for (const path of promptFiles) validatePublicPromptItem(parseJsonFile(byPath, path), { path })
  if (manifest.indexes.length !== manifest.indexCount) throw new ProjectionValidationError('manifest indexCount does not match indexes')
  const paths = [...byPath.keys()].sort((left, right) => left.localeCompare(right, 'en'))
  if (canonicalJson(paths) !== canonicalJson(manifest.managedPaths)) throw new ProjectionValidationError('manifest managedPaths does not match output files')
  for (const index of manifest.indexes) {
    const content = byPath.get(index.path)
    if (!content) throw new ProjectionValidationError(`manifest index missing from files: ${index.path}`)
    if (sha256(content) !== index.contentHash) throw new ProjectionValidationError(`manifest index hash mismatch: ${index.path}`)
    validatePublicIndex(JSON.parse(content), { path: index.path })
  }
  return manifest
}

function toPublicPromptItem(item) {
  if (!item || typeof item !== 'object') throw new ProjectionValidationError('approved export input must be an object')
  if (item.exportState !== 'approved_for_export') throw new ProjectionValidationError(`prompt ${String(item.id)} is not approved_for_export`)
  if (item.publicEligible !== true) throw new ProjectionValidationError(`prompt ${String(item.id)} is not publicEligible`)
  const locale = typeof item.locale === 'string' ? item.locale : 'en'
  const sources = publicSources(item.sources)
  const media = publicMedia(item.gallery)
  assertCurrentReviewBindings(item, sources, media)
  const prompt = {
    projectionSchemaVersion: PROJECTION_SCHEMA_VERSION,
    id: String(item.id),
    slug: String(item.slug),
    contentRevisionHash: String(item.canonicalEnglishRevisionHash),
    locale,
    content: publicContent(item, locale),
    models: sortedRelationIDs(item.models, 'models'),
    taxonomyTermIds: sortedRelationIDs(item.taxonomyTerms, 'taxonomyTerms'),
    ...(relationID(item.primaryOutcome) ? { primaryOutcomeId: relationID(item.primaryOutcome) } : {}),
    sources,
    media,
    provenance: publicProvenance(item),
    ...(publicGenerator(item) ? { generator: publicGenerator(item) } : {}),
    canonicalNoindex: item.canonicalNoindex === 'noindex' ? 'noindex' : 'index',
  }
  prompt.contentHash = contentHash(prompt)
  validatePublicPromptItem(prompt)
  return prompt
}

function publicContent(item, locale) {
  const english = item.englishPrompt ?? {}
  const content = {
    title: localized(item.title, locale),
    summary: localized(item.summary, locale),
    promptTitle: localized(english.title, locale),
    canonicalPrompt: localized(english.prompt, locale),
    negativePrompt: localized(english.negativePrompt, locale),
    howToUse: localized(english.howToUse, locale),
    expectedResult: localized(english.expectedResult, locale),
    parameters: publicJson(english.parameters),
  }
  assertNoForbiddenPublicFields(content, '$.content')
  return removeUndefined(content)
}

function publicSources(value) {
  if (!Array.isArray(value) || !value.length) throw new ProjectionValidationError('approved prompt needs at least one source')
  return value.map((source) => {
    if (source?.publicAttributionApproved !== true) throw new ProjectionValidationError('source attribution is not approved')
    const attribution = source.publicAttribution ?? source
    const projected = {
      ...(nonEmpty(attribution.displayAuthor) ? { displayAuthor: attribution.displayAuthor } : {}),
      permalink: attribution.permalink,
      ...(nonEmpty(attribution.sourceDate) ? { postedAt: attribution.sourceDate } : {}),
      ...(nonEmpty(attribution.sourceLanguage) ? { sourceLanguage: attribution.sourceLanguage } : {}),
    }
    return removeUndefined(projected)
  }).sort((left, right) => left.permalink.localeCompare(right.permalink, 'en'))
}

function publicMedia(value) {
  if (!Array.isArray(value)) return []
  return value.map((asset) => {
    if (!asset || asset.rightsReviewState !== 'approved' || !['allowed', 'link_only'].includes(asset.publicDecision)) throw new ProjectionValidationError('media is not rights-approved for public export')
    if (typeof asset.publicURL !== 'string') throw new ProjectionValidationError('public media requires a derivative or embed URL')
    const projected = {
      kind: asset.publicDecision === 'link_only' ? 'embed' : 'derivative',
      url: asset.publicURL,
      checksum: requirePublicChecksum(asset.publicChecksum),
      altText: localized(asset.altText, 'en'),
      ...(Number.isInteger(asset.width) ? { width: asset.width } : {}),
      ...(Number.isInteger(asset.height) ? { height: asset.height } : {}),
      ...(nonEmpty(asset.role) ? { role: asset.role } : {}),
    }
    return removeUndefined(projected)
  }).sort((left, right) => `${left.role ?? ''}\u0000${left.url}`.localeCompare(`${right.role ?? ''}\u0000${right.url}`, 'en'))
}

function publicProvenance(item) {
  const authorPrompt = item.authorPrompt
  const reconstructed = item.reconstructedPrompt
  const result = { authorPromptPresent: authorPrompt?.missing === false }
  if (authorPrompt?.missing === false && item.authorPromptPublicApproved === true && typeof authorPrompt.verbatimText === 'string') {
    result.authorPrompt = { kind: 'author_provided', text: authorPrompt.verbatimText }
  }
  if (reconstructed?.approvedAt && item.reconstructedPromptPublicApproved === true) {
    result.reconstructedPrompt = {
      label: 'Reconstructed Prompt',
      prompt: localized(reconstructed.prompt, 'en'),
      confidence: reconstructed.confidence,
      evidenceBasis: reconstructed.publicEvidenceBasis,
      ...(localized(reconstructed.negativeConstraints, 'en') ? { negativeConstraints: localized(reconstructed.negativeConstraints, 'en') } : {}),
      ...(publicJson(reconstructed.parameters) !== undefined ? { parameters: publicJson(reconstructed.parameters) } : {}),
    }
  }
  return removeUndefined(result)
}

function publicGenerator(item) {
  if (!nonEmpty(item.generatorTarget) || item.generatorPublicPayload === undefined) return undefined
  const value = { target: item.generatorTarget, payload: publicJson(item.generatorPublicPayload) }
  assertNoForbiddenPublicFields(value, '$.generator')
  return value
}

function buildIndexes(prompts) {
  const result = []
  result.push(indexFile('indexes/all/1.json', prompts))
  result.push(indexFile('indexes/trending/1.json', [...prompts].sort((left, right) => left.slug.localeCompare(right.slug, 'en'))))
  for (const [modelID, entries] of groupBy(prompts, (item) => item.models)) result.push(indexFile(`indexes/models/${modelID}/1.json`, entries))
  for (const [termID, entries] of groupBy(prompts, (item) => item.taxonomyTermIds)) result.push(indexFile(`indexes/taxonomy/${termID}/1.json`, entries))
  return result.sort((left, right) => left.path.localeCompare(right.path, 'en'))
}

function indexFile(path, prompts) {
  const items = [...prompts].sort(comparePromptItems).map((prompt) => ({
    id: prompt.id,
    slug: prompt.slug,
    contentHash: prompt.contentHash,
    title: prompt.content.title,
    summary: prompt.content.summary,
    models: prompt.models,
    taxonomyTermIds: prompt.taxonomyTermIds,
    ...(prompt.primaryOutcomeId ? { primaryOutcomeId: prompt.primaryOutcomeId } : {}),
    ...(prompt.media[0] ? { media: { url: prompt.media[0].url, altText: prompt.media[0].altText } } : {}),
  }))
  return { path, body: { projectionSchemaVersion: PROJECTION_SCHEMA_VERSION, items } }
}

function localeReadiness(prompts) {
  return prompts.reduce((counts, prompt) => {
    counts[prompt.locale] = (counts[prompt.locale] ?? 0) + 1
    return counts
  }, {})
}

function pendingRelease() {
  return { state: 'pending', id: PENDING_RELEASE_ID, commitShaPlaceholder: COMMIT_SHA_PLACEHOLDER }
}

function assertRelease(value) {
  try {
    validatePublicManifest({ projectionSchemaVersion: PROJECTION_SCHEMA_VERSION, exporterVersion: 'contract', release: value, generatedAt: '2026-01-01T00:00:00.000Z', previousReleaseId: null, itemCount: 0, indexCount: 0, indexes: [], localeReadiness: {}, managedPaths: [] })
  } catch (error) {
    throw new ProjectionValidationError(`invalid release contract: ${error.message}`)
  }
}

function assertCurrentReviewBindings(item, sources, media) {
  const review = item.publicationReview
  if (!(review?.sourceAttribution && review?.rightsMedia && review?.englishEditorial && review?.publish)) {
    throw new ProjectionValidationError(`prompt ${String(item.id)} has incomplete public review`)
  }
  if (review.targetCanonicalRevisionHash !== item.canonicalEnglishRevisionHash) {
    throw new ProjectionValidationError(`prompt ${String(item.id)} review targets a stale canonical revision`)
  }
  const currentSourceRevision = sha256(sources)
  if (review.targetSourcePublicRevisionHash !== currentSourceRevision) {
    throw new ProjectionValidationError(`prompt ${String(item.id)} review targets a stale source public revision`)
  }
  const currentMediaChecksums = media.map(({ checksum }) => checksum).sort((left, right) => left.localeCompare(right, 'en'))
  const targetMediaChecksums = sortedUniqueStrings(review.targetMediaPublicChecksums, 'publicationReview.targetMediaPublicChecksums')
  if (canonicalJson(currentMediaChecksums) !== canonicalJson(targetMediaChecksums)) {
    throw new ProjectionValidationError(`prompt ${String(item.id)} review targets stale public media`)
  }
}

function requirePublicChecksum(value) {
  if (typeof value !== 'string' || !/^[a-f0-9]{64}$/.test(value)) {
    throw new ProjectionValidationError('public media requires its explicit publicChecksum')
  }
  return value
}

function sortedRelationIDs(value, name) {
  return sortedUniqueStrings((Array.isArray(value) ? value : []).map(relationID).filter(Boolean), name)
}

function relationID(value) {
  if (typeof value === 'string' || typeof value === 'number') return String(value)
  if (value && typeof value === 'object' && (typeof value.id === 'string' || typeof value.id === 'number')) return String(value.id)
  return undefined
}

function sortedUniqueStrings(values, name) {
  if (!Array.isArray(values) || values.some((value) => typeof value !== 'string' || !value)) throw new ProjectionValidationError(`${name} must contain strings`)
  return [...new Set(values)].sort((left, right) => left.localeCompare(right, 'en'))
}

function localized(value, locale) {
  if (typeof value === 'string') return value
  if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined
  return value[locale] ?? value.en
}

function publicJson(value) {
  if (value === undefined || value === null) return undefined
  assertNoForbiddenPublicFields(value)
  // This round-trip rejects functions and makes the output JSON-only before canonicalisation.
  try {
    return JSON.parse(JSON.stringify(value))
  } catch {
    throw new ProjectionValidationError('public JSON payload is not serializable')
  }
}

function removeUndefined(value) {
  return Object.fromEntries(Object.entries(value).filter(([, nested]) => nested !== undefined))
}

function nonEmpty(value) {
  return typeof value === 'string' && value.trim() ? value : undefined
}

function groupBy(prompts, keys) {
  const groups = new Map()
  for (const prompt of prompts) for (const key of keys(prompt)) groups.set(key, [...(groups.get(key) ?? []), prompt])
  return [...groups.entries()].sort(([left], [right]) => left.localeCompare(right, 'en'))
}

function comparePromptItems(left, right) {
  return left.slug.localeCompare(right.slug, 'en') || left.id.localeCompare(right.id, 'en')
}

function file(path, content) {
  assertManagedPath(path)
  return Object.freeze({ path, content })
}

function parseJsonFile(files, path) {
  return parseJsonText(files.get(path), path)
}

function parseJsonText(value, path) {
  try {
    return JSON.parse(value)
  } catch {
    throw new ProjectionValidationError(`invalid JSON file: ${path}`)
  }
}

function assertManagedPath(path) {
  if (typeof path !== 'string') throw new ProjectionValidationError(`path is not a string: ${String(path)}`)
  if (path === 'manifest.json') return
  if (!/^(prompts\/[a-z0-9-]+-[a-z0-9_-]+\.json|indexes\/(all|trending)\/1\.json|indexes\/(models|taxonomy)\/[a-z0-9_-]+\/1\.json)$/.test(path)) throw new ProjectionValidationError(`path is outside the public projection contract: ${String(path)}`)
}

function resolvePublicPath(root, path) {
  const target = resolve(root, path)
  if (relative(root, target).startsWith('..') || normalize(relative(root, target)).startsWith('..')) throw new ProjectionValidationError(`path escapes public directory: ${path}`)
  return target
}
