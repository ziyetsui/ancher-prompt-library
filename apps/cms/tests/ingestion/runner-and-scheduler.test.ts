import { describe, expect, it } from 'vitest'

import {
  XDiscoveryRunner,
  advanceAfterRun,
  applyXRemovalEvent,
  dueLogicalWindow,
  type XApiCapabilities,
  type XApiPageRequest,
  type XApiPageResult,
  type XDiscoveryLock,
  type XDiscoveryPageLedger,
  type XDiscoveryRun,
  type XIngestionRepository,
  type XQueryRegistryRow,
  type XSourcePostUpsert,
} from '../../src/ingestion'
import { fairCandidateAllocations, selectCurrentQueryVersions } from '../../src/tasks/x-discovery'

const NOW = new Date('2026-08-15T12:00:00.000Z')
const WINDOW = { end: '2026-08-15T12:00:00.000Z', start: '2026-08-15T06:00:00.000Z' }
const QUERY: XQueryRegistryRow = {
  active: true,
  apiQuery: 'seedance prompt min_likes:20',
  capabilityTerms: ['image to video'],
  canonicalModelIds: ['seedance-2.5'],
  id: 'seedance-hot-en',
  interactionThresholds: {},
  languageFamily: 'en',
  landingTemplate: 'model',
  mediaRequired: false,
  outcomeTerms: ['video'],
  owner: 'research',
  product: 'ancher',
  promptTerms: ['prompt'],
  queryVersion: '2026-08-15.1',
  requiredCapability: 'recent',
  semrushCluster: 'seedance prompts',
  semrushIntent: 'informational',
  tier: 'hot',
  unverifiedAliases: [],
  validFrom: '2026-08-15T00:00:00.000Z',
  validUntil: null,
}
const CAPABILITIES: XApiCapabilities = {
  checkedAt: NOW.toISOString(),
  configurationFingerprint: 'safe',
  credentialPresent: true,
  fullArchive: 'unknown',
  rateLimit: null,
  recentSearch: 'available',
}

class MemoryRepository implements XIngestionRepository {
  readonly pages: XDiscoveryPageLedger[] = []
  readonly sourceIds = new Set<string>()
  private readonly runs = new Map<string, XDiscoveryRun>()
  private locked = false

  get runCount(): number { return this.runs.size }

  async acquireLock(): Promise<XDiscoveryLock | null> {
    if (this.locked) return null
    this.locked = true
    return { key: 'fixture-lock', token: 'fixture-token', release: async () => { this.locked = false } }
  }

  async createRun(run: Omit<XDiscoveryRun, 'id'>): Promise<XDiscoveryRun> {
    const stored = { ...run, id: `run-${this.runs.size + 1}` }
    this.runs.set(stored.idempotencyKey, stored)
    return stored
  }

  async finishRun(idempotencyKey: string, patch: Pick<XDiscoveryRun, 'outcome' | 'retryAt' | 'completedWatermark'>): Promise<XDiscoveryRun> {
    const existing = this.requireRun(idempotencyKey)
    const updated = { ...existing, ...patch }
    this.runs.set(idempotencyKey, updated)
    return updated
  }

  async getRun(idempotencyKey: string): Promise<XDiscoveryRun | null> {
    return this.runs.get(idempotencyKey) ?? null
  }

  async resumeRun(idempotencyKey: string): Promise<XDiscoveryRun> {
    const existing = this.requireRun(idempotencyKey)
    const updated = { ...existing, outcome: null, retryAt: null }
    this.runs.set(idempotencyKey, updated)
    return updated
  }

  async persistPageAndSources(
    idempotencyKey: string,
    page: XDiscoveryPageLedger,
    sources: readonly XSourcePostUpsert[],
  ): Promise<XDiscoveryRun> {
    const existing = this.requireRun(idempotencyKey)
    if (!this.pages.some((entry) => entry.ordinal === page.ordinal)) this.pages.push(page)
    for (const source of sources) this.sourceIds.add(`${source.source}:${source.externalPostId}`)
    const updated = {
      ...existing,
      candidateCount: existing.candidateCount + sources.length,
      completedWatermark: existing.nextPageOrdinal === 0 ? page.newestId : existing.completedWatermark,
      nextCursor: page.nextCursor,
      nextPageOrdinal: page.ordinal + 1,
    }
    this.runs.set(idempotencyKey, updated)
    return updated
  }

