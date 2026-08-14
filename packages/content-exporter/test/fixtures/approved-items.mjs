import { sha256 } from '../../../content-schema/src/index.mjs'

const SHA_A = 'a'.repeat(64)
const SHA_B = 'b'.repeat(64)
const SHA_C = 'c'.repeat(64)
const SHA_D = 'd'.repeat(64)
const PRIVATE_SHA = 'f'.repeat(64)

export function approvedItem(overrides = {}) {
  const value = {
    id: 'prompt_alpha',
    slug: 'alpha-prompt',
    exportState: 'approved_for_export',
    publicEligible: true,
    canonicalEnglishRevisionHash: SHA_A,
    title: { en: 'Alpha product photography prompt' },
    summary: { en: 'An invented, redistribution-safe fixture for a product hero image.' },
    englishPrompt: {
      title: { en: 'Studio product hero' },
      prompt: { en: 'A matte ceramic bottle on a warm paper plinth, front three-quarter view.' },
      negativePrompt: { en: 'No logo distortion.' },
      howToUse: { en: 'Replace the object and material nouns.' },
      expectedResult: { en: 'A clean product hero image.' },
      parameters: { aspectRatio: '4:5', seed: 12 },
    },
    models: [{ id: 'model_seedream' }, { id: 'model_gpt-image' }],
    taxonomyTerms: [{ id: 'outcome_ecommerce' }, { id: 'medium_image' }],
    primaryOutcome: { id: 'outcome_ecommerce' },
    sources: [{
      rawSourceText: 'This private capture must never be projected.',
      publicAttributionApproved: true,
      publicAttribution: {
        displayAuthor: 'Example creator',
        permalink: 'https://x.com/example/status/1234567890',
        sourceDate: '2026-08-01T12:00:00.000Z',
        sourceLanguage: 'en',
      },
    }],
    gallery: [{
      originalURL: 'https://private.example/object.png',
      permissionLicenseBasis: 'Private review evidence.',
      rightsReviewState: 'approved',
      publicDecision: 'allowed',
      publicURL: 'https://cdn.ancher.us/public/alpha-800.webp',
      publicChecksum: SHA_B,
      sha256: PRIVATE_SHA,
      altText: { en: 'A ceramic bottle on a paper plinth.' },
      role: 'output',
      width: 800,
      height: 1000,
    }],
    authorPrompt: { missing: true },
    reconstructedPrompt: {
      prompt: { en: 'A clean ceramic product on a warm paper plinth.' },
      negativeConstraints: { en: 'No distorted typography.' },
      parameters: { camera: '85mm' },
      confidence: 'medium',
      publicEvidenceBasis: 'Visible materials, composition and light direction.',
      provider: 'private-provider-trace',
      approvedAt: '2026-08-02T12:00:00.000Z',
    },
    reconstructedPromptPublicApproved: true,
    generatorTarget: 'image-generator',
    generatorPublicPayload: { model: 'image-model', aspectRatio: '4:5' },
    canonicalNoindex: 'index',
    ...overrides,
  }
  const projectedSources = value.sources.map((source) => ({
    displayAuthor: source.publicAttribution.displayAuthor,
    permalink: source.publicAttribution.permalink,
    postedAt: source.publicAttribution.sourceDate,
    sourceLanguage: source.publicAttribution.sourceLanguage,
  }))
  value.publicationReview = overrides.publicationReview ?? {
    sourceAttribution: true,
    rightsMedia: true,
    englishEditorial: true,
    publish: true,
    targetCanonicalRevisionHash: value.canonicalEnglishRevisionHash,
    targetSourcePublicRevisionHash: sha256(projectedSources),
    targetMediaPublicChecksums: value.gallery.map((media) => media.publicChecksum).sort(),
  }
  return value
}

export function secondApprovedItem() {
  return approvedItem({
    id: 'prompt_beta',
    slug: 'beta-prompt',
    canonicalEnglishRevisionHash: SHA_C,
    title: { en: 'Beta landing page prompt' },
    summary: { en: 'An invented landing-page fixture.' },
    gallery: [{
      rightsReviewState: 'approved',
      publicDecision: 'link_only',
      publicURL: 'https://x.com/example/status/2345678901/photo/1',
      publicChecksum: SHA_D,
      altText: { en: 'An abstract landing-page layout.' },
      role: 'output',
    }],
  })
}
