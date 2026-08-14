import { createHash } from 'node:crypto'

import { assertEndpointWindow, assertRegistryRow, compileXApiQuery, redactedRequestHash } from './query'
import type {
  UtcLogicalWindow,
  XApiCapabilities,
  XDiscoveryPageLedger,
  XDiscoveryRun,
  XIngestionRepository,
  XQueryRegistryRow,
  XRunOutcome,
  XSearchEndpoint,
} from './types'
import type { XApiPageRequest, XApiPageResult } from './x-api-v2'

export interface XDiscoveryInput {
  capabilities: XApiCapabilities
  candidateBudget: number
  endpoint: XSearchEndpoint
  now?: Date
  query: XQueryRegistryRow
  window: UtcLogicalWindow
}

export interface XDiscoveryResult {
  idempotencyKey: string
  /** Candidates inserted during this invocation, excluding prior attempts. */
  newCandidateCount: number
  outcome: XRunOutcome
  run: XDiscoveryRun
}

export interface XDiscoveryApi {
  searchPage(request: XApiPageRequest): Promise<XApiPageResult>
}

/**
 * Durable pagination runner. It only talks to the API-v2 adapter and delegates
 * transactionality to the private repository boundary.
 */
export class XDiscoveryRunner {
  constructor(
    private readonly adapter: XDiscoveryApi,
    private readonly repository: XIngestionRepository,
  ) {}

  async run(input: XDiscoveryInput): Promise<XDiscoveryResult> {
    assertRegistryRow(input.query)
    if (!Number.isSafeInteger(input.candidateBudget) || input.candidateBudget <= 0) {
      throw new XDiscoveryBudgetError(input.candidateBudget)
    }
    const now = input.now ?? new Date()
    const idempotencyKey = discoveryIdempotencyKey(input.query, input.window)
    const lock = await this.repository.acquireLock(lockKey(input.query, input.window))
    if (!lock) throw new XIngestionConcurrencyError(idempotencyKey)
    try {
      const blocked = capabilityBlock(input, now)
      if (blocked) return this.finishBlockedRun(input, idempotencyKey, blocked)
      let run = await this.ensureRun(input, idempotencyKey)
      const initialCandidateCount = run.candidateCount
      if (run.outcome) {
        if (!isRetryableOutcome(run.outcome) || !isRetryDue(run.retryAt, now)) {
          return { idempotencyKey, newCandidateCount: 0, outcome: run.outcome, run }
        }
        run = await this.repository.resumeRun(idempotencyKey)
      }

      const apiQuery = compileXApiQuery(input.query.apiQuery, input.query.interactionThresholds)
      const invocationLimit = initialCandidateCount + input.candidateBudget
      while (run.candidateCount < invocationLimit) {
        const page = await this.adapter.searchPage({
          cursor: run.nextCursor,
          endpoint: input.endpoint,
          query: apiQuery,
          window: input.window,
        })
        if (page.kind === 'rate_limited') {
          run = await this.repository.finishRun(idempotencyKey, {
            completedWatermark: run.completedWatermark,
            outcome: 'rate_limited',
            retryAt: page.retryAt,
          })
          return { idempotencyKey, newCandidateCount: run.candidateCount - initialCandidateCount, outcome: 'rate_limited', run }
        }
        if (page.kind !== 'success') {
          const outcome = page.kind === 'auth_failure'
            ? 'blocked_auth'
            : page.kind === 'capability_failure'
              ? 'blocked_capability'
              : page.kind === 'retryable_failure'
                ? 'partial_retryable'
                : 'failed_terminal'
          run = await this.repository.finishRun(idempotencyKey, {
            completedWatermark: run.completedWatermark,
            outcome,
            retryAt: outcome === 'partial_retryable' ? retryAt(now) : null,
          })
          return { idempotencyKey, newCandidateCount: run.candidateCount - initialCandidateCount, outcome, run }
        }

        const withinBudget = page.posts.slice(0, Math.max(0, invocationLimit - run.candidateCount))
        const pageLedger: XDiscoveryPageLedger = {
          cursor: run.nextCursor,
          newestId: page.newestId,
          nextCursor: page.nextCursor,
          oldestId: page.oldestId,
          ordinal: run.nextPageOrdinal,
          rateLimit: page.rateLimit,
          receivedAt: now.toISOString(),
          requestHash: page.requestHash,
          resultCount: page.resultCount,
        }
        // Atomic repository call persists the next cursor before any next request.
        run = await this.repository.persistPageAndSources(idempotencyKey, pageLedger, withinBudget)
        if (withinBudget.length < page.posts.length || run.candidateCount >= invocationLimit) {
          run = await this.repository.finishRun(idempotencyKey, {
            completedWatermark: run.completedWatermark,
            outcome: 'completed_budgeted',
            retryAt: null,
          })
          return { idempotencyKey, newCandidateCount: run.candidateCount - initialCandidateCount, outcome: 'completed_budgeted', run }
        }
        if (!page.nextCursor) {
          run = await this.repository.finishRun(idempotencyKey, {
            completedWatermark: run.completedWatermark ?? page.newestId,
            outcome: 'completed',
            retryAt: null,
          })
          return { idempotencyKey, newCandidateCount: run.candidateCount - initialCandidateCount, outcome: 'completed', run }
        }
      }
      run = await this.repository.finishRun(idempotencyKey, {
        completedWatermark: run.completedWatermark,
        outcome: 'completed_budgeted',
        retryAt: null,
      })
      return { idempotencyKey, newCandidateCount: run.candidateCount - initialCandidateCount, outcome: 'completed_budgeted', run }
    } finally {
      await lock.release()
    }
  }

