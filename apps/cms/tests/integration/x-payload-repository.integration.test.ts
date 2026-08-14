import { describe, expect, it } from 'vitest'

import { createPayloadXIngestionRepository, XLeaseLostError } from '../../src/tasks/x-repository'

type Doc = Record<string, unknown> & { id: number }

/** Fixture-only Local API double: it deliberately does not claim a PostgreSQL pass. */
class FixturePayload {
  readonly db = {}
  private nextID = 1
  private readonly records = new Map<string, Doc[]>()

  async create({ collection, data }: { collection: string; data: Record<string, unknown> }): Promise<Doc> {
    const docs = this.records.get(collection) ?? []
    const unique = uniqueField(collection)
    if (unique && docs.some((doc) => doc[unique] === data[unique])) throw new Error('unique violation')
    const doc = { ...data, id: this.nextID++ }
    docs.push(doc)
    this.records.set(collection, docs)
    return doc
  }

  async delete({ collection, id }: { collection: string; id: number }): Promise<void> {
    this.records.set(collection, (this.records.get(collection) ?? []).filter((doc) => doc.id !== id))
  }

  async find({ collection, where }: { collection: string; where?: Record<string, unknown> }): Promise<{ docs: Doc[] }> {
    return { docs: (this.records.get(collection) ?? []).filter((doc) => matches(doc, where)) }
  }

  async findByID({ collection, id }: { collection: string; id: number }): Promise<Doc> {
    const found = (this.records.get(collection) ?? []).find((doc) => doc.id === Number(id))
    if (!found) throw new Error('missing')
    return found
  }

  async update({ collection, id, data }: { collection: string; id: number; data: Record<string, unknown> }): Promise<Doc> {
    const found = await this.findByID({ collection, id })
    Object.assign(found, data)
    return found
  }

  docs(collection: string): readonly Doc[] { return this.records.get(collection) ?? [] }
}

