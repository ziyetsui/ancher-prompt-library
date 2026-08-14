import { describe, expect, it } from 'vitest'

import {
  publicPromptRead,
  publicSourceRead,
  rawEvidenceRead,
  versionReviewRead,
} from '../src/access'
import { assertLegalWorkflowTransition, assertPublishable, computePublicSourceSetRevisionHash, DomainValidationError } from '../src/domain'

const validPrompt = {
  canonicalEnglishRevisionHash: 'a'.repeat(64),
  englishPrompt: { prompt: { en: 'A cinematic product shot' } },
  summary: { en: 'A reviewed prompt' },
  title: { en: 'Product film' },
}
const validSource = {
  availability: 'available',
  publicAttribution: {
    displayAuthor: 'Fixture creator',
    permalink: 'https://fixture.invalid/status/1',
    sourceDate: '2026-08-14T00:00:00.000Z',
    sourceLanguage: 'en',
  },
  publicAttributionApproved: true,
  rightsState: 'link_only',
}
const requiredReviews = [
  'source_attribution',
  'rights_media',
  'english_editorial',
  'publish',
].map((reviewType) => ({
  reviewType,
  state: 'approved',
  targetCanonicalRevisionHash: validPrompt.canonicalEnglishRevisionHash,
  targetMediaPublicChecksums: [],
  targetSourcePublicRevisionHash: computePublicSourceSetRevisionHash([validSource]),
}))

function expectPublishCode(
  code: string,
  input: Parameters<typeof assertPublishable>[0],
): void {
  try {
    assertPublishable(input)
    throw new Error('Expected publication to be rejected')
  } catch (error) {
    expect(error).toBeInstanceOf(DomainValidationError)
    expect(error).toMatchObject({ code })
  }
}

describe('publication gates', () => {
  it('accepts a complete rights-safe reviewed prompt', () => {
    expect(() => assertPublishable({ prompt: validPrompt, sources: [validSource], reviews: requiredReviews, media: [] })).not.toThrow()
  })

  it('rejects missing English, source, review, reconstruction provenance, and unsafe media', () => {
    expectPublishCode('PUBLISH_ENGLISH_INCOMPLETE', {
      prompt: { ...validPrompt, title: { en: '' } }, sources: [validSource], reviews: requiredReviews, media: [],
    })
    expectPublishCode('PUBLISH_SOURCE_RIGHTS_OR_ATTRIBUTION_MISSING', {
      prompt: validPrompt, sources: [{ ...validSource, publicAttributionApproved: false }], reviews: requiredReviews, media: [],
    })
    expectPublishCode('PUBLISH_REVIEW_REVISION_MISMATCH', {
      prompt: validPrompt, sources: [validSource], reviews: requiredReviews.filter((review) => review.reviewType !== 'publish'), media: [],
    })
    expectPublishCode('PUBLISH_REVIEW_REVISION_MISMATCH', {
      prompt: validPrompt,
      sources: [validSource],
      reviews: requiredReviews.map((review) => ({ ...review, targetCanonicalRevisionHash: 'b'.repeat(64) })),
      media: [],
    })
    expectPublishCode('PUBLISH_RECONSTRUCTION_REVIEW_MISSING', {
      prompt: { ...validPrompt, reconstructedPrompt: { prompt: { en: 'Reverse engineered prompt' } } },
      sources: [validSource], reviews: requiredReviews, media: [],
    })
    expectPublishCode('PUBLISH_MEDIA_NOT_SAFE', {
      prompt: validPrompt,
      sources: [validSource],
      reviews: requiredReviews,
      media: [{ altText: { en: '' }, moderationState: 'pending', publicDecision: 'allowed', rightsReviewState: 'approved' }],
    })
  })

  it('rejects illegal workflow jumps', () => {
    expect(() => assertLegalWorkflowTransition('draft', 'published')).toThrowError(
      expect.objectContaining({ code: 'WORKFLOW_TRANSITION_INVALID' }),
    )
  })
})

describe('access boundaries', () => {
  const request = (role?: string, active = true) => ({ req: { user: role ? { active, id: 1, role } : undefined } })

  it('forces anonymous prompt reads through the explicit public projection', () => {
    expect(publicPromptRead(request())).toBe(false)
    expect(publicPromptRead(request('editor'))).toBe(true)
    expect(publicSourceRead(request())).toMatchObject({ and: expect.any(Array) })
    expect(rawEvidenceRead(request())).toBe(false)
    expect(publicPromptRead(request('editor', false))).toBe(false)
  })

  it('limits version history to administrators and reviewers', () => {
    expect(versionReviewRead(request('admin'))).toBe(true)
    expect(versionReviewRead(request('reviewer'))).toBe(true)
    expect(versionReviewRead(request('editor'))).toBe(false)
    expect(versionReviewRead(request())).toBe(false)
  })
})