  private async ensureRun(input: XDiscoveryInput, idempotencyKey: string): Promise<XDiscoveryRun> {
    const existing = await this.repository.getRun(idempotencyKey)
    if (existing) return existing
    const query = compileXApiQuery(input.query.apiQuery, input.query.interactionThresholds)
    const requestHash = redactedRequestHash({ endpoint: input.endpoint, query, window: input.window })
    const querySnapshotHash = createHash('sha256').update(query).digest('hex')
    return this.repository.createRun({
      apiQuerySnapshot: query,
      candidateCount: 0,
      completedWatermark: null,
      endpoint: input.endpoint,
      idempotencyKey,
      nextCursor: null,
      nextPageOrdinal: 0,
      outcome: null,
      queryId: input.query.id,
      queryVersion: input.query.queryVersion,
      querySnapshotHash,
      requestHash,
      retryAt: null,
      window: input.window,
    })
  }

  private async finishBlockedRun(
    input: XDiscoveryInput,
    idempotencyKey: string,
    outcome: Extract<XRunOutcome, 'blocked_capability'>,
  ): Promise<XDiscoveryResult> {
    const run = await this.ensureRun(input, idempotencyKey)
    if (run.outcome) return { idempotencyKey, newCandidateCount: 0, outcome: run.outcome, run }
    const finished = await this.repository.finishRun(idempotencyKey, {
      completedWatermark: null,
      outcome,
      retryAt: null,
    })
    return { idempotencyKey, newCandidateCount: 0, outcome, run: finished }
  }
}

export class XDiscoveryBudgetError extends Error {
  constructor(readonly candidateBudget: number) {
    super('candidateBudget must be a positive safe integer; zero budget must not create a terminal run')
    this.name = 'XDiscoveryBudgetError'
  }
}

export class XIngestionConcurrencyError extends Error {
  constructor(readonly idempotencyKey: string) {
    super(`An ingestion run is already active for ${idempotencyKey}`)
    this.name = 'XIngestionConcurrencyError'
  }
}

export function discoveryIdempotencyKey(query: XQueryRegistryRow, window: UtcLogicalWindow): string {
  return `x:${query.id}:${query.queryVersion}:${window.start}:${window.end}`
}

function lockKey(query: XQueryRegistryRow, window: UtcLogicalWindow): string {
  return `x:${query.id}:${query.queryVersion}:${window.start}:${window.end}`
}

function capabilityBlock(input: XDiscoveryInput, now: Date): 'blocked_capability' | null {
  if (!input.capabilities.credentialPresent) return 'blocked_capability'
  if (input.endpoint === 'recent' && input.capabilities.recentSearch !== 'available') return 'blocked_capability'
  if (input.endpoint === 'all' && input.capabilities.fullArchive !== 'available') return 'blocked_capability'
  if (input.query.requiredCapability === 'all' && input.capabilities.fullArchive !== 'available') return 'blocked_capability'
  try {
    assertEndpointWindow(input.endpoint, input.window, now)
  } catch {
    return 'blocked_capability'
  }
  return null
}

function retryAt(now: Date): string {
  // Bounded retry fallback; repository records exact header-derived timing on 429.
  return new Date(now.getTime() + 61_000).toISOString()
}

function isRetryableOutcome(outcome: XRunOutcome): boolean {
  return outcome === 'rate_limited' || outcome === 'partial_retryable'
}

function isRetryDue(value: string | null, now: Date): boolean {
  return value !== null && Date.parse(value) <= now.getTime()
}
