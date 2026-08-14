import { afterAll, describe, expect, it } from 'vitest'
import type { CollectionSlug, Payload } from 'payload'

import { computePublicSourceSetRevisionHash } from '../../src/domain/revision'
import { readPublicPromptLocaleByID } from '../../src/services/public-locale-read'

const postgresIntegration = process.env.RUN_POSTGRES_INTEGRATION === 'true' ? describe : describe.skip
let payload: Payload | undefined
const created: Array<{ collection: CollectionSlug; id: string | number }> = []

afterAll(async () => {
  if (!payload) return
  for (const document of created.filter((entry) => entry.collection === 'promptItems')) {
    const events = await payload.find({ collection: 'workflowEvents', limit: 100, overrideAccess: true, where: { promptItem: { equals: document.id } } })
    for (const event of events.docs) await payload.delete({ collection: 'workflowEvents', id: event.id, overrideAccess: true })
  }
  for (const document of created.reverse()) {
    if (document.collection === 'workflowEvents') continue
    await payload.delete({ collection: document.collection, id: document.id, overrideAccess: true })
  }
  await payload.destroy()
})

postgresIntegration('Payload/PostgreSQL publication workflow', () => {
  it('rejects invalid or incomplete publication without partial writes and audits valid transitions once', async () => {
    const [{ createLocalReq, getPayload }, configModule] = await Promise.all([import('payload'), import('../../src/payload.config')])
    const cms = await getPayload({ config: configModule.default })
    payload = cms
    const editor = await cms.create({
      collection: 'users',
      data: { active: true, displayName: 'Workflow editor', email: `workflow-editor-${crypto.randomUUID()}@fixture.invalid`, password: 'controlled-test-password', role: 'editor' },
      draft: false,
      overrideAccess: true,
    })
    created.push({ collection: 'users', id: editor.id })
    const reviewer = await cms.create({
      collection: 'users',
      data: { active: true, displayName: 'Workflow reviewer', email: `workflow-reviewer-${crypto.randomUUID()}@fixture.invalid`, password: 'controlled-test-password', role: 'reviewer' },
      draft: false,
      overrideAccess: true,
    })
    created.push({ collection: 'users', id: reviewer.id })
    const editorReq = await createLocalReq({ user: { ...editor, collection: 'users' } }, cms)
    const reviewerReq = await createLocalReq({ user: { ...reviewer, collection: 'users' } }, cms)
    const sourceDate = new Date().toISOString()
    const source = await cms.create({
      collection: 'sourcePosts',
      data: {
        availability: 'available',
        canonicalPermalink: `https://fixture.invalid/${crypto.randomUUID()}`,
        externalPostID: crypto.randomUUID(),
        originalLanguage: 'en',
        parserVersion: 'integration-test',
        postedAt: sourceDate,
        publicAttribution: {
          displayAuthor: 'Controlled fixture creator',
          permalink: `https://fixture.invalid/public/${crypto.randomUUID()}`,
          sourceDate,
          sourceLanguage: 'en',
        },
        publicAttributionApproved: true,
        rawSourceText: 'Controlled publication evidence.',
        relationType: 'root',
        responseHash: crypto.randomUUID(),
        retrievedAt: sourceDate,
        rightsState: 'link_only',
        source: 'fixture',
        sourceSchemaVersion: 'm2a-cms-v1',
      },
      draft: false,
      overrideAccess: true,
    })
    created.push({ collection: 'sourcePosts', id: source.id })
    const prompt = await cms.create({
      collection: 'promptItems',
      data: {
        canonicalEnglishRevisionHash: 'pending-hook-calculation',
        englishPrompt: { prompt: 'A controlled public prompt.' },
        modelUnknown: true,
        publicEligible: false,
        slug: `workflow-${crypto.randomUUID()}`,
        sources: [source.id],
        summary: 'Publication workflow fixture.',
        title: 'Workflow fixture',
        workflowState: 'draft',
      },
      draft: false,
      locale: 'en',
      overrideAccess: true,
    })
    created.push({ collection: 'promptItems', id: prompt.id })

    await expect(
      cms.update({ collection: 'promptItems', data: { workflowReason: 'Illegal jump', workflowState: 'published' }, id: prompt.id, locale: 'en', overrideAccess: false, req: editorReq }),
    ).rejects.toThrow('Cannot transition')
    expect((await cms.findByID({ collection: 'promptItems', id: prompt.id, overrideAccess: true })).workflowState).toBe('draft')

    await cms.update({
      collection: 'promptItems',
      data: { workflowReason: 'Begin independent review', workflowState: 'review_required' },
      id: prompt.id,
      locale: 'en',
      overrideAccess: false,
      req: editorReq,
    })
    for (const reviewType of ['source_attribution', 'rights_media', 'english_editorial'] as const) {
      const review = await cms.create({
        collection: 'reviewCases',
        data: { checklist: {}, policyVersion: 'm2a-cms-v1', promptItem: prompt.id, reviewType, state: 'open', submittedBy: editor.id },
        draft: false,
        overrideAccess: false,
        req: editorReq,
      })
      created.push({ collection: 'reviewCases', id: review.id })
      await cms.update({ collection: 'reviewCases', data: { decision: 'approved', state: 'approved' }, id: review.id, overrideAccess: false, req: reviewerReq })
    }
    const reviewedPrompt = await cms.findByID({ collection: 'promptItems', id: prompt.id, depth: 0, overrideAccess: true })
    const reviewedSources = await cms.find({ collection: 'sourcePosts', depth: 0, limit: 0, overrideAccess: true, pagination: false, where: { id: { in: [source.id] } } })
    const reviewedCases = await cms.find({ collection: 'reviewCases', depth: 0, limit: 0, overrideAccess: true, pagination: false, where: { promptItem: { equals: prompt.id } } })
    const expectedSourceRevision = computePublicSourceSetRevisionHash(reviewedSources.docs as unknown as Array<Record<string, unknown>>)
    for (const review of reviewedCases.docs) {
      expect(review).toMatchObject({
        state: 'approved',
        targetCanonicalRevisionHash: reviewedPrompt.canonicalEnglishRevisionHash,
        targetMediaPublicChecksums: [],
        targetSourcePublicRevisionHash: expectedSourceRevision,
      })
    }
    await cms.update({
      collection: 'promptItems',
      data: { workflowReason: 'Required editorial checks passed', workflowState: 'approved' },
      id: prompt.id,
      locale: 'en',
      overrideAccess: false,
      req: editorReq,
    })
    const approvedPrompt = await cms.findByID({ collection: 'promptItems', id: prompt.id, depth: 0, overrideAccess: true })
    const approvedCases = await cms.find({ collection: 'reviewCases', depth: 0, limit: 0, overrideAccess: true, pagination: false, where: { promptItem: { equals: prompt.id } } })
    for (const review of approvedCases.docs) {
      expect(review).toMatchObject({
        state: 'approved',
        targetCanonicalRevisionHash: approvedPrompt.canonicalEnglishRevisionHash,
        targetMediaPublicChecksums: [],
        targetSourcePublicRevisionHash: expectedSourceRevision,
      })
    }
    await expect(
      cms.update({
        collection: 'promptItems',
        data: { _status: 'published', workflowReason: 'Publish review is missing', workflowState: 'published' },
        draft: false,
        id: prompt.id,
        locale: 'en',
        overrideAccess: false,
        req: editorReq,
      }),
    ).rejects.toThrow('Required publish review is missing or targets a stale revision')
    const unchanged = await cms.findByID({ collection: 'promptItems', id: prompt.id, locale: 'en', overrideAccess: true })
    expect(unchanged).toMatchObject({ publicEligible: false, workflowState: 'approved' })

    const publishReview = await cms.create({
      collection: 'reviewCases',
      data: { checklist: {}, policyVersion: 'm2a-cms-v1', promptItem: prompt.id, reviewType: 'publish', state: 'open', submittedBy: editor.id },
      draft: false,
      overrideAccess: false,
      req: editorReq,
    })
    created.push({ collection: 'reviewCases', id: publishReview.id })
    await cms.update({ collection: 'reviewCases', data: { decision: 'approved', state: 'approved' }, id: publishReview.id, overrideAccess: false, req: reviewerReq })
    const published = await cms.update({
      collection: 'promptItems',
      data: { _status: 'published', workflowReason: 'All publication gates passed', workflowState: 'published' },
      draft: false,
      id: prompt.id,
      locale: 'en',
      overrideAccess: false,
      req: editorReq,
    })
    expect(published).toMatchObject({ _status: 'published', publicEligible: true, workflowState: 'published' })
    await expect(readPublicPromptLocaleByID(cms, String(prompt.id), 'ja')).resolves.toMatchObject({
      contentLocale: 'en',
      fallbackLocale: 'en',
      requestedLocale: 'ja',
      sources: [{ authorDisplayName: 'Controlled fixture creator' }],
      translated: false,
    })
    const events = await cms.find({ collection: 'workflowEvents', limit: 10, overrideAccess: true, sort: 'occurredAt', where: { promptItem: { equals: prompt.id } } })
    expect(events.docs).toHaveLength(3)
    expect(events.docs.map((event) => [event.previousState, event.nextState])).toEqual([
      ['draft', 'review_required'],
      ['review_required', 'approved'],
      ['approved', 'published'],
    ])
    expect(events.docs[2]).toMatchObject({ actor: { id: editor.id }, policyVersion: 'm2a-cms-v1', reason: 'All publication gates passed' })
    expect(events.docs[2]?.correlationID).toBeTruthy()
    expect(events.docs[2]?.revisionHash).toBeTruthy()
  })
})