  private requireRun(idempotencyKey: string): XDiscoveryRun {
    const found = this.runs.get(idempotencyKey)
    if (!found) throw new Error('missing run')
    return found
  }
}

function page(number: number, nextCursor: string | null): XApiPageResult {
  return {
    kind: 'success',
    newestId: number === 0 ? 'top' : null,
    nextCursor,
    oldestId: `post-${number}`,
    posts: [{
      author: null,
      authorId: null,
      conversationId: null,
      createdAt: null,
      externalPostId: `post-${number}`,
      language: 'en',
      media: [],
      metrics: null,
      permalink: `https://x.com/i/web/status/post-${number}`,
      referencedPosts: [],
      source: 'x',
      sourceText: 'prompt',
    }],
    rateLimit: { limit: 300, remaining: 299 - number, resetAt: null, retryAfterAt: null },
    requestHash: `hash-${number}`,
    resultCount: 1,
  }
}

describe('durable X discovery', () => {
  it('resumes twenty persisted cursor pages without duplicate sources or ledger gaps', async () => {
    const repository = new MemoryRepository()
    let calls = 0
    const api = {
      async searchPage(request: XApiPageRequest): Promise<XApiPageResult> {
        const number = request.cursor ? Number(request.cursor.replace('cursor-', '')) : 0
        calls += 1
        return page(number, number === 19 ? null : `cursor-${number + 1}`)
      },
    }
    const runner = new XDiscoveryRunner(api, repository)
    const result = await runner.run({
      candidateBudget: 50,
      capabilities: CAPABILITIES,
      endpoint: 'recent',
      now: NOW,
      query: QUERY,
      window: WINDOW,
    })
    expect(result.outcome).toBe('completed')
    expect(calls).toBe(20)
    expect(repository.pages.map((entry) => entry.ordinal)).toEqual([...Array(20).keys()])
    expect(repository.sourceIds.size).toBe(20)
    expect(result.run.completedWatermark).toBe('top')

    const replay = await runner.run({ candidateBudget: 50, capabilities: CAPABILITIES, endpoint: 'recent', now: NOW, query: QUERY, window: WINDOW })
    expect(replay.outcome).toBe('completed')
    expect(calls).toBe(20)
    expect(repository.sourceIds.size).toBe(20)
  })

  it('does not request an archive-only row without proven archive capability', async () => {
    const repository = new MemoryRepository()
    let requested = false
    const runner = new XDiscoveryRunner({
      async searchPage(): Promise<XApiPageResult> {
        requested = true
        return page(0, null)
      },
    }, repository)
    const result = await runner.run({
      candidateBudget: 10,
      capabilities: CAPABILITIES,
      endpoint: 'all',
      now: NOW,
      query: { ...QUERY, requiredCapability: 'all' },
      window: WINDOW,
    })
    expect(result.outcome).toBe('blocked_capability')
    expect(requested).toBe(false)
  })

  it('resumes from every saved cursor position after a retryable crash without ledger gaps', async () => {
    for (let crashAt = 0; crashAt < 20; crashAt += 1) {
      const repository = new MemoryRepository()
      let failed = false
      const runner = new XDiscoveryRunner({
        async searchPage(request: XApiPageRequest): Promise<XApiPageResult> {
          const number = request.cursor ? Number(request.cursor.replace('cursor-', '')) : 0
          if (number === crashAt && !failed) {
            failed = true
            return {
              httpStatus: 503,
              kind: 'retryable_failure',
              rateLimit: { limit: null, remaining: null, resetAt: null, retryAfterAt: null },
              requestHash: `failed-${number}`,
            }
          }
          return page(number, number === 19 ? null : `cursor-${number + 1}`)
        },
      }, repository)
      const first = await runner.run({
        candidateBudget: 50,
        capabilities: CAPABILITIES,
        endpoint: 'recent',
        now: NOW,
        query: QUERY,
        window: WINDOW,
      })
      expect(first.outcome).toBe('partial_retryable')
      const resumed = await runner.run({
        candidateBudget: 50,
        capabilities: CAPABILITIES,
        endpoint: 'recent',
        now: new Date(NOW.getTime() + 62_000),
        query: QUERY,
        window: WINDOW,
      })
      expect(resumed.outcome).toBe('completed')
      expect(first.newCandidateCount).toBe(crashAt)
      expect(resumed.newCandidateCount).toBe(20 - crashAt)
      expect(resumed.run.completedWatermark).toBe('top')
      expect(repository.pages.map((entry) => entry.ordinal)).toEqual([...Array(20).keys()])
      expect(repository.sourceIds.size).toBe(20)
    }
  })

  it('fails before lock, API, or terminal run creation when the invocation budget is zero', async () => {
    const repository = new MemoryRepository()
    let requested = false
    const runner = new XDiscoveryRunner({
      async searchPage(): Promise<XApiPageResult> {
        requested = true
        return page(0, null)
      },
    }, repository)

    await expect(runner.run({
      candidateBudget: 0,
      capabilities: CAPABILITIES,
      endpoint: 'recent',
      now: NOW,
      query: QUERY,
      window: WINDOW,
    })).rejects.toThrow('zero budget must not create a terminal run')
    expect(requested).toBe(false)
    expect(repository.runCount).toBe(0)
  })
})

