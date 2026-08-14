import { createHash } from 'node:crypto'

import { computePublicSourceSetRevisionHash, normalizedPublicMediaChecksums } from '@/domain'

/**
 * The narrow, private-runtime read client needed by the public exporter.
 *
 * This deliberately does not use Payload's generated document types. Payload
 * relations can be partially populated at runtime and this adapter must reject
 * an incomplete relation rather than mistake it for approved public content.
 */
export type ApprovedExportPayloadClient = {
  find: (args: Record<string, unknown>) => Promise<{
    docs: unknown[]
    hasNextPage?: boolean
    nextPage?: number | null
    page?: number
    totalPages?: number
  }>
}

export type PublicReleaseManifest = {
  release?: { id?: unknown; state?: unknown }
}

export type ApprovedExportOptions = {
  /** A scheduler-owned logical clock, not a wall-clock value generated here. */
  generatedAt: string
  /** The prior committed manifest, used by the writer for targeted stale-path removal. */
  previousManifest?: PublicReleaseManifest | null
  /** Explicit withdrawals from a non-X compliance path. */
  retractedItemIds?: readonly (string | number)[]
}

export type ApprovedExportItem = {
  id: string
  slug: string
  exportState: 'approved_for_export'
  publicEligible: true
  publicationReview: {
    sourceAttribution: true
    rightsMedia: true
    englishEditorial: true
    publish: true
    targetCanonicalRevisionHash: string
    targetSourcePublicRevisionHash: string
    targetMediaPublicChecksums: string[]
  }
  canonicalEnglishRevisionHash: string
  title: unknown
  summary: unknown
  englishPrompt: unknown
  models: Array<{ id: string }>
  taxonomyTerms: Array<{ id: string }>
  primaryOutcome?: { id: string }
  sources: Array<{
    publicAttributionApproved: true
    publicAttribution: {
      displayAuthor: string
      permalink: string
      sourceDate: string
      sourceLanguage: string
    }
  }>
  gallery: Array<{
    rightsReviewState: 'approved'
    publicDecision: 'allowed' | 'link_only'
    publicURL: string
    publicChecksum: string
    altText: unknown
    role?: string
    width?: number
    height?: number
  }>
  /** Raw author text is never exported by this adapter without an explicit public field. */
  authorPrompt: { missing: true }
  reconstructedPrompt?: {
    prompt: unknown
    negativeConstraints?: unknown
    parameters?: unknown
    confidence: 'high' | 'medium' | 'low'
    publicEvidenceBasis: string
    approvedAt: string
  }
  reconstructedPromptPublicApproved?: true
  canonicalNoindex: 'index' | 'noindex'
}

export type ApprovedExportInput = {
  items: ApprovedExportItem[]
  generatedAt: string
  previousReleaseId: string | null
  retractedItemIds: string[]
}

export type ApprovedExportPlan = {
  exporterInput: ApprovedExportInput
  previousManifest: PublicReleaseManifest | null
  /** Stable across repeated reads of the same logical release. */
  logicalRevision: string
}

/**
 * Read and reduce the approved public catalogue for
 * `exportApprovedProjection`. Every query is server-side, `depth: 0`, and
 * selects only fields necessary for the public projection decision. A missing
 * or unsafe relation rejects the entire prompt; it is never silently widened.
 */
