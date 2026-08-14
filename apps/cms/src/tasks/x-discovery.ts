import type { PayloadRequest, TaskConfig } from 'payload'

import {
  XDiscoveryRunner,
  advanceAfterRun,
  dueLogicalWindow,
  initialScheduleState,
  loadXApiServerConfig,
  XApiV2Adapter,
  type DurableJobName,
  type XDiscoveryApi,
  type XApiCapabilities,
  type XRunOutcome,
} from '../ingestion'
import { discoveryIdempotencyKey } from '../ingestion'
import { createPayloadXIngestionRepository, createPayloadXOperations } from './x-repository'

type WakeupInput = { lane: DurableJobName }
type WakeupOutput = { outcome: string; processedQueries: number }
type WakeupTaskShape = { input: WakeupInput; output: WakeupOutput }

const TIER_BY_LANE = {
  dailyCuration: 'daily',
  discoverHot: 'hot',
  integritySweep: 'integrity',
} as const

const CRON_BY_LANE: Readonly<Record<DurableJobName, string>> = {
  dailyCuration: '0 41 2 * * *',
  discoverHot: '0 17 */6 * * *',
  integritySweep: '0 23 5 */3 * *',
}

/**
 * One Payload task per durable lane. Payload's cron schedules a wake-up; the
 * PostgreSQL `nextDueAt` record determines whether and which window is run.
 */
function wakeupTask(lane: DurableJobName): TaskConfig<WakeupTaskShape> {
  return {
    concurrency: () => `x-wakeup:${lane}`,
    handler: async ({ req }) => {
      const now = new Date()
      const operations = createPayloadXOperations(req.payload, req)
      // A first boot begins with the last complete window. Starting at the
      // current boundary would create an end time in the future and correctly
      // be rejected by Recent Search, but would leave every new deployment idle.
      const schedule = await operations.getOrCreateSchedule(lane, initialScheduleState(lane, new Date(now.getTime() - laneDuration(lane))))
      const due = dueLogicalWindow(schedule, now)
      if (!due) return { output: { outcome: 'not_due', processedQueries: 0 } }

      const queries = selectCurrentQueryVersions(await operations.findActiveQueries(TIER_BY_LANE[lane]), now)
      const { adapter, capabilities } = await xApiRuntime(queries.some((query) => query.requiredCapability === 'all'))
      await operations.recordCapabilityProbe(capabilities)
      const repository = createPayloadXIngestionRepository(req.payload, req)
      const pending: typeof queries = []
      const terminalOutcomes = new Map<string, XRunOutcome>()
      for (const query of queries) {
        const existing = await repository.getRun(discoveryIdempotencyKey(query, due.window))
        if (existing?.outcome === 'completed' || existing?.outcome === 'completed_budgeted') {
          terminalOutcomes.set(queryVersionKey(query), existing.outcome)
        } else {
          pending.push(query)
        }
      }
      const allocations = fairCandidateAllocations(pending, schedule.candidateBudget, due.window.start)
      const outcomes: XRunOutcome[] = []
      for (const query of pending) {
        const allocation = allocations.get(queryVersionKey(query)) ?? 0
        if (allocation === 0) continue
        const runner = new XDiscoveryRunner(adapter, repository)
        const result = await runner.run({
          candidateBudget: allocation,
          capabilities,
          endpoint: query.requiredCapability,
          now,
          query,
          window: due.window,
        })
        outcomes.push(result.outcome)
        if (result.outcome === 'completed' || result.outcome === 'completed_budgeted') {
          terminalOutcomes.set(queryVersionKey(query), result.outcome)
        }
      }

      if (lane === 'integritySweep' && 'lookupPosts' in adapter && capabilities.recentSearch === 'available') {
        await produceRevalidationEvents(req, adapter, operations)
      }

      const allQueriesComplete = queries.length > 0 && terminalOutcomes.size === queries.length
      const outcome = allQueriesComplete ? 'completed' : outcomes.length === 0 ? 'budget_deferred' : aggregateOutcome(outcomes)
      const advanced = allQueriesComplete
        ? advanceAfterRun(schedule, 'completed')
        : schedule
      await operations.updateSchedule(schedule.id, advanced, outcome)
      return { output: { outcome, processedQueries: queries.length } }
    },
    inputSchema: [],
    label: `X API ${lane} wake-up`,
    outputSchema: [
      { name: 'outcome', required: true, type: 'text' },
      { name: 'processedQueries', required: true, type: 'number' },
    ],
    retries: 0,
    schedule: [{ cron: CRON_BY_LANE[lane], queue: 'x-ingestion' }],
    slug: `x-${lane}-wakeup`,
  }
}