describe('durable scheduler and removals', () => {
  it('allocates a global candidate budget fairly and rotates a sub-query remainder', () => {
    const queries = [0, 1, 2].map((index) => ({ ...QUERY, id: `q-${index}` }))
    const first = fairCandidateAllocations(queries, 2, 'window-a')
    const second = fairCandidateAllocations(queries, 2, 'window-b')

    expect([...first.values()].reduce((sum, value) => sum + value, 0)).toBe(2)
    expect([...first.values()].filter((value) => value === 1)).toHaveLength(2)
    expect([...second.values()].reduce((sum, value) => sum + value, 0)).toBe(2)
    expect([...first.entries()].filter(([, value]) => value === 0).map(([key]) => key))
      .not.toEqual([...second.entries()].filter(([, value]) => value === 0).map(([key]) => key))
  })

  it('uses only the newest append-only query version and honors an inactive tombstone', () => {
    const rows: XQueryRegistryRow[] = [
      { ...QUERY, apiQuery: 'old prompt', queryVersion: '1', validFrom: '2026-08-14T00:00:00.000Z' },
      { ...QUERY, apiQuery: 'new prompt', queryVersion: '2', validFrom: '2026-08-15T00:00:00.000Z' },
    ]
    expect(selectCurrentQueryVersions(rows, NOW)).toMatchObject([{ apiQuery: 'new prompt', queryVersion: '2' }])
    expect(selectCurrentQueryVersions([
      ...rows,
      { ...QUERY, active: false, apiQuery: 'disabled', queryVersion: '3', validFrom: '2026-08-15T06:00:00.000Z' },
    ], NOW)).toEqual([])
  })

  it('does not advance a missed window until a completed terminal outcome', () => {
    const state = { job: 'discoverHot' as const, nextDueAt: '2026-08-15T06:00:00.000Z' }
    expect(dueLogicalWindow(state, NOW)?.window).toEqual(WINDOW)
    expect(advanceAfterRun(state, 'rate_limited')).toEqual(state)
    expect(advanceAfterRun(state, 'completed')).toEqual({ job: 'discoverHot', nextDueAt: '2026-08-15T12:00:00.000Z' })
  })

  it('holds all affected public items before one targeted removal release', async () => {
    const calls: string[] = []
    const ids = await applyXRemovalEvent({
      findPublicItemsByExternalPostId: async () => ['p1', 'p2'],
      holdPublicItem: async ({ promptItemId }) => { calls.push(`hold:${promptItemId}`) },
      requestTargetedRemovalRelease: async ({ promptItemIds }) => { calls.push(`release:${promptItemIds.join(',')}`) },
    }, { externalPostId: 'x1', reason: 'delete' })
    expect(ids).toEqual(['p1', 'p2'])
    expect(calls).toEqual(['hold:p1', 'hold:p2', 'release:p1,p2'])
  })
})