export async function prepareApprovedExport(
  payload: ApprovedExportPayloadClient,
  options: ApprovedExportOptions,
): Promise<ApprovedExportPlan> {
  const generatedAt = requireIsoTimestamp(options.generatedAt, 'generatedAt')
  const previousManifest = options.previousManifest ?? null
  const prompts = await findAll(payload, {
    collection: 'promptItems',
    depth: 0,
    fallbackLocale: false,
    locale: 'all',
    overrideAccess: true,
    select: {
      _status: true,
      canonicalEnglishRevisionHash: true,
      canonicalNoindex: true,
      englishPrompt: true,
      gallery: true,
      id: true,
      models: true,
      primaryOutcome: true,
      publicEligible: true,
      reconstructedPrompt: true,
      slug: true,
      sources: true,
      summary: true,
      taxonomyTerms: true,
      title: true,
      workflowState: true,
    },
    where: {
      and: [
        { _status: { equals: 'published' } },
        { workflowState: { equals: 'published' } },
        { publicEligible: { equals: true } },
      ],
    },
  })

  const promptRecords = prompts.map(asRecord)
  const sourceIDs = uniqueRelationIDs(promptRecords.flatMap((prompt) => relationIDs(prompt.sources)), 'source relation')
  const mediaIDs = uniqueRelationIDs(promptRecords.flatMap((prompt) => relationIDs(prompt.gallery)), 'media relation')
  const promptIDs = uniqueRelationIDs(promptRecords.map((prompt) => prompt.id), 'prompt id')

  const [sources, media, reviews, removals] = await Promise.all([
    findByIDs(payload, 'sourcePosts', sourceIDs, {
      availability: true,
      id: true,
      publicAttribution: true,
      publicAttributionApproved: true,
      rightsState: true,
    }),
    findByIDs(payload, 'mediaAssets', mediaIDs, {
      altText: true,
      height: true,
      id: true,
      moderationState: true,
      publicDecision: true,
      publicURL: true,
      rightsReviewState: true,
      role: true,
      publicChecksum: true,
      width: true,
    }),
    findReviewCases(payload, promptIDs),
    findAll(payload, {
      collection: 'xRemovalEvents',
      depth: 0,
      fallbackLocale: false,
      locale: 'en',
      overrideAccess: true,
      select: { affectedPromptItemIDs: true, id: true, releaseRequestedAt: true },
      where: { releaseRequestedAt: { exists: true } },
    }),
  ])

  const sourcesByID = byID(sources, 'source')
  const mediaByID = byID(media, 'media')
  const reviewsByPromptID = groupReviewsByPromptID(reviews)
  const items = promptRecords.map((prompt) =>
    mapApprovedPrompt(prompt, sourcesByID, mediaByID, reviewsByPromptID),
  )
  const retractedItemIds = sortedIDs([
    ...(options.retractedItemIds ?? []).map((id) => publicPromptID(id, 'explicit retracted item id')),
    ...removals.flatMap((event) => removalPromptIDs(asRecord(event))),
  ], 'retracted item id')
  const exporterInput: ApprovedExportInput = {
    generatedAt,
    items: items.sort(compareItems),
    previousReleaseId: previousReleaseID(previousManifest),
    retractedItemIds,
  }
  return {
    exporterInput,
    logicalRevision: logicalRevision(exporterInput),
    previousManifest,
  }
}

/** A stable checksum for logging, idempotency, and data-only release naming. */
export function logicalRevision(input: ApprovedExportInput): string {
  return createHash('sha256')
    .update(JSON.stringify({
      generatedAt: input.generatedAt,
      items: [...input.items]
        .map((item) => ({ id: item.id, hash: item.canonicalEnglishRevisionHash }))
        .sort((left, right) => left.id.localeCompare(right.id, 'en')),
      previousReleaseId: input.previousReleaseId,
      retractedItemIds: [...input.retractedItemIds].sort((left, right) => left.localeCompare(right, 'en')),
    }))
    .digest('hex')
}

async function findReviewCases(payload: ApprovedExportPayloadClient, promptIDs: string[]): Promise<unknown[]> {
  if (promptIDs.length === 0) return []
  return findAll(payload, {
    collection: 'reviewCases',
    depth: 0,
    fallbackLocale: false,
    locale: 'en',
    overrideAccess: true,
    select: {
      promptItem: true,
      reviewType: true,
      state: true,
      targetCanonicalRevisionHash: true,
      targetMediaPublicChecksums: true,
      targetSourcePublicRevisionHash: true,
    },
    where: { promptItem: { in: promptIDs } },
  })
}

async function findByIDs(
  payload: ApprovedExportPayloadClient,
  collection: 'sourcePosts' | 'mediaAssets',
  ids: string[],
  select: Record<string, true>,
): Promise<unknown[]> {
  if (ids.length === 0) return []
  return findAll(payload, {
    collection,
    depth: 0,
    fallbackLocale: false,
    locale: 'all',
    overrideAccess: true,
    select,
    where: { id: { in: ids } },
  })
}

async function findAll(payload: ApprovedExportPayloadClient, base: Record<string, unknown>): Promise<unknown[]> {
  const docs: unknown[] = []
  let page = 1
  while (true) {
    const result = await payload.find({ ...base, limit: 100, page, pagination: true })
    docs.push(...result.docs)
    if (result.hasNextPage !== true) return docs
    const next = result.nextPage
    if (typeof next !== 'number' || !Number.isInteger(next) || next === page) throw new ApprovedExportError('PAGINATION_INVALID', 'Payload returned an invalid approved-export page cursor.')
    page = next
  }
}

