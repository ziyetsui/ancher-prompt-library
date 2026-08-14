import { afterAll, describe, expect, it } from 'vitest'

import { canonicalEnglishRevisionHash } from '../../src/services/localization'
import { createPayloadTranslationRepository, type PayloadClient } from '../../src/services/payload-translation-repository'
import { DeterministicFakeTranslationProvider, runTranslationTask } from '../../src/services/translation'
import type { CollectionSlug, Payload } from 'payload'

const postgresIntegration = process.env.RUN_POSTGRES_INTEGRATION === 'true' ? describe : describe.skip
let payload: Payload | undefined
const created: Array<{ collection: CollectionSlug; id: string | number }> = []

afterAll(async () => {
  if (!payload) return
  for (const document of created.reverse()) {
    await payload.delete({ collection: document.collection, id: document.id, overrideAccess: true })
  }
  await payload.destroy()
})

postgresIntegration('Payload/PostgreSQL translation task', () => {
  it('persists a machine draft for the current English revision', async () => {
    const [{ createLocalReq, getPayload }, configModule] = await Promise.all([import('payload'), import('../../src/payload.config')])
    const cms = await getPayload({ config: configModule.default })
    payload = cms
    const source = await cms.create({
      collection: 'sourcePosts',
      data: {
        canonicalPermalink: `https://fixture.invalid/${crypto.randomUUID()}`,
        externalPostID: crypto.randomUUID(),
        originalLanguage: 'en',
        availability: 'available',
        parserVersion: 'integration-test',
        publicAttributionApproved: false,
        rawSourceText: 'Controlled integration-test evidence.',
        relationType: 'root',
        responseHash: 'integration-test-hash',
        retrievedAt: new Date().toISOString(),
        rightsState: 'link_only',
        source: 'fixture',
        sourceSchemaVersion: 'm2a-cms-v1',
        postedAt: new Date().toISOString(),
      },
      draft: false,
      overrideAccess: true,
    })
    created.push({ collection: 'sourcePosts', id: source.id })
    const prompt = await cms.create({
      collection: 'promptItems',
      data: {
        canonicalEnglishRevisionHash: 'pending-hook-calculation',
        modelUnknown: true,
        publicEligible: false,
        slug: `integration-${crypto.randomUUID()}`,
        sources: [source.id],
        summary: 'An integration test prompt.',
        title: 'Integration translation fixture',
        workflowState: 'draft',
        englishPrompt: { prompt: 'A deliberately deterministic camera move.' },
      },
      draft: false,
      locale: 'en',
      overrideAccess: true,
    })
    created.push({ collection: 'promptItems', id: prompt.id })
    const english = {
      canonicalPrompt: 'A deliberately deterministic camera move.',
      summary: 'An integration test prompt.',
      title: 'Integration translation fixture',
    }
    const hash = canonicalEnglishRevisionHash(english)
    const result = await runTranslationTask(
      createPayloadTranslationRepository(cms as unknown as PayloadClient),
      {
        actor: 'service',
        approvedEnglishRevisionHash:
          typeof prompt.canonicalEnglishRevisionHash === 'string' ? prompt.canonicalEnglishRevisionHash : hash,
        correlationId: `integration-${crypto.randomUUID()}`,
        promptItemId: String(prompt.id),
        reason: 'integration translation task',
        targetLocale: 'ja',
      },
      new DeterministicFakeTranslationProvider(),
    )

    expect(result.outcome).toBe('machine_draft')
    const stored = await cms.findByID({ collection: 'promptItems', depth: 0, fallbackLocale: false, id: prompt.id, locale: 'ja', overrideAccess: true })
    expect(stored.translationStatus).toMatchObject([{ locale: 'ja', state: 'machine_draft' }])
    expect(stored.title).toBe('[ja] Integration translation fixture')

    const editor = await cms.create({
      collection: 'users',
      data: { active: true, displayName: 'Translation editor', email: `translation-editor-${crypto.randomUUID()}@fixture.invalid`, password: 'controlled-test-password', role: 'editor' },
      draft: false,
      overrideAccess: true,
    })
    created.push({ collection: 'users', id: editor.id })
    const reviewer = await cms.create({
      collection: 'users',
      data: { active: true, displayName: 'Translation reviewer', email: `translation-reviewer-${crypto.randomUUID()}@fixture.invalid`, password: 'controlled-test-password', role: 'reviewer' },
      draft: false,
      overrideAccess: true,
    })
    created.push({ collection: 'users', id: reviewer.id })
    const translator = await cms.create({
      collection: 'users',
      data: { active: true, displayName: 'Translation contributor', email: `translation-contributor-${crypto.randomUUID()}@fixture.invalid`, enabledLocales: ['ja'], password: 'controlled-test-password', role: 'translator' },
      draft: false,
      overrideAccess: true,
    })
    created.push({ collection: 'users', id: translator.id })
    const editorReq = await createLocalReq({ user: { ...editor, collection: 'users' } }, cms)
    const reviewerReq = await createLocalReq({ user: { ...reviewer, collection: 'users' } }, cms)
    const translatorEnglishReq = await createLocalReq({ locale: 'en', user: { ...translator, collection: 'users' } }, cms)
    const translatorUnassignedReq = await createLocalReq({ locale: 'ko', user: { ...translator, collection: 'users' } }, cms)
    await expect(
      cms.update({ collection: 'promptItems', data: { title: 'Forbidden English edit' }, id: prompt.id, locale: 'en', overrideAccess: false, req: translatorEnglishReq }),
    ).rejects.toThrow('assigned non-English locale')
    await expect(
      cms.update({ collection: 'promptItems', data: { title: '할당되지 않은 편집' }, id: prompt.id, locale: 'ko', overrideAccess: false, req: translatorUnassignedReq }),
    ).rejects.toThrow('not assigned to this translator')
    const machineStatus = stored.translationStatus?.find((status) => status.locale === 'ja')
    if (!machineStatus || !stored.canonicalEnglishRevisionHash) throw new Error('Machine draft provenance is missing')
    const attemptedReady = {
      ...machineStatus,
      qaScore: 0.95,
      reviewedAt: new Date().toISOString(),
      reviewer: reviewer.id,
      sourceHash: stored.canonicalEnglishRevisionHash,
      state: 'ready' as const,
    }
    await expect(
      cms.update({
        collection: 'promptItems',
        data: { translationStatus: [attemptedReady] },
        id: prompt.id,
        locale: 'en',
        overrideAccess: false,
        req: editorReq,
      }),
    ).rejects.toThrow('approved locale-specific translation review')

    const review = await cms.create({
      collection: 'reviewCases',
      data: {
        checklist: {},
        policyVersion: 'm2a-cms-v1',
        promptItem: prompt.id,
        reviewType: 'translation',
        state: 'open',
        submittedBy: editor.id,
        targetLocale: 'ja',
      },
      draft: false,
      overrideAccess: false,
      req: editorReq,
    })
    created.push({ collection: 'reviewCases', id: review.id })
    await expect(
      cms.update({
        collection: 'reviewCases',
        data: { decision: 'approved', state: 'approved' },
        id: review.id,
        overrideAccess: true,
        req: editorReq,
      }),
    ).rejects.toThrow('cannot approve their own')
    const approvedReview = await cms.update({
      collection: 'reviewCases',
      data: { decision: 'approved', state: 'approved' },
      id: review.id,
      overrideAccess: false,
      req: reviewerReq,
    })
    if (!approvedReview.reviewedAt) throw new Error('Approved review timestamp is missing')
    await cms.update({
      collection: 'promptItems',
      data: {
        translationStatus: [{ ...attemptedReady, reviewedAt: approvedReview.reviewedAt }],
      },
      id: prompt.id,
      locale: 'en',
      overrideAccess: false,
      req: editorReq,
    })
    const reviewed = await cms.findByID({ collection: 'promptItems', depth: 0, fallbackLocale: false, id: prompt.id, locale: 'en', overrideAccess: true })
    expect(reviewed.translationStatus).toMatchObject([{
      locale: 'ja',
      qaScore: 0.95,
      reviewer: reviewer.id,
      sourceHash: stored.canonicalEnglishRevisionHash,
      state: 'ready',
    }])
  })
})