/** Registered with Payload jobs; deployment only needs an always-on job runner. */
export const xDiscoveryTasks = [
  wakeupTask('discoverHot'),
  wakeupTask('dailyCuration'),
  wakeupTask('integritySweep'),
]

interface XOperationalApi extends XDiscoveryApi {
  lookupPosts?(externalPostIds: readonly string[]): ReturnType<XApiV2Adapter['lookupPosts']>
}

async function xApiRuntime(probeArchive: boolean): Promise<{ adapter: XOperationalApi; capabilities: XApiCapabilities }> {
  try {
    const config = loadXApiServerConfig()
    const adapter = new XApiV2Adapter(config)
    return { adapter, capabilities: await adapter.probeCapabilities(probeArchive) }
  } catch {
    const blockedAdapter = {
      async searchPage() {
        return {
          httpStatus: 0,
          kind: 'capability_failure' as const,
          rateLimit: { limit: null, remaining: null, resetAt: null, retryAfterAt: null },
          requestHash: 'blocked-capability-no-request',
        }
      },
    }
    return {
      adapter: blockedAdapter,
      capabilities: {
        checkedAt: new Date().toISOString(),
        configurationFingerprint: 'missing-x-bearer-token',
        credentialPresent: false,
        fullArchive: 'unknown',
        rateLimit: null,
        recentSearch: 'unknown',
      },
    }
  }
}

function aggregateOutcome(outcomes: readonly XRunOutcome[]): XRunOutcome | 'not_due' {
  if (outcomes.length === 0) return 'not_due'
  if (outcomes.every((value) => value === 'completed' || value === 'completed_budgeted')) return 'completed'
  if (outcomes.includes('blocked_auth')) return 'blocked_auth'
  if (outcomes.includes('blocked_capability')) return 'blocked_capability'
  if (outcomes.includes('rate_limited')) return 'rate_limited'
  if (outcomes.includes('partial_retryable')) return 'partial_retryable'
  return 'failed_terminal'
}

/** Selects the newest valid append-only version for each logical registry ID. */
export function selectCurrentQueryVersions(rows: readonly import('../ingestion').XQueryRegistryRow[], now: Date) {
  const current = new Map<string, import('../ingestion').XQueryRegistryRow>()
  for (const row of rows) {
    if (Date.parse(row.validFrom) > now.getTime() || (row.validUntil && Date.parse(row.validUntil) <= now.getTime())) continue
    const prior = current.get(row.id)
    if (!prior || Date.parse(row.validFrom) > Date.parse(prior.validFrom) ||
      (row.validFrom === prior.validFrom && row.queryVersion.localeCompare(prior.queryVersion) > 0)) {
      current.set(row.id, row)
    }
  }
  return [...current.values()].filter((row) => row.active).sort((left, right) => queryVersionKey(left).localeCompare(queryVersionKey(right)))
}

/** Deterministic fair-share allocation; a small budget rotates across windows. */
export function fairCandidateAllocations(
  queries: readonly import('../ingestion').XQueryRegistryRow[],
  budget: number,
  rotationSeed: string,
): ReadonlyMap<string, number> {
  const result = new Map<string, number>()
  if (queries.length === 0 || budget <= 0) return result
  const base = Math.floor(budget / queries.length)
  const remainder = budget % queries.length
  const offset = [...rotationSeed].reduce((sum, character) => sum + character.charCodeAt(0), 0) % queries.length
  for (let index = 0; index < queries.length; index += 1) {
    const distance = (index - offset + queries.length) % queries.length
    result.set(queryVersionKey(queries[index]!), base + (distance < remainder ? 1 : 0))
  }
  return result
}

async function produceRevalidationEvents(
  req: PayloadRequest,
  adapter: XOperationalApi,
  operations: ReturnType<typeof createPayloadXOperations>,
): Promise<void> {
  if (!adapter.lookupPosts) return
  const candidates = await operations.findRevalidationCandidates(100)
  if (candidates.length === 0) return
  const result = await adapter.lookupPosts(candidates)
  await operations.recordRevalidatedSources(result)
  for (const externalPostID of result.unavailablePostIds) {
    await req.payload.jobs.queue({
      input: { externalPostID, reason: 'revalidation_failed' },
      overrideAccess: true,
      queue: 'x-removal',
      req,
      task: 'x-removal-event',
    })
  }
}

function queryVersionKey(query: Pick<import('../ingestion').XQueryRegistryRow, 'id' | 'queryVersion'>): string {
  return `${query.id}:${query.queryVersion}`
}

function laneDuration(lane: DurableJobName): number {
  if (lane === 'discoverHot') return 6 * 60 * 60 * 1000
  if (lane === 'dailyCuration') return 24 * 60 * 60 * 1000
  return 72 * 60 * 60 * 1000
}
