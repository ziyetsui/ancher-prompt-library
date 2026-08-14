import { afterAll, describe, expect, it } from 'vitest'
import type { CollectionSlug, Payload } from 'payload'

import { restorePayloadPromptItemAsNewDraft } from '../../src/services/payload-restore-repository'

const postgresIntegration = process.env.RUN_POSTGRES_INTEGRATION === 'true' ? describe : describe.skip
let payload: Payload | undefined
const created: Array<{ collection: CollectionSlug; id: string | number }> = []

afterAll(async () => {
  if (!payload) return
  for (const document of created.filter((entry) => entry.collection === 'promptItems')) {
    const events = await payload.find({
      collection: 'workflowEvents',
      limit: 100,
      overrideAccess: true,
      where: { promptItem: { equals: document.id } },
    })
    for (const event of events.docs) {
      await payload.delete({ collection: 'workflowEvents', id: event.id, overrideAccess: true })
    }
  }
  for (const document of created.reverse()) {
    if (document.collection === 'workflowEvents') continue
    await payload.delete({ collection: document.collection, id: document.id, overrideAccess: true })
  }
  await payload.destroy()
})

postgresIntegration('Payload/PostgreSQL restore-as-new-draft', () => {
  it('copies a prior version to a draft, reopens reviews, and appends one restore audit event', async () => {
    const [{ createLocalReq, getPayload }, configModule] = await Promise.all([import('payload'), import('../../src/payload.config')])
    const cms = await getPayload({ config: configModule.default })
    payload = cms
    const actor = await cms.create({
      collection: 'users',
      data: { active: true, displayName: 'Restore admin', email: `restore-${crypto.randomUUID()}@fixture.invalid`, password: 'controlled-test-password', role: 'admin' },
      draft: false,
      overrideAccess: true,
    })
    created.push({ collection: 'users', id: actor.id })
    const source = await cms.create({
      collection: 'sourcePosts',
      data: {
        canonicalPermalink: `https://fixture.invalid/${crypto.randomUUID()}`,
        externalPostID: crypto.randomUUID(),
        originalLanguage: 'en',
        availability: 'available',
        parserVersion: 'integration-test',
        postedAt: new Date().toISOString(),
        rawSourceText: 'Controlled restore evidence.',
        publicAttributionApproved: false,
        relationType: 'root',
        responseHash: 'restore-integration-hash',
        retrievedAt: new Date().toISOString(),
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
        englishPrompt: { prompt: 'Original approved wording' },
        modelUnknown: true,
        publicEligible: false,
        slug: `restore-${crypto.randomUUID()}`,
        sources: [source.id],
        summary: 'Older summary',
        title: 'Older title',
        workflowState: 'draft',
      },
      draft: false,
      locale: 'en',
      overrideAccess: true,
    })
    created.push({ collection: 'promptItems', id: prompt.id })
    const prior = await cms.findVersions({ collection: 'promptItems', limit: 1, locale: 'en', overrideAccess: true, where: { parent: { equals: prompt.id } } })
    const sourceVersion = prior.docs[0]
    if (!sourceVersion) throw new Error('PromptItem creation did not create a version')
    await cms.update({
      collection: 'promptItems',
      data: { title: 'Newer title that will be replaced' },
      draft: false,
      id: prompt.id,
      locale: 'en',
      overrideAccess: true,
    })
    for (const reviewType of ['english_editorial', 'reconstructed_prompt', 'publish'] as const) {
      const review = await cms.create({
        collection: 'reviewCases',
        data: { checklist: {}, policyVersion: 'm2a-cms-v1', promptItem: prompt.id, reviewType, state: 'open', submittedBy: actor.id },
        draft: false,
        overrideAccess: true,
      })
      created.push({ collection: 'reviewCases', id: review.id })
    }
    const req = await createLocalReq({ user: { ...actor, collection: 'users' } as never }, cms)
    const result = await restorePayloadPromptItemAsNewDraft(cms, req, {
      actor: String(actor.id),
      correlationId: `restore-${crypto.randomUUID()}`,
      promptItemId: String(prompt.id),
      reason: 'Restore tested approved revision',
      sourceVersionId: String(sourceVersion.id),
    })

    expect(result.promptItem).toMatchObject({ _status: 'draft', restoredFromVersion: String(sourceVersion.id), workflowState: 'review_required' })
    expect(result.promptItem.localized.en?.title).toBe('Older title')
    expect(result.reopenedReviewCaseIds).toHaveLength(3)
    const events = await cms.find({ collection: 'workflowEvents', limit: 10, overrideAccess: true, where: { promptItem: { equals: prompt.id } } })
    const restoreEvents = events.docs.filter((event) => event.eventType === 'prompt_item_restored')
    for (const event of restoreEvents) created.push({ collection: 'workflowEvents', id: event.id })
    expect(restoreEvents).toHaveLength(1)
  })
})