describe('X Payload repository fixture contract', () => {
  it('persists a page and source upsert once for an immutable run/page key', async () => {
    const payload = new FixturePayload()
    const req = { payload } as never
    const repository = createPayloadXIngestionRepository(payload as never, req, () => new Date('2026-08-15T12:00:00.000Z'))
    const lock = await repository.acquireLock('x:fixture-window')
    expect(lock).not.toBeNull()
    const run = await repository.createRun({
      apiQuerySnapshot: 'seedance prompt min_likes:20',
      candidateCount: 0,
      completedWatermark: null,
      endpoint: 'recent',
      idempotencyKey: 'x:fixture:1:2026-08-15T06:00:00.000Z:2026-08-15T12:00:00.000Z',
      nextCursor: null,
      nextPageOrdinal: 0,
      outcome: null,
      queryId: 'fixture',
      queryVersion: '1',
      querySnapshotHash: 'query-snapshot-hash',
      requestHash: 'run-hash',
      retryAt: null,
      window: { end: '2026-08-15T12:00:00.000Z', start: '2026-08-15T06:00:00.000Z' },
    })
    const page = {
      cursor: null,
      newestId: 'x-1',
      nextCursor: null,
      oldestId: 'x-1',
      ordinal: 0,
      rateLimit: { limit: 300, remaining: 299, resetAt: null, retryAfterAt: null },
      receivedAt: '2026-08-15T12:00:00.000Z',
      requestHash: 'page-hash',
      resultCount: 1,
    }
    const source = {
      author: {
        displayName: 'Prompt Author',
        externalAuthorId: 'author-1',
        handle: 'promptauthor',
        profileImageUrl: 'https://pbs.twimg.com/avatar.jpg',
        verified: true,
      },
      authorId: 'author-1',
      conversationId: 'thread-1',
      createdAt: '2026-08-15T11:00:00.000Z',
      externalPostId: 'x-1',
      language: 'en',
      media: [],
      metrics: { bookmarkCount: null, impressionCount: null, likeCount: 4, quoteCount: 0, replyCount: 1, repostCount: 2 },
      permalink: 'https://x.com/i/web/status/x-1',
      referencedPosts: [{ externalPostId: 'quoted-1', relationType: 'quoted' as const }],
      source: 'x' as const,
      sourceText: 'A prompt',
    }

    const first = await repository.persistPageAndSources(run.idempotencyKey, page, [source])
    const replay = await repository.persistPageAndSources(run.idempotencyKey, page, [source])

    expect(first.candidateCount).toBe(1)
    expect(first.completedWatermark).toBe('x-1')
    expect(replay.candidateCount).toBe(1)
    expect(payload.docs('xDiscoveryPages')).toHaveLength(1)
    expect(payload.docs('sourcePosts')).toHaveLength(1)
    expect(payload.docs('sourcePosts')[0]?.metricSnapshots).toHaveLength(1)
    expect(payload.docs('sourcePosts')[0]).toMatchObject({
      authorAvatarEvidenceURL: 'https://pbs.twimg.com/avatar.jpg',
      authorExternalID: 'author-1',
      authorHandle: 'promptauthor',
      conversationID: 'thread-1',
      quotePostID: 'quoted-1',
      referencedPostEvidence: [{ externalPostId: 'quoted-1', relationType: 'quoted' }],
    })
    await lock?.release()
  })

  it('uses a unique lease record to reject overlapping work and releases it after completion', async () => {
    const payload = new FixturePayload()
    const req = { payload } as never
    const repository = createPayloadXIngestionRepository(payload as never, req)
    const lock = await repository.acquireLock('x:fixture-window')
    expect(lock).not.toBeNull()
    expect(await repository.acquireLock('x:fixture-window')).toBeNull()
    await lock?.release()
    expect(await repository.acquireLock('x:fixture-window')).not.toBeNull()
  })

  it('fences an expired worker token before it can commit a page or cursor', async () => {
    const payload = new FixturePayload()
    const req = { payload } as never
    let clock = new Date('2026-08-15T12:00:00.000Z')
    const oldWorker = createPayloadXIngestionRepository(payload as never, req, () => clock)
    const successor = createPayloadXIngestionRepository(payload as never, req, () => clock)
    const oldLock = await oldWorker.acquireLock('x:fenced-window')
    expect(oldLock).not.toBeNull()
    const run = await oldWorker.createRun({
      apiQuerySnapshot: 'prompt',
      candidateCount: 0,
      completedWatermark: null,
      endpoint: 'recent',
      idempotencyKey: 'x:fenced:1:window',
      nextCursor: null,
      nextPageOrdinal: 0,
      outcome: null,
      queryId: 'fenced',
      queryVersion: '1',
      querySnapshotHash: 'snapshot-hash',
      requestHash: 'request-hash',
      retryAt: null,
      window: { end: '2026-08-15T12:00:00.000Z', start: '2026-08-15T06:00:00.000Z' },
    })
    clock = new Date('2026-08-15T12:21:00.000Z')
    const successorLock = await successor.acquireLock('x:fenced-window')
    expect(successorLock?.token).not.toBe(oldLock?.token)
    const ledger = {
      cursor: null,
      newestId: 'newest',
      nextCursor: 'cursor-2',
      oldestId: 'oldest',
      ordinal: 0,
      rateLimit: { limit: 300, remaining: 299, resetAt: null, retryAfterAt: null },
      receivedAt: clock.toISOString(),
      requestHash: 'page-hash',
      resultCount: 0,
    }

    await expect(oldWorker.persistPageAndSources(run.idempotencyKey, ledger, [])).rejects.toBeInstanceOf(XLeaseLostError)
    expect(payload.docs('xDiscoveryPages')).toHaveLength(0)
    const committed = await successor.persistPageAndSources(run.idempotencyKey, ledger, [])
    expect(committed).toMatchObject({ completedWatermark: 'newest', nextCursor: 'cursor-2', nextPageOrdinal: 1 })
    expect(payload.docs('xDiscoveryPages')).toHaveLength(1)
    await successorLock?.release()
  })
})

function uniqueField(collection: string): string | null {
  if (collection === 'xDiscoveryRuns') return 'idempotencyKey'
  if (collection === 'xDiscoveryPages') return null
  if (collection === 'xOperationalLocks') return 'lockKey'
  if (collection === 'sourcePosts') return 'canonicalPermalink'
  return null
}

function matches(document: Doc, where: Record<string, unknown> | undefined): boolean {
  if (!where) return true
  if (Array.isArray(where.and)) return where.and.every((entry) => matches(document, entry as Record<string, unknown>))
  return Object.entries(where).every(([field, condition]) => {
    if (!condition || typeof condition !== 'object') return document[field] === condition
    const value = condition as Record<string, unknown>
    if ('equals' in value) return document[field] === value.equals
    if ('contains' in value) return Array.isArray(document[field]) && (document[field] as unknown[]).includes(value.contains)
    return false
  })
}
