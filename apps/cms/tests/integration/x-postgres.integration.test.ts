import { randomUUID } from 'node:crypto'

import { sql } from '@payloadcms/db-postgres'
import { describe, expect, it } from 'vitest'

import type { XDiscoveryPageLedger, XSourcePostUpsert } from '../../src/ingestion'
import { createPayloadXIngestionRepository, XLeaseLostError } from '../../src/tasks/x-repository'

const postgresIntegration = process.env.RUN_POSTGRES_INTEGRATION === 'true' ? describe : describe.skip

postgresIntegration('X Payload/PostgreSQL durability', () => {
  it('has the migrated schema and atomically fences leases with page/cursor commits', async () => {
    const [{ createLocalReq, getPayload }, configModule] = await Promise.all([import('payload'), import('../../src/payload.config')])
    const cms = await getPayload({ config: configModule.default })
    const cleanup: Array<{ collection: 'sourcePosts' | 'users' | 'xDiscoveryRuns' | 'xOperationalLocks' | 'xQueryRegistry'; id: number | string }> = []
    try {
      const database = (cms.db as unknown as { drizzle: { execute(query: unknown): Promise<unknown> } }).drizzle
      const columns = rows(await database.execute(sql`
        SELECT table_name, column_name
        FROM information_schema.columns
        WHERE (table_name = 'payload_locked_documents_rels' AND column_name LIKE 'x_%_id')
           OR (table_name = 'x_discovery_runs' AND column_name IN ('api_query_snapshot', 'query_snapshot_hash'))
           OR (table_name = 'source_posts' AND column_name IN ('author_external_i_d', 'author_avatar_evidence_u_r_l', 'author_verified', 'conversation_i_d', 'referenced_post_evidence'));
      `)).map((row) => `${String(row.table_name)}.${String(row.column_name)}`)
      expect(columns.filter((column) => column.startsWith('payload_locked_documents_rels.x_'))).toHaveLength(7)
      expect(columns).toEqual(expect.arrayContaining([
        'x_discovery_runs.api_query_snapshot',
        'x_discovery_runs.query_snapshot_hash',
        'source_posts.author_external_i_d',
        'source_posts.referenced_post_evidence',
      ]))

      const suffix = randomUUID()
      const queryData = {
        active: true,
        apiQuery: 'prompt',
        capabilityTerms: [],
        canonicalModelIDs: [],
        interactionThresholds: {},
        languageFamily: 'en',
        landingTemplate: 'model',
        mediaRequired: false,
        outcomeTerms: [],
        owner: 'integration-test',
        product: 'ancher',
        promptTerms: ['prompt'],
        registryID: `pg-${suffix}`,
        requiredCapability: 'recent' as const,
        semrushCluster: 'fixture',
        semrushIntent: 'informational',
        tier: 'hot' as const,
        unverifiedAliases: [],
        validFrom: '2026-08-15T00:00:00.000Z',
      }
      const queryV1 = await cms.create({ collection: 'xQueryRegistry', data: { ...queryData, queryVersion: '1' }, overrideAccess: true })
      const queryV2 = await cms.create({ collection: 'xQueryRegistry', data: { ...queryData, queryVersion: '2' }, overrideAccess: true })
      cleanup.push({ collection: 'xQueryRegistry', id: queryV1.id }, { collection: 'xQueryRegistry', id: queryV2.id })

      const actor = await cms.create({
        collection: 'users',
        data: { active: true, displayName: 'X ingestion service', email: `x-pg-${suffix}@fixture.invalid`, password: 'controlled-test-password', role: 'service' },
        overrideAccess: true,
      })
      cleanup.push({ collection: 'users', id: actor.id })
      const oldReq = await createLocalReq({ user: { ...actor, collection: 'users' } }, cms)
      const successorReq = await createLocalReq({ user: { ...actor, collection: 'users' } }, cms)
      let clock = new Date('2026-08-15T12:00:00.000Z')
      const oldWorker = createPayloadXIngestionRepository(cms, oldReq, () => clock)
      const successor = createPayloadXIngestionRepository(cms, successorReq, () => clock)
      const lockKey = `x:pg:${suffix}`
      const oldLock = await oldWorker.acquireLock(lockKey)
      if (!oldLock) throw new Error('Expected the first PostgreSQL lease acquisition to succeed')
      const lockDocument = await cms.find({ collection: 'xOperationalLocks', limit: 1, overrideAccess: true, where: { lockKey: { equals: lockKey } } })
      if (lockDocument.docs[0]) cleanup.push({ collection: 'xOperationalLocks', id: lockDocument.docs[0].id })

      const run = await oldWorker.createRun({
        apiQuerySnapshot: 'prompt', candidateCount: 0, completedWatermark: null, endpoint: 'recent',
        idempotencyKey: `x:pg-run:${suffix}`, nextCursor: null, nextPageOrdinal: 0, outcome: null,
        queryId: queryData.registryID, querySnapshotHash: 'fixture-query-hash', queryVersion: '1', requestHash: 'fixture-request-hash', retryAt: null,
        window: { end: '2026-08-15T12:00:00.000Z', start: '2026-08-15T06:00:00.000Z' },
      })
      cleanup.push({ collection: 'xDiscoveryRuns', id: run.id })

      const externalPostId = `pg-post-${suffix}`
      const permalink = `https://x.com/i/web/status/${externalPostId}`
      const collision = await cms.create({
        collection: 'sourcePosts', draft: false, overrideAccess: true,
        data: {
          availability: 'available', canonicalPermalink: permalink, externalPostID: `collision-${suffix}`, originalLanguage: 'en',
          parserVersion: 'integration-test', postedAt: clock.toISOString(), publicAttributionApproved: false, rawSourceText: 'collision', relationType: 'root', responseHash: 'collision',
          retrievedAt: clock.toISOString(), rightsState: 'link_only', source: 'fixture', sourceSchemaVersion: 'integration-test',
        },
      })
      cleanup.push({ collection: 'sourcePosts', id: collision.id })
      const source: XSourcePostUpsert = {
        author: null, authorId: null, conversationId: null, createdAt: clock.toISOString(), externalPostId, language: 'en', media: [], metrics: null,
        permalink, referencedPosts: [], source: 'x', sourceText: 'prompt',
      }
      const firstPage: XDiscoveryPageLedger = {
        cursor: null, newestId: 'watermark-1', nextCursor: 'cursor-1', oldestId: externalPostId, ordinal: 0,
        rateLimit: { limit: 300, remaining: 299, resetAt: null, retryAfterAt: null }, receivedAt: clock.toISOString(), requestHash: 'page-0', resultCount: 1,
      }

      await expect(oldWorker.persistPageAndSources(run.idempotencyKey, firstPage, [source])).rejects.toThrow()
      expect((await cms.find({ collection: 'xDiscoveryPages', overrideAccess: true, where: { run: { equals: run.id } } })).docs).toHaveLength(0)
      expect(await oldWorker.getRun(run.idempotencyKey)).toMatchObject({ candidateCount: 0, nextCursor: null, nextPageOrdinal: 0 })
      await cms.delete({ collection: 'sourcePosts', id: collision.id, overrideAccess: true })
      cleanup.splice(cleanup.findIndex((entry) => entry.collection === 'sourcePosts' && entry.id === collision.id), 1)
      const committed = await oldWorker.persistPageAndSources(run.idempotencyKey, firstPage, [source])
      expect(committed).toMatchObject({ candidateCount: 1, completedWatermark: 'watermark-1', nextCursor: 'cursor-1', nextPageOrdinal: 1 })
      const storedSource = await cms.find({ collection: 'sourcePosts', limit: 1, overrideAccess: true, where: { externalPostID: { equals: externalPostId } } })
      if (storedSource.docs[0]) cleanup.push({ collection: 'sourcePosts', id: storedSource.docs[0].id })

      clock = new Date('2026-08-15T12:21:00.000Z')
      const successorLock = await successor.acquireLock(lockKey)
      if (!successorLock) throw new Error('Expected an expired PostgreSQL lease to be taken over')
      const secondPage = { ...firstPage, cursor: 'cursor-1', newestId: null, nextCursor: null, ordinal: 1, requestHash: 'page-1', resultCount: 0 }
      await expect(oldWorker.persistPageAndSources(run.idempotencyKey, secondPage, [])).rejects.toBeInstanceOf(XLeaseLostError)
      const completed = await successor.persistPageAndSources(run.idempotencyKey, secondPage, [])
      expect(completed).toMatchObject({ completedWatermark: 'watermark-1', nextCursor: null, nextPageOrdinal: 2 })
      await successorLock.release()
    } finally {
      for (const entry of cleanup.reverse()) {
        await cms.delete({ collection: entry.collection, id: entry.id, overrideAccess: true }).catch(() => undefined)
      }
      await cms.destroy()
    }
  })
})

function rows(result: unknown): Record<string, unknown>[] {
  if (Array.isArray(result)) return result as Record<string, unknown>[]
  if (result && typeof result === 'object' && Array.isArray((result as { rows?: unknown[] }).rows)) {
    return (result as { rows: Record<string, unknown>[] }).rows
  }
  return []
}