function mapApprovedPrompt(
  prompt: Record<string, unknown>,
  sourcesByID: Map<string, Record<string, unknown>>,
  mediaByID: Map<string, Record<string, unknown>>,
  reviewsByPromptID: Map<string, Record<string, unknown>[]>,
): ApprovedExportItem {
  const payloadID = requireRelationID(prompt.id, 'prompt id')
  const id = publicPromptID(payloadID, 'prompt id')
  if (prompt._status !== 'published' || prompt.workflowState !== 'published' || prompt.publicEligible !== true) {
    throw new ApprovedExportError('PROMPT_NOT_PUBLIC', `Prompt ${id} is not in the complete public state.`)
  }
  const sourceDocs = resolveRelations(prompt.sources, sourcesByID, id, 'source')
  const mediaDocs = resolveRelations(prompt.gallery, mediaByID, id, 'media')
  const reviews = reviewsByPromptID.get(payloadID) ?? []
  const sources = sourceDocs.map((source) => mapSource(source, id)).sort(compareSource)
  const gallery = mediaDocs.map((media) => mapMedia(media, id)).sort(compareMedia)
  const publicationReview = assertReviewGates(id, reviews, prompt, sourceDocs, mediaDocs)

  const reconstructedPrompt = mapReconstructedPrompt(prompt.reconstructedPrompt, id)
  return {
    authorPrompt: { missing: true },
    canonicalEnglishRevisionHash: requireSha256(prompt.canonicalEnglishRevisionHash, `Prompt ${id} canonical English revision`),
    canonicalNoindex: prompt.canonicalNoindex === 'noindex' ? 'noindex' : 'index',
    exportState: 'approved_for_export',
    gallery,
    id,
    models: relationObjects(prompt.models),
    ...(reconstructedPrompt ? {
      reconstructedPrompt,
      reconstructedPromptPublicApproved: true,
    } : {}),
    primaryOutcome: relationObject(prompt.primaryOutcome, 'primary outcome', id),
    publicEligible: true,
    publicationReview,
    slug: requireSlug(prompt.slug, `Prompt ${id} slug`),
    sources,
    summary: publicLocalized(prompt.summary, `Prompt ${id} summary`),
    taxonomyTerms: relationObjects(prompt.taxonomyTerms),
    title: publicLocalized(prompt.title, `Prompt ${id} title`),
    englishPrompt: mapEnglishPrompt(prompt.englishPrompt, id),
  }
}

/** Retain only the public editorial sub-fields; revision/provenance internals stay private. */
function mapEnglishPrompt(value: unknown, promptID: string): Record<string, unknown> {
  const prompt = asRecord(value)
  return {
    ...(prompt.title !== undefined ? { title: publicLocalized(prompt.title, `Prompt ${promptID} prompt title`) } : {}),
    ...(prompt.prompt !== undefined ? { prompt: publicLocalized(prompt.prompt, `Prompt ${promptID} canonical prompt`) } : {}),
    ...(prompt.negativePrompt !== undefined ? { negativePrompt: publicLocalized(prompt.negativePrompt, `Prompt ${promptID} negative prompt`) } : {}),
    ...(prompt.howToUse !== undefined ? { howToUse: publicLocalized(prompt.howToUse, `Prompt ${promptID} how-to-use`) } : {}),
    ...(prompt.expectedResult !== undefined ? { expectedResult: publicLocalized(prompt.expectedResult, `Prompt ${promptID} expected result`) } : {}),
    ...(prompt.parameters !== undefined ? { parameters: jsonSafe(prompt.parameters, `Prompt ${promptID} parameters`) } : {}),
  }
}

