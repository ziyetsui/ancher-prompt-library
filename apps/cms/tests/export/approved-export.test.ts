import { describe, expect, it } from 'vitest'

import { computePublicSourceSetRevisionHash, normalizedPublicMediaChecksums } from '@/domain'
import { ApprovedExportError, prepareApprovedExport, type ApprovedExportPayloadClient } from '@/export'

const SHA_A = 'a'.repeat(64)
const SHA_B = 'b'.repeat(64)
const RELEASE_SHA = 'c'.repeat(40)
const GENERATED_AT = '2026-08-15T00:00:00.000Z'

type Fixture = {
  prompts?: unknown[]
  sources?: unknown[]
  media?: unknown[]
  reviews?: unknown[]
  removals?: unknown[]
}

const payload = (fixture: Fixture, calls: Record<string, unknown>[] = []): ApprovedExportPayloadClient => ({
  async find(args) {
    calls.push(args)
    const docs =
      args.collection === 'promptItems' ? fixture.prompts ?? [] :
      args.collection === 'sourcePosts' ? fixture.sources ?? [] :
      args.collection === 'mediaAssets' ? fixture.media ?? [] :
      args.collection === 'reviewCases' ? fixture.reviews ?? [] :
      args.collection === 'xRemovalEvents' ? fixture.removals ?? [] : []
    return { docs, hasNextPage: false, page: 1, totalPages: 1 }
  },
})

const prompt = (overrides: Record<string, unknown> = {}) => ({
  _status: 'published',
  canonicalEnglishRevisionHash: SHA_A,
  canonicalNoindex: 'index',
  englishPrompt: {
    howToUse: { en: 'Replace the product noun.' },
    parameters: { aspectRatio: '4:5' },
    prompt: { en: 'A ceramic bottle on a warm paper plinth.' },
    sourceRevisionHash: 'private-revision-marker',
  },
  gallery: [31],
  id: 101,
  models: [11],
  primaryOutcome: 21,
  publicEligible: true,
  reconstructedPrompt: {
    approvedAt: '2026-08-14T00:00:00.000Z',
    confidence: 'medium',
    evidenceBasis: 'Visible composition and light direction.',
    inputHashes: ['private-evidence-hash'],
    prompt: { en: 'A clean ceramic product on a warm paper plinth.' },
    provider: 'private-provider',
  },
  score: { privateMetric: 99 },
  slug: 'ceramic-bottle',
  sources: [41],
  summary: { en: 'A safe public fixture.', ja: '公開フィクスチャ。' },
  taxonomyTerms: [21, 22],
  title: { en: 'Ceramic bottle prompt', ja: 'セラミックボトル' },
  workflowState: 'published',
  ...overrides,
})

const source = (overrides: Record<string, unknown> = {}) => ({
  availability: 'available',
  id: 41,
  publicAttribution: {
    displayAuthor: 'Example creator',
    permalink: 'https://x.com/example/status/1234567890',
    sourceDate: '2026-08-01T12:00:00.000Z',
    sourceLanguage: 'en',
  },
  publicAttributionApproved: true,
  rawSourceText: 'This private source capture must not escape the adapter.',
  rightsState: 'link_only',
  ...overrides,
})

const media = (overrides: Record<string, unknown> = {}) => ({
  altText: { en: 'A ceramic bottle on a paper plinth.' },
  id: 31,
  moderationState: 'approved',
  originalURL: 'https://private.example/source.png',
  permissionLicenseBasis: 'Private approval evidence.',
  publicDecision: 'allowed',
  publicURL: 'https://cdn.ancher.us/public/ceramic-bottle.webp',
  publicChecksum: SHA_B,
  rightsReviewState: 'approved',
  role: 'output',
  ...overrides,
})

const requiredReviews = (overrides: Record<string, unknown> = {}) =>
  ['source_attribution', 'rights_media', 'english_editorial', 'publish', 'reconstructed_prompt'].map((reviewType, index) => ({
    id: index + 1,
    promptItem: 101,
    reviewType,
    state: 'approved',
    targetCanonicalRevisionHash: SHA_A,
    targetMediaPublicChecksums: normalizedPublicMediaChecksums([media()]),
    targetSourcePublicRevisionHash: computePublicSourceSetRevisionHash([source()]),
    ...overrides,
  }))

