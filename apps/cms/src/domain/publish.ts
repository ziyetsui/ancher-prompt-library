import { fail } from './errors'
import { computePublicSourceSetRevisionHash, normalizedPublicMediaChecksums } from './revision'

type Review = {
  reviewType?: string
  state?: string
  targetCanonicalRevisionHash?: string
  targetMediaPublicChecksums?: unknown
  targetSourcePublicRevisionHash?: string
}
type Source = {
  availability?: string
  rightsState?: string
  publicAttributionApproved?: boolean
  publicAttribution?: {
    displayAuthor?: string
    permalink?: string
    sourceDate?: string
    sourceLanguage?: string
  }
}
type Media = { publicChecksum?: string; publicDecision?: string; publicURL?: string; rightsReviewState?: string; moderationState?: string; altText?: unknown }
type Prompt = Record<string, unknown>

const localizedEnglish = (value: unknown): string =>
  value && typeof value === 'object' ? String((value as Record<string, unknown>).en ?? '').trim() : String(value ?? '').trim()

const mediaHasEnglishAlt = (media: Media): boolean => localizedEnglish(media.altText).length > 0

const sourceHasPublicAttribution = (source: Source): boolean => {
  const attribution = source.publicAttribution
  return Boolean(
    attribution?.displayAuthor?.trim() &&
      attribution.permalink?.trim() &&
      attribution.sourceDate?.trim() &&
      attribution.sourceLanguage?.trim(),
  )
}

const sameChecksums = (value: unknown, expected: string[]): boolean =>
  Array.isArray(value) &&
  value.length === expected.length &&
  [...value].every((entry) => typeof entry === 'string') &&
  [...(value as string[])].sort((left, right) => left.localeCompare(right, 'en')).every((entry, index) => entry === expected[index])

const approvedForCurrentRevision = ({
  reviews,
  reviewType,
  canonicalEnglishRevisionHash,
  sourcePublicRevisionHash,
  mediaPublicChecksums,
}: {
  reviews: Review[]
  reviewType: string
  canonicalEnglishRevisionHash: string
  sourcePublicRevisionHash: string
  mediaPublicChecksums: string[]
}): boolean =>
  reviews.some(
    (review) =>
      review.reviewType === reviewType &&
      review.state === 'approved' &&
      review.targetCanonicalRevisionHash === canonicalEnglishRevisionHash &&
      review.targetSourcePublicRevisionHash === sourcePublicRevisionHash &&
      sameChecksums(review.targetMediaPublicChecksums, mediaPublicChecksums),
  )

/** Throws a stable validation code before a workflow mutation can reach publication. */
export const assertPublishable = ({
  prompt,
  sources,
  reviews,
  media,
}: {
  prompt: Prompt
  sources: Record<string, unknown>[]
  reviews: Record<string, unknown>[]
  media: Record<string, unknown>[]
}): void => {
  const sourceDocs = sources as Source[]
  const reviewDocs = reviews as Review[]
  const mediaDocs = media as Media[]
  const canonicalEnglishRevisionHash = typeof prompt.canonicalEnglishRevisionHash === 'string' ? prompt.canonicalEnglishRevisionHash : ''
  const sourcePublicRevisionHash = computePublicSourceSetRevisionHash(sources)
  const mediaPublicChecksums = normalizedPublicMediaChecksums(media)
  const english = (prompt.englishPrompt ?? {}) as Record<string, unknown>
  if (!localizedEnglish(prompt.title) || !localizedEnglish(prompt.summary) || !localizedEnglish(english.prompt)) {
    fail('PUBLISH_ENGLISH_INCOMPLETE', 'English title, summary, and canonical prompt are required for publication.')
  }
  if (
    !sourceDocs.some(
      (source) =>
        source.availability === 'available' &&
        ['allowed', 'link_only'].includes(String(source.rightsState)) &&
        source.publicAttributionApproved === true &&
        sourceHasPublicAttribution(source),
    )
  ) {
    fail('PUBLISH_SOURCE_RIGHTS_OR_ATTRIBUTION_MISSING', 'At least one available, rights-safe source needs approved public attribution.')
  }
  if (!canonicalEnglishRevisionHash) fail('PUBLISH_REVISION_HASH_MISSING', 'The canonical English revision hash is required.')
  for (const reviewType of ['source_attribution', 'rights_media', 'english_editorial', 'publish']) {
    if (!approvedForCurrentRevision({ reviews: reviewDocs, reviewType, canonicalEnglishRevisionHash, sourcePublicRevisionHash, mediaPublicChecksums })) {
      fail('PUBLISH_REVIEW_REVISION_MISMATCH', `Required ${reviewType} review is missing or targets a stale revision.`)
    }
  }
  const reconstruction = (prompt.reconstructedPrompt ?? {}) as Record<string, unknown>
  if (localizedEnglish(reconstruction.prompt)) {
    if (!approvedForCurrentRevision({ reviews: reviewDocs, reviewType: 'reconstructed_prompt', canonicalEnglishRevisionHash, sourcePublicRevisionHash, mediaPublicChecksums })) {
      fail('PUBLISH_RECONSTRUCTION_REVIEW_MISSING', 'Reconstructed prompt review is missing or targets a stale revision.')
    }
    for (const field of ['confidence', 'evidenceBasis', 'methodVersion', 'inputHashes']) {
      const value = reconstruction[field]
      if (!value || (Array.isArray(value) && value.length === 0)) fail('PUBLISH_RECONSTRUCTION_PROVENANCE_MISSING', `Reconstructed prompt ${field} is required.`)
    }
  }
  if (
    mediaDocs.some(
      (asset) =>
        !['allowed', 'link_only'].includes(String(asset.publicDecision)) ||
        asset.rightsReviewState !== 'approved' ||
        asset.moderationState !== 'approved' ||
        (typeof asset.publicURL === 'string' && asset.publicURL.length > 0 && !/^[a-f0-9]{64}$/i.test(String(asset.publicChecksum ?? ''))) ||
        !mediaHasEnglishAlt(asset),
    )
  ) {
    fail('PUBLISH_MEDIA_NOT_SAFE', 'Public media must be rights-safe and have English alt text.')
  }
  if (reviewDocs.some((review) => ['open', 'in_review', 'blocked', 'reopened'].includes(String(review.state)))) {
    fail('PUBLISH_BLOCKING_REVIEW', 'Publication is blocked by an unfinished review.')
  }
}