function assertReviewGates(
  id: string,
  reviews: Record<string, unknown>[],
  prompt: Record<string, unknown>,
  sources: Record<string, unknown>[],
  media: Record<string, unknown>[],
): ApprovedExportItem['publicationReview'] {
  const canonicalEnglishRevisionHash = requireSha256(prompt.canonicalEnglishRevisionHash, `Prompt ${id} canonical English revision`)
  const sourcePublicRevisionHash = computePublicSourceSetRevisionHash(sources)
  const mediaPublicChecksums = normalizedPublicMediaChecksums(media)
  const approved = new Set(
    reviews
      .filter(
        (review) =>
          review.state === 'approved' &&
          review.targetCanonicalRevisionHash === canonicalEnglishRevisionHash &&
          review.targetSourcePublicRevisionHash === sourcePublicRevisionHash &&
          sameChecksums(review.targetMediaPublicChecksums, mediaPublicChecksums),
      )
      .map((review) => String(review.reviewType)),
  )
  for (const type of ['source_attribution', 'rights_media', 'english_editorial', 'publish']) {
    if (!approved.has(type)) throw new ApprovedExportError('REVIEW_GATE_MISSING', `Prompt ${id} lacks approved ${type} review.`)
  }
  if (hasEnglishText(asRecord(prompt.reconstructedPrompt).prompt) && !approved.has('reconstructed_prompt')) {
    throw new ApprovedExportError('RECONSTRUCTION_REVIEW_MISSING', `Prompt ${id} lacks approved reconstructed_prompt review.`)
  }
  if (reviews.some((review) => ['open', 'in_review', 'blocked', 'reopened'].includes(String(review.state)))) {
    throw new ApprovedExportError('REVIEW_GATE_BLOCKED', `Prompt ${id} has a non-final review.`)
  }
  return {
    englishEditorial: true,
    publish: true,
    rightsMedia: true,
    sourceAttribution: true,
    targetCanonicalRevisionHash: canonicalEnglishRevisionHash,
    targetMediaPublicChecksums: mediaPublicChecksums,
    targetSourcePublicRevisionHash: sourcePublicRevisionHash,
  }
}

function sameChecksums(value: unknown, expected: string[]): boolean {
  return (
    Array.isArray(value) &&
    value.length === expected.length &&
    value.every((entry) => typeof entry === 'string') &&
    [...(value as string[])].sort((left, right) => left.localeCompare(right, 'en')).every((entry, index) => entry === expected[index])
  )
}

function mapSource(source: Record<string, unknown>, promptID: string): ApprovedExportItem['sources'][number] {
  const attribution = asRecord(source.publicAttribution)
  if (
    source.availability !== 'available' ||
    !['allowed', 'link_only'].includes(String(source.rightsState)) ||
    source.publicAttributionApproved !== true
  ) {
    throw new ApprovedExportError('SOURCE_NOT_PUBLIC', `Prompt ${promptID} has a source without an approved public state.`)
  }
  return {
    publicAttributionApproved: true,
    publicAttribution: {
      displayAuthor: requireText(attribution.displayAuthor, `Prompt ${promptID} source display author`),
      permalink: requirePublicURL(attribution.permalink, `Prompt ${promptID} source permalink`),
      sourceDate: requireIsoTimestamp(attribution.sourceDate, `Prompt ${promptID} source date`),
      sourceLanguage: requireText(attribution.sourceLanguage, `Prompt ${promptID} source language`),
    },
  }
}

function mapMedia(media: Record<string, unknown>, promptID: string): ApprovedExportItem['gallery'][number] {
  if (
    media.rightsReviewState !== 'approved' ||
    !['allowed', 'link_only'].includes(String(media.publicDecision)) ||
    media.moderationState !== 'approved'
  ) {
    throw new ApprovedExportError('MEDIA_NOT_PUBLIC', `Prompt ${promptID} has media without rights and moderation approval.`)
  }
  const englishAltText = localizedEnglish(media.altText)
  if (!englishAltText) throw new ApprovedExportError('MEDIA_ALT_TEXT_MISSING', `Prompt ${promptID} media needs English alt text.`)
  const role = typeof media.role === 'string' && media.role.trim() ? media.role : undefined
  return {
    ...(Number.isInteger(media.height) ? { height: media.height as number } : {}),
    altText: { en: englishAltText },
    publicChecksum: requireSha256(media.publicChecksum, `Prompt ${promptID} public media checksum`),
    publicDecision: media.publicDecision as 'allowed' | 'link_only',
    publicURL: requirePublicURL(media.publicURL, `Prompt ${promptID} public media URL`),
    rightsReviewState: 'approved',
    ...(role ? { role } : {}),
    ...(Number.isInteger(media.width) ? { width: media.width as number } : {}),
  }
}

function mapReconstructedPrompt(value: unknown, promptID: string): ApprovedExportItem['reconstructedPrompt'] | undefined {
  const reconstructed = asRecord(value)
  if (!hasEnglishText(reconstructed.prompt)) return undefined
  const confidence = reconstructed.confidence
  if (!['high', 'medium', 'low'].includes(String(confidence))) {
    throw new ApprovedExportError('RECONSTRUCTION_CONFIDENCE_MISSING', `Prompt ${promptID} reconstructed prompt lacks a confidence label.`)
  }
  return {
    approvedAt: requireIsoTimestamp(reconstructed.approvedAt, `Prompt ${promptID} reconstructed approval time`),
    confidence: confidence as 'high' | 'medium' | 'low',
    ...(reconstructed.negativeConstraints !== undefined ? { negativeConstraints: localizedEnglish(reconstructed.negativeConstraints) } : {}),
    ...(reconstructed.parameters !== undefined ? { parameters: jsonSafe(reconstructed.parameters, `Prompt ${promptID} reconstructed parameters`) } : {}),
    prompt: { en: localizedEnglish(reconstructed.prompt) },
    publicEvidenceBasis: requireText(reconstructed.evidenceBasis, `Prompt ${promptID} reconstructed public evidence basis`),
  }
}