describe('prepareApprovedExport', () => {
  it('uses the published-state query, emits a minimal exporter read model, and excludes private evidence', async () => {
    const calls: Record<string, unknown>[] = []
    const plan = await prepareApprovedExport(payload({
      media: [media()],
      prompts: [prompt()],
      reviews: requiredReviews(),
      sources: [source()],
    }, calls), { generatedAt: GENERATED_AT })

    expect(calls[0]).toMatchObject({
      collection: 'promptItems',
      depth: 0,
      where: {
        and: [
          { _status: { equals: 'published' } },
          { workflowState: { equals: 'published' } },
          { publicEligible: { equals: true } },
        ],
      },
    })
    expect(calls.find((call) => call.collection === 'sourcePosts')).toMatchObject({ depth: 0, select: { publicAttribution: true, publicAttributionApproved: true } })
    expect(calls.find((call) => call.collection === 'reviewCases')).toMatchObject({ depth: 0, select: { promptItem: true, reviewType: true, state: true, targetCanonicalRevisionHash: true } })

    expect(plan.exporterInput).toMatchObject({
      generatedAt: GENERATED_AT,
      items: [{
        authorPrompt: { missing: true },
        exportState: 'approved_for_export',
        gallery: [{ publicChecksum: SHA_B, publicURL: 'https://cdn.ancher.us/public/ceramic-bottle.webp' }],
        id: '101',
        models: [{ id: '11' }],
        primaryOutcome: { id: '21' },
        publicationReview: {
          targetCanonicalRevisionHash: SHA_A,
          targetMediaPublicChecksums: [SHA_B],
          targetSourcePublicRevisionHash: computePublicSourceSetRevisionHash([source()]),
        },
        taxonomyTerms: [{ id: '21' }, { id: '22' }],
      }],
    })
    const serialized = JSON.stringify(plan.exporterInput)
    expect(serialized).not.toContain('private source capture')
    expect(serialized).not.toContain('private.example')
    expect(serialized).not.toContain('Private approval evidence')
    expect(serialized).not.toContain('private-provider')
    expect(serialized).not.toContain('private-revision-marker')
    expect(serialized).not.toContain('privateMetric')
  })

  it('fails closed if any public gate or relation safety condition is incomplete', async () => {
    await expect(prepareApprovedExport(payload({
      media: [media()], prompts: [prompt()], reviews: requiredReviews().filter((review) => review.reviewType !== 'publish'), sources: [source()],
    }), { generatedAt: GENERATED_AT })).rejects.toMatchObject({ code: 'REVIEW_GATE_MISSING' } satisfies Partial<ApprovedExportError>)

    await expect(prepareApprovedExport(payload({
      media: [media({ moderationState: 'pending' })], prompts: [prompt()], reviews: requiredReviews(), sources: [source()],
    }), { generatedAt: GENERATED_AT })).rejects.toMatchObject({ code: 'MEDIA_NOT_PUBLIC' } satisfies Partial<ApprovedExportError>)

    await expect(prepareApprovedExport(payload({
      media: [media()], prompts: [prompt()], reviews: requiredReviews(), sources: [source({ rightsState: 'rights_hold' })],
    }), { generatedAt: GENERATED_AT })).rejects.toMatchObject({ code: 'SOURCE_NOT_PUBLIC' } satisfies Partial<ApprovedExportError>)

    await expect(prepareApprovedExport(payload({
      media: [media()],
      prompts: [prompt()],
      reviews: requiredReviews({ targetCanonicalRevisionHash: SHA_B }),
      sources: [source()],
    }), { generatedAt: GENERATED_AT })).rejects.toMatchObject({ code: 'REVIEW_GATE_MISSING' } satisfies Partial<ApprovedExportError>)
  })

  it('unions durable takedown IDs, carries the previous released SHA, and is deterministic', async () => {
    const fixture = { media: [media()], prompts: [prompt()], reviews: requiredReviews(), sources: [source()], removals: [{ affectedPromptItemIDs: [101, 'withdrawn-202'], id: 1, releaseRequestedAt: GENERATED_AT }] }
    const options = {
      generatedAt: GENERATED_AT,
      previousManifest: { release: { id: RELEASE_SHA, state: 'released' } },
      retractedItemIds: ['manual-303', 101],
    }
    const first = await prepareApprovedExport(payload(fixture), options)
    const second = await prepareApprovedExport(payload(fixture), options)

    expect(first.exporterInput.previousReleaseId).toBe(RELEASE_SHA)
    expect(first.exporterInput.retractedItemIds).toEqual(['101', 'manual-303', 'withdrawn-202'])
    expect(first.logicalRevision).toBe(second.logicalRevision)
    await expect(prepareApprovedExport(payload(fixture), {
      generatedAt: GENERATED_AT,
      previousManifest: { release: { id: 'pending', state: 'pending' } },
    })).rejects.toMatchObject({ code: 'PREVIOUS_MANIFEST_INVALID' } satisfies Partial<ApprovedExportError>)
  })
})