function groupReviewsByPromptID(value: unknown[]): Map<string, Record<string, unknown>[]> {
  const grouped = new Map<string, Record<string, unknown>[]>()
  for (const entry of value) {
    const review = asRecord(entry)
    const promptID = relationID(review.promptItem)
    if (!promptID) throw new ApprovedExportError('REVIEW_PROMPT_MISSING', 'A public export review has no prompt item relation.')
    grouped.set(promptID, [...(grouped.get(promptID) ?? []), review])
  }
  return grouped
}

function removalPromptIDs(event: Record<string, unknown>): string[] {
  const values = event.affectedPromptItemIDs
  if (!Array.isArray(values)) throw new ApprovedExportError('REMOVAL_EVENT_INVALID', 'A removal release request is missing affected prompt IDs.')
  return sortedIDs(values.map((value) => publicPromptID(value, 'removal event prompt id')), 'removal event prompt id')
}

function resolveRelations(
  value: unknown,
  records: Map<string, Record<string, unknown>>,
  promptID: string,
  kind: 'source' | 'media',
): Record<string, unknown>[] {
  return relationIDs(value).map((id) => {
    const record = records.get(id)
    if (!record) throw new ApprovedExportError('RELATION_MISSING', `Prompt ${promptID} ${kind} relation ${id} was not returned by Payload.`)
    return record
  })
}

function relationObjects(value: unknown): Array<{ id: string }> {
  return relationIDs(value).map((id) => ({ id })).sort((left, right) => left.id.localeCompare(right.id, 'en'))
}

function relationObject(value: unknown, kind: string, promptID: string): { id: string } | undefined {
  if (value === null || value === undefined) return undefined
  const id = relationID(value)
  if (!id) throw new ApprovedExportError('RELATION_INVALID', `Prompt ${promptID} has an invalid ${kind} relation.`)
  return { id }
}

function relationIDs(value: unknown): string[] {
  const values = Array.isArray(value) ? value : value === null || value === undefined ? [] : [value]
  return values.map((entry) => {
    const id = relationID(entry)
    if (!id) throw new ApprovedExportError('RELATION_INVALID', 'A relation is missing a stable ID.')
    return id
  })
}

function relationID(value: unknown): string | undefined {
  if (typeof value === 'string' || typeof value === 'number') return String(value)
  if (value && typeof value === 'object') {
    const id = (value as Record<string, unknown>).id
    if (typeof id === 'string' || typeof id === 'number') return String(id)
  }
  return undefined
}

function byID(records: unknown[], kind: string): Map<string, Record<string, unknown>> {
  const result = new Map<string, Record<string, unknown>>()
  for (const entry of records) {
    const record = asRecord(entry)
    const id = requireRelationID(record.id, `${kind} id`)
    if (result.has(id)) throw new ApprovedExportError('DUPLICATE_RELATION', `Payload returned duplicate ${kind} ${id}.`)
    result.set(id, record)
  }
  return result
}

function uniqueRelationIDs(values: unknown[], label: string): string[] {
  return [...new Set(values.map((value) => requireRelationID(value, label)))].sort((left, right) => left.localeCompare(right, 'en'))
}

function sortedIDs(values: Iterable<unknown>, label: string): string[] {
  const ids = [...values].map((value) => requireID(value, label))
  return [...new Set(ids)].sort((left, right) => left.localeCompare(right, 'en'))
}

function previousReleaseID(manifest: PublicReleaseManifest | null): string | null {
  if (!manifest) return null
  if (manifest.release?.state !== 'released' || typeof manifest.release.id !== 'string' || !/^[a-f0-9]{40}$/i.test(manifest.release.id)) {
    throw new ApprovedExportError('PREVIOUS_MANIFEST_INVALID', 'The prior public manifest does not contain a released Git SHA.')
  }
  return manifest.release.id.toLowerCase()
}

function logicalText(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value : undefined
}

function localizedEnglish(value: unknown): string | undefined {
  if (typeof value === 'string') return logicalText(value)
  const english = asRecord(value).en
  return logicalText(english)
}

function publicLocalized(value: unknown, label: string): Record<string, string> {
  if (typeof value === 'string') return { en: requireText(value, label) }
  const record = asRecord(value)
  const result: Record<string, string> = {}
  for (const [locale, text] of Object.entries(record)) {
    if (!/^[a-z]{2,3}(?:-[A-Z]{2})?$/.test(locale) || typeof text !== 'string') continue
    result[locale] = text
  }
  if (!logicalText(result.en)) throw new ApprovedExportError('ENGLISH_REQUIRED', `${label} needs an English value.`)
  return result
}

function hasEnglishText(value: unknown): boolean {
  return Boolean(localizedEnglish(value))
}

function requireID(value: unknown, label: string): string {
  const id = typeof value === 'string' || typeof value === 'number' ? String(value) : ''
  if (!/^[a-z0-9][a-z0-9_-]{2,127}$/i.test(id)) throw new ApprovedExportError('ID_INVALID', `${label} is not a stable safe ID.`)
  return id
}

/** Payload's default numeric primary keys become valid, namespace-stable public IDs. */
function publicPromptID(value: unknown, label: string): string {
  const raw = requireRelationID(value, label)
  if (/^[a-z0-9][a-z0-9_-]{2,127}$/i.test(raw)) return raw
  if (/^\d+$/.test(raw)) return `prompt-${raw}`
  throw new ApprovedExportError('ID_INVALID', `${label} cannot be converted to a safe public prompt ID.`)
}

/** Payload's database IDs may be short integers; they are private join keys, not public IDs. */
function requireRelationID(value: unknown, label: string): string {
  const id = typeof value === 'string' || typeof value === 'number' ? String(value) : ''
  if (!id.trim()) throw new ApprovedExportError('ID_INVALID', `${label} is missing a stable relation ID.`)
  return id
}

function requireSlug(value: unknown, label: string): string {
  if (typeof value !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) throw new ApprovedExportError('SLUG_INVALID', `${label} is not a safe URL slug.`)
  return value
}

function requireSha256(value: unknown, label: string): string {
  if (typeof value !== 'string' || !/^[a-f0-9]{64}$/i.test(value)) throw new ApprovedExportError('CHECKSUM_INVALID', `${label} is not a SHA-256 checksum.`)
  return value.toLowerCase()
}

function requireText(value: unknown, label: string): string {
  const text = logicalText(value)
  if (!text) throw new ApprovedExportError('TEXT_REQUIRED', `${label} is required for public export.`)
  return text
}

function requireIsoTimestamp(value: unknown, label: string): string {
  if (typeof value !== 'string' || Number.isNaN(Date.parse(value))) throw new ApprovedExportError('TIMESTAMP_INVALID', `${label} must be an ISO timestamp.`)
  return value
}

function requirePublicURL(value: unknown, label: string): string {
  if (typeof value !== 'string') throw new ApprovedExportError('URL_INVALID', `${label} must be a public http(s) URL.`)
  try {
    const url = new URL(value)
    if (!['http:', 'https:'].includes(url.protocol)) throw new Error('unsafe protocol')
    return url.toString()
  } catch {
    throw new ApprovedExportError('URL_INVALID', `${label} must be a public http(s) URL.`)
  }
}

function jsonSafe(value: unknown, label: string): unknown {
  try {
    return JSON.parse(JSON.stringify(value))
  } catch {
    throw new ApprovedExportError('PUBLIC_JSON_INVALID', `${label} is not JSON serializable.`)
  }
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {}
}

function compareItems(left: ApprovedExportItem, right: ApprovedExportItem): number {
  return left.slug.localeCompare(right.slug, 'en') || left.id.localeCompare(right.id, 'en')
}

function compareSource(left: ApprovedExportItem['sources'][number], right: ApprovedExportItem['sources'][number]): number {
  return left.publicAttribution.permalink.localeCompare(right.publicAttribution.permalink, 'en')
}

function compareMedia(left: ApprovedExportItem['gallery'][number], right: ApprovedExportItem['gallery'][number]): number {
  return `${left.role ?? ''}\u0000${left.publicURL}`.localeCompare(`${right.role ?? ''}\u0000${right.publicURL}`, 'en')
}

export class ApprovedExportError extends Error {
  constructor(readonly code: string, message: string) {
    super(message)
    this.name = 'ApprovedExportError'
  }
}
