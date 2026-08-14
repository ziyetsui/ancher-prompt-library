import { createHash, randomUUID } from 'node:crypto'

import { sql } from '@payloadcms/db-postgres'
import { commitTransaction, initTransaction, killTransaction, type Payload, type PayloadRequest } from 'payload'

import type {
  DurableJobName,
  DurableScheduleState,
  XApiCapabilities,
  XDiscoveryPageLedger,
  XDiscoveryRun,
  XIngestionRepository,
  XQueryRegistryRow,
  XRemovalRepository,
  XRunOutcome,
  XSourcePostUpsert,
  XSourceRevalidationResult,
  XWindowTier,
} from '../ingestion'

type PayloadDocument = Record<string, unknown> & { id: string | number }

/** Minimal Local API surface; this makes fixture tests independent of a running PostgreSQL instance. */
export interface PayloadXOperationalClient {
  create(args: Record<string, unknown>): Promise<PayloadDocument>
  delete(args: Record<string, unknown>): Promise<unknown>
  find(args: Record<string, unknown>): Promise<{ docs: PayloadDocument[] }>
  findByID(args: Record<string, unknown>): Promise<PayloadDocument>
  update(args: Record<string, unknown>): Promise<PayloadDocument>
}

const LOCK_LEASE_MS = 20 * 60 * 1000
const INGESTION_CONTEXT = { ingestionEvidenceWrite: true }

/**
 * Adapts the core runner to private Payload/PostgreSQL collections. No raw API
 * response, authorization header, or media URL is persisted here.
 */
export function createPayloadXIngestionRepository(
  payload: PayloadXOperationalClient | Payload,
  req: PayloadRequest,
  now: () => Date = () => new Date(),
): XIngestionRepository {
  const client = payload as unknown as PayloadXOperationalClient
  let activeLease: PayloadLease | null = null
  return {
    acquireLock: async (key) => {
      const acquired = await acquirePayloadLease(client, req, key, now)
      if (!acquired) return null
      activeLease = acquired
      return {
        key: acquired.key,
        token: acquired.token,
        release: async () => {
          await releasePayloadLease(client, req, acquired, now)
          if (activeLease?.token === acquired.token) activeLease = null
        },
      }
    },
    createRun: async (run) => withLeaseTransaction(client, req, requireActiveLease(activeLease), now, async () =>
      toRun(await client.create({
        collection: 'xDiscoveryRuns',
        data: runData(run),
        overrideAccess: true,
        req,
      }))),
    finishRun: async (idempotencyKey, patch) => withLeaseTransaction(client, req, requireActiveLease(activeLease), now, async () => {
      const found = await requireOne(client, 'xDiscoveryRuns', { idempotencyKey: { equals: idempotencyKey } }, req)
      return toRun(await client.update({
        collection: 'xDiscoveryRuns',
        id: found.id,
        data: { completedWatermark: patch.completedWatermark, outcome: patch.outcome, retryAt: patch.retryAt },
        overrideAccess: true,
        req,
      }))
    }),
    getRun: async (idempotencyKey) => {
      const found = await findOne(client, 'xDiscoveryRuns', { idempotencyKey: { equals: idempotencyKey } }, req)
      return found ? toRun(found) : null
    },
    resumeRun: async (idempotencyKey) => withLeaseTransaction(client, req, requireActiveLease(activeLease), now, async () => {
      const found = await requireOne(client, 'xDiscoveryRuns', { idempotencyKey: { equals: idempotencyKey } }, req)
      return toRun(await client.update({
        collection: 'xDiscoveryRuns',
        id: found.id,
        data: { outcome: null, retryAt: null },
        overrideAccess: true,
        req,
      }))
    }),
    persistPageAndSources: async (idempotencyKey, page, sources) => persistPayloadPageAndSources(
      client, req, requireActiveLease(activeLease), idempotencyKey, page, sources, now,
    ),
  }
}

export interface PayloadXOperations {
  findActiveQueries(tier: XWindowTier): Promise<XQueryRegistryRow[]>
  findRevalidationCandidates(limit: number): Promise<readonly string[]>
  getOrCreateSchedule(job: DurableJobName, state: DurableScheduleState): Promise<PayloadScheduleState>
  recordRevalidatedSources(result: XSourceRevalidationResult): Promise<void>
  recordCapabilityProbe(capabilities: XApiCapabilities): Promise<void>
  updateSchedule(id: string, state: DurableScheduleState, outcome: XRunOutcome | 'not_due' | 'budget_deferred'): Promise<void>
}

export interface PayloadScheduleState extends DurableScheduleState {
  candidateBudget: number
  id: string
}

export function createPayloadXOperations(
  payload: PayloadXOperationalClient | Payload,
  req: PayloadRequest,
): PayloadXOperations {
  const client = payload as unknown as PayloadXOperationalClient
  return {
    async findActiveQueries(tier) {
      const result = await client.find({
        collection: 'xQueryRegistry',
        depth: 0,
        limit: 0,
        pagination: false,
        overrideAccess: true,
        req,
        where: { tier: { equals: tier } },
      })
      return result.docs.map(toQueryRegistryRow)
    },
    async findRevalidationCandidates(limit) {
      const result = await client.find({
        collection: 'sourcePosts',
        depth: 0,
        limit,
        overrideAccess: true,
        pagination: false,
        req,
        sort: 'lastRevalidatedAt',
        where: { and: [{ source: { equals: 'x' } }, { availability: { equals: 'available' } }] },
      })
      return result.docs.map((document) => string(document.externalPostID)).filter(Boolean)
    },
    async getOrCreateSchedule(job, state) {
      const found = await findOne(client, 'xScheduleStates', { job: { equals: job } }, req)
      if (found) return toSchedule(found)
      try {
        return toSchedule(await client.create({
          collection: 'xScheduleStates',
          data: { candidateBudget: 1000, job, nextDueAt: state.nextDueAt },
          overrideAccess: true,
          req,
        }))
      } catch {
        const raced = await requireOne(client, 'xScheduleStates', { job: { equals: job } }, req)
        return toSchedule(raced)
      }
    },
    async recordCapabilityProbe(capabilities) {
      await client.create({
        collection: 'xCapabilityProbes',
        data: {
          checkedAt: capabilities.checkedAt,
          configurationFingerprint: capabilities.configurationFingerprint,
          credentialPresent: capabilities.credentialPresent,
          fullArchive: capabilities.fullArchive,
          rateLimit: capabilities.rateLimit,
          recentSearch: capabilities.recentSearch,
        },
        overrideAccess: true,
        req,
      })
    },
    async recordRevalidatedSources(result) {
      for (const source of result.availablePosts) {
        const existing = await findOne(client, 'sourcePosts', {
          and: [{ source: { equals: 'x' } }, { externalPostID: { equals: source.externalPostId } }],
        }, req)
        if (!existing) continue
        const snapshot = {
          capturedAt: result.checkedAt,
          metrics: source.metrics,
          responseHash: sourceEvidenceHash(source),
        }
        const prior = Array.isArray(existing.metricSnapshots) ? existing.metricSnapshots : []
        const metricSnapshots = prior.some((value) => isSameResponseSnapshot(value, snapshot)) ? prior : [...prior, snapshot]
        await client.update({
          collection: 'sourcePosts',
          context: INGESTION_CONTEXT,
          data: { lastRevalidatedAt: result.checkedAt, metricSnapshots },
          id: existing.id,
          overrideAccess: true,
          req,
        })
      }
    },
    async updateSchedule(id, state, outcome) {
      await client.update({
        collection: 'xScheduleStates',
        id,
        data: { lastOutcome: outcome, lastRunAt: new Date().toISOString(), nextDueAt: state.nextDueAt },
        overrideAccess: true,
        req,
      })
    },
  }
}

/** Applies a compliance/revalidation removal by changing SourcePost availability first. */
export function createPayloadXRemovalRepository(
  payload: PayloadXOperationalClient | Payload,
  req: PayloadRequest,
): XRemovalRepository {
  const client = payload as unknown as PayloadXOperationalClient
  return {
    async findPublicItemsByExternalPostId(externalPostId) {
      const source = await findOne(client, 'sourcePosts', {
        and: [{ source: { equals: 'x' } }, { externalPostID: { equals: externalPostId } }],
      }, req)
      if (!source) return []
      const prompts = await client.find({
        collection: 'promptItems',
        depth: 0,
        limit: 0,
        pagination: false,
        overrideAccess: true,
        req,
        where: { and: [{ workflowState: { equals: 'published' } }, { sources: { contains: source.id } }] },
      })
      return prompts.docs.map((prompt) => String(prompt.id))
    },
    async holdPublicItem({ externalPostId, promptItemId, reason }) {
      // Updating the source first activates the existing audited evidence hook.
      const source = await findOne(client, 'sourcePosts', {
        and: [{ source: { equals: 'x' } }, { externalPostID: { equals: externalPostId } }],
      }, req)
      if (!source) return
      await client.update({
        collection: 'sourcePosts',
        context: { ...INGESTION_CONTEXT, workflowReason: `X source ${reason}.` },
        data: { availability: 'withdrawn', rightsState: 'withdrawn' },
        id: source.id,
        overrideAccess: true,
        req,
      })
      // The source hook holds all linked published items atomically in the request
      // transaction. This direct update makes the operation idempotent if the
      // hook has already transitioned a previously-public item.
      const prompt = await client.findByID({ collection: 'promptItems', depth: 0, id: promptItemId, overrideAccess: true, req })
      if (prompt.workflowState === 'published') {
        await client.update({
          collection: 'promptItems',
          context: { workflowReason: `X source ${reason}.` },
          data: { workflowReason: `X source ${reason}.`, workflowState: 'rights_hold' },
          id: promptItemId,
          overrideAccess: true,
          req,
        })
      }
    },
    async requestTargetedRemovalRelease({ externalPostId, promptItemIds, reason }) {
      const key = `x-removal:${externalPostId}:${reason}`
      const existing = await findOne(client, 'xRemovalEvents', { idempotencyKey: { equals: key } }, req)
      if (existing) return
      await client.create({
        collection: 'xRemovalEvents',
        data: {
          affectedPromptItemIDs: [...promptItemIds],
          externalPostID: externalPostId,
          handledAt: new Date().toISOString(),
          idempotencyKey: key,
          reason,
          releaseRequestedAt: new Date().toISOString(),
        },
        overrideAccess: true,
        req,
      })
    },
  }
}

async function persistPayloadPageAndSources(
  client: PayloadXOperationalClient,
  req: PayloadRequest,
  lease: PayloadLease,
  idempotencyKey: string,
  page: XDiscoveryPageLedger,
  sources: readonly XSourcePostUpsert[],
  now: () => Date,
): Promise<XDiscoveryRun> {
  const began = await initTransaction(req)
  try {
    await renewAndFencePayloadLease(client, req, lease, now)
    const run = await requireOne(client, 'xDiscoveryRuns', { idempotencyKey: { equals: idempotencyKey } }, req)
    const existingPage = await findOne(client, 'xDiscoveryPages', { and: [{ run: { equals: run.id } }, { ordinal: { equals: page.ordinal } }] }, req)
    if (!existingPage) {
      await client.create({
        collection: 'xDiscoveryPages',
        data: pageData(run.id, page),
        overrideAccess: true,
        req,
      })
      for (const source of sources) await upsertSourcePost(client, req, source, page, now())
    }
    const nextCount = numeric(run.candidateCount) + (existingPage ? 0 : sources.length)
    const firstPageWatermark = numeric(run.nextPageOrdinal) === 0 ? page.newestId : stringOrNull(run.completedWatermark)
    const updated = await client.update({
      collection: 'xDiscoveryRuns',
      data: {
        candidateCount: nextCount,
        completedWatermark: firstPageWatermark,
        nextCursor: page.nextCursor,
        nextPageOrdinal: page.ordinal + 1,
      },
      id: run.id,
      overrideAccess: true,
      req,
    })
    if (began) await commitTransaction(req)
    return toRun(updated)
  } catch (error) {
    if (began) await killTransaction(req)
    throw error
  }
}

async function upsertSourcePost(
  client: PayloadXOperationalClient,
  req: PayloadRequest,
  source: XSourcePostUpsert,
  page: XDiscoveryPageLedger,
  receivedAt: Date,
): Promise<void> {
  const existing = await findOne(client, 'sourcePosts', {
    and: [{ source: { equals: 'x' } }, { externalPostID: { equals: source.externalPostId } }],
  }, req)
  const snapshot = {
    capturedAt: page.receivedAt,
    metrics: source.metrics,
    responseHash: sourceEvidenceHash(source),
  }
  if (!existing) {
    const repliedTo = source.referencedPosts.find((reference) => reference.relationType === 'replied_to')
    const quoted = source.referencedPosts.find((reference) => reference.relationType === 'quoted')
    const reposted = source.referencedPosts.find((reference) => reference.relationType === 'retweeted')
    await client.create({
      collection: 'sourcePosts',
      context: INGESTION_CONTEXT,
      data: {
        availability: 'available',
        canonicalPermalink: source.permalink,
        conversationID: source.conversationId,
        externalPostID: source.externalPostId,
        lastRevalidatedAt: receivedAt.toISOString(),
        metricSnapshots: [snapshot],
        orderedMediaReferences: source.media,
        authorAvatarEvidenceURL: source.author?.profileImageUrl,
        authorDisplayName: source.author?.displayName,
        authorExternalID: source.authorId,
        authorHandle: source.author?.handle,
        authorProfileURL: source.author?.handle ? `https://x.com/${encodeURIComponent(source.author.handle)}` : undefined,
        authorVerified: source.author?.verified,
        originalLanguage: source.language ?? 'und',
        parserVersion: 'x-api-v2.1',
        postedAt: source.createdAt ?? receivedAt.toISOString(),
        promptCompleteness: source.sourceText?.trim() ? 'unknown' : 'missing',
        publicAttribution: {},
        rawSourceText: source.sourceText ?? '',
        quotePostID: quoted?.externalPostId,
        referencedPostEvidence: source.referencedPosts,
        relationType: repliedTo ? 'reply' : quoted ? 'quote' : reposted ? 'repost' : 'root',
        replyToPostID: repliedTo?.externalPostId,
        responseHash: snapshot.responseHash,
        retrievedAt: receivedAt.toISOString(),
        rightsState: 'link_only',
        source: 'x',
        sourceSchemaVersion: 'x-api-v2.1',
      },
      overrideAccess: true,
      req,
    })
    return
  }
  const priorSnapshots = Array.isArray(existing.metricSnapshots) ? existing.metricSnapshots : []
  const metrics = priorSnapshots.some((value) => isSameResponseSnapshot(value, snapshot))
    ? priorSnapshots
    : [...priorSnapshots, snapshot]
  await client.update({
    collection: 'sourcePosts',
    context: INGESTION_CONTEXT,
    data: { lastRevalidatedAt: receivedAt.toISOString(), metricSnapshots: metrics },
    id: existing.id,
    overrideAccess: true,
    req,
  })
}

interface PayloadLease {
  id: string | number
  key: string
  token: string
}

async function acquirePayloadLease(
  client: PayloadXOperationalClient,
  req: PayloadRequest,
  lockKey: string,
  now: () => Date,
): Promise<PayloadLease | null> {
  const token = randomUUID()
  const expiresAt = new Date(now().getTime() + LOCK_LEASE_MS).toISOString()
  const began = await initTransaction(req)
  try {
    const existing = await findOne(client, 'xOperationalLocks', { lockKey: { equals: lockKey } }, req)
    if (existing && Date.parse(String(existing.expiresAt)) > now().getTime()) {
      if (began) await commitTransaction(req)
      return null
    }
    const stored = existing
      ? await takeoverExpiredPayloadLease(client, req, existing, lockKey, token, expiresAt, now())
      : await client.create({ collection: 'xOperationalLocks', data: { expiresAt, lockKey, token }, overrideAccess: true, req })
    if (!stored) {
      if (began) await commitTransaction(req)
      return null
    }
    if (began) await commitTransaction(req)
    return { id: stored.id, key: lockKey, token }
  } catch (error) {
    if (began) await killTransaction(req)
    // A unique-key race is an ordinary failed acquisition.
    const current = await findOne(client, 'xOperationalLocks', { lockKey: { equals: lockKey } }, req)
    if (current) return null
    throw error
  }
}

async function releasePayloadLease(
  client: PayloadXOperationalClient,
  req: PayloadRequest,
  lease: PayloadLease,
  now: () => Date,
): Promise<void> {
  const began = await initTransaction(req)
  try {
    await expireOwnedPayloadLease(client, req, lease, now())
    if (began) await commitTransaction(req)
  } catch (error) {
    if (began) await killTransaction(req)
    throw error
  }
}

async function withLeaseTransaction<T>(
  client: PayloadXOperationalClient,
  req: PayloadRequest,
  lease: PayloadLease,
  now: () => Date,
  operation: () => Promise<T>,
): Promise<T> {
  const began = await initTransaction(req)
  try {
    await renewAndFencePayloadLease(client, req, lease, now)
    const result = await operation()
    if (began) await commitTransaction(req)
    return result
  } catch (error) {
    if (began) await killTransaction(req)
    throw error
  }
}

async function renewAndFencePayloadLease(
  client: PayloadXOperationalClient,
  req: PayloadRequest,
  lease: PayloadLease,
  now: () => Date,
): Promise<void> {
  const database = await payloadTransactionDatabase(req)
  if (database) {
    const currentTime = now()
    const result = await database.execute(sql`
      UPDATE "x_operational_locks"
      SET "expires_at" = ${new Date(currentTime.getTime() + LOCK_LEASE_MS)}, "updated_at" = now()
      WHERE "id" = ${numericID(lease.id)}
        AND "lock_key" = ${lease.key}
        AND "token" = ${lease.token}
        AND "expires_at" > ${currentTime}
      RETURNING "id";
    `)
    if (affectedRows(result) !== 1) throw new XLeaseLostError(lease.key)
    return
  }
  const current = await findOne(client, 'xOperationalLocks', { lockKey: { equals: lease.key } }, req)
  if (!current || current.token !== lease.token || Date.parse(String(current.expiresAt)) <= now().getTime()) {
    throw new XLeaseLostError(lease.key)
  }
  // The update takes a PostgreSQL row lock in the surrounding transaction.
  // A stale contender cannot replace the token until this page/run commit ends.
  await client.update({
    collection: 'xOperationalLocks',
    data: { expiresAt: new Date(now().getTime() + LOCK_LEASE_MS).toISOString() },
    id: current.id,
    overrideAccess: true,
    req,
  })
}

async function takeoverExpiredPayloadLease(
  client: PayloadXOperationalClient,
  req: PayloadRequest,
  existing: PayloadDocument,
  lockKey: string,
  nextToken: string,
  expiresAt: string,
  currentTime: Date,
): Promise<PayloadDocument | null> {
  const database = await payloadTransactionDatabase(req)
  if (database) {
    const result = await database.execute(sql`
      UPDATE "x_operational_locks"
      SET "token" = ${nextToken}, "expires_at" = ${new Date(expiresAt)}, "updated_at" = now()
      WHERE "id" = ${numericID(existing.id)}
        AND "lock_key" = ${lockKey}
        AND "token" = ${string(existing.token)}
        AND "expires_at" <= ${currentTime}
      RETURNING "id";
    `)
    return affectedRows(result) === 1 ? { ...existing, expiresAt, token: nextToken } : null
  }
  return client.update({
    collection: 'xOperationalLocks',
    data: { expiresAt, token: nextToken },
    id: existing.id,
    overrideAccess: true,
    req,
  })
}

async function expireOwnedPayloadLease(
  client: PayloadXOperationalClient,
  req: PayloadRequest,
  lease: PayloadLease,
  currentTime: Date,
): Promise<void> {
  const database = await payloadTransactionDatabase(req)
  if (database) {
    await database.execute(sql`
      UPDATE "x_operational_locks"
      SET "expires_at" = ${currentTime}, "updated_at" = now()
      WHERE "id" = ${numericID(lease.id)} AND "lock_key" = ${lease.key} AND "token" = ${lease.token};
    `)
    return
  }
  const current = await findOne(client, 'xOperationalLocks', { lockKey: { equals: lease.key } }, req)
  if (current?.token !== lease.token) return
  await client.update({
    collection: 'xOperationalLocks',
    data: { expiresAt: currentTime.toISOString() },
    id: current.id,
    overrideAccess: true,
    req,
  })
}

interface DatabaseExecutor {
  execute(query: unknown): Promise<unknown>
}

async function payloadTransactionDatabase(req: PayloadRequest): Promise<DatabaseExecutor | null> {
  const adapter = req.payload?.db as unknown as {
    drizzle?: DatabaseExecutor
    sessions?: Record<string, { db?: DatabaseExecutor }>
  } | undefined
  if (!adapter?.drizzle) return null
  const transactionID = await req.transactionID
  if (transactionID !== undefined && transactionID !== null) {
    return adapter.sessions?.[String(transactionID)]?.db ?? adapter.drizzle
  }
  return adapter.drizzle
}

function affectedRows(result: unknown): number {
  if (Array.isArray(result)) return result.length
  if (result && typeof result === 'object' && Array.isArray((result as { rows?: unknown[] }).rows)) {
    return (result as { rows: unknown[] }).rows.length
  }
  return 0
}

function numericID(value: string | number): number {
  const parsed = typeof value === 'number' ? value : Number(value)
  if (!Number.isSafeInteger(parsed)) throw new Error('X operational lock ID must be a safe PostgreSQL integer')
  return parsed
}

function requireActiveLease(lease: PayloadLease | null): PayloadLease {
  if (!lease) throw new XLeaseLostError('unowned')
  return lease
}

export class XLeaseLostError extends Error {
  constructor(readonly lockKey: string) {
    super(`X ingestion lease lost for ${lockKey}`)
    this.name = 'XLeaseLostError'
  }
}

function runData(run: Omit<XDiscoveryRun, 'id'>): Record<string, unknown> {
  return {
    apiQuerySnapshot: run.apiQuerySnapshot,
    candidateCount: run.candidateCount,
    completedWatermark: run.completedWatermark,
    endpoint: run.endpoint,
    idempotencyKey: run.idempotencyKey,
    nextCursor: run.nextCursor,
    nextPageOrdinal: run.nextPageOrdinal,
    outcome: run.outcome,
    queryID: run.queryId,
    queryVersion: run.queryVersion,
    querySnapshotHash: run.querySnapshotHash,
    requestHash: run.requestHash,
    retryAt: run.retryAt,
    windowEnd: run.window.end,
    windowStart: run.window.start,
  }
}

function pageData(runID: string | number, page: XDiscoveryPageLedger): Record<string, unknown> {
  return {
    cursor: page.cursor,
    newestID: page.newestId,
    nextCursor: page.nextCursor,
    oldestID: page.oldestId,
    ordinal: page.ordinal,
    rateLimit: page.rateLimit,
    receivedAt: page.receivedAt,
    requestHash: page.requestHash,
    resultCount: page.resultCount,
    run: runID,
  }
}

function toRun(document: PayloadDocument): XDiscoveryRun {
  return {
    apiQuerySnapshot: string(document.apiQuerySnapshot),
    candidateCount: numeric(document.candidateCount),
    completedWatermark: stringOrNull(document.completedWatermark),
    endpoint: select(document.endpoint, ['recent', 'all'], 'recent'),
    id: String(document.id),
    idempotencyKey: string(document.idempotencyKey),
    nextCursor: stringOrNull(document.nextCursor),
    nextPageOrdinal: numeric(document.nextPageOrdinal),
    outcome: nullableOutcome(document.outcome),
    queryId: string(document.queryID),
    queryVersion: string(document.queryVersion),
    querySnapshotHash: string(document.querySnapshotHash),
    requestHash: string(document.requestHash),
    retryAt: stringOrNull(document.retryAt),
    window: { end: string(document.windowEnd), start: string(document.windowStart) },
  }
}

function toQueryRegistryRow(document: PayloadDocument): XQueryRegistryRow {
  return {
    active: Boolean(document.active),
    apiQuery: string(document.apiQuery),
    capabilityTerms: stringArray(document.capabilityTerms),
    canonicalModelIds: stringArray(document.canonicalModelIDs),
    id: string(document.registryID),
    interactionThresholds: thresholds(document.interactionThresholds),
    languageFamily: string(document.languageFamily),
    landingTemplate: string(document.landingTemplate),
    mediaRequired: Boolean(document.mediaRequired),
    outcomeTerms: stringArray(document.outcomeTerms),
    owner: string(document.owner),
    product: string(document.product),
    promptTerms: stringArray(document.promptTerms),
    queryVersion: string(document.queryVersion),
    requiredCapability: select(document.requiredCapability, ['recent', 'all'], 'recent'),
    semrushCluster: string(document.semrushCluster),
    semrushIntent: string(document.semrushIntent),
    tier: select(document.tier, ['hot', 'daily', 'integrity'], 'hot'),
    unverifiedAliases: stringArray(document.unverifiedAliases),
    validFrom: string(document.validFrom),
    validUntil: stringOrNull(document.validUntil),
  }
}

function toSchedule(document: PayloadDocument): PayloadScheduleState {
  return { candidateBudget: numeric(document.candidateBudget) || 1000, id: String(document.id), job: select(document.job, ['discoverHot', 'dailyCuration', 'integritySweep'], 'discoverHot'), nextDueAt: string(document.nextDueAt) }
}

async function findOne(client: PayloadXOperationalClient, collection: string, where: Record<string, unknown>, req: PayloadRequest): Promise<PayloadDocument | null> {
  const result = await client.find({ collection, depth: 0, limit: 1, overrideAccess: true, pagination: false, req, where })
  return result.docs[0] ?? null
}

async function requireOne(client: PayloadXOperationalClient, collection: string, where: Record<string, unknown>, req: PayloadRequest): Promise<PayloadDocument> {
  const found = await findOne(client, collection, where, req)
  if (!found) throw new Error(`Missing private ${collection} record.`)
  return found
}

function sourceEvidenceHash(source: XSourcePostUpsert): string {
  return createHash('sha256').update(JSON.stringify({
    authorId: source.authorId,
    createdAt: source.createdAt,
    externalPostId: source.externalPostId,
    language: source.language,
    media: source.media,
    permalink: source.permalink,
    referencedPosts: source.referencedPosts,
    sourceText: source.sourceText,
  })).digest('hex')
}

function isSameResponseSnapshot(value: unknown, snapshot: { responseHash: string }): boolean {
  return Boolean(value && typeof value === 'object' && (value as Record<string, unknown>).responseHash === snapshot.responseHash)
}

function string(value: unknown): string { return typeof value === 'string' ? value : '' }
function stringOrNull(value: unknown): string | null { return typeof value === 'string' ? value : null }
function numeric(value: unknown): number { return typeof value === 'number' && Number.isFinite(value) ? value : 0 }
function stringArray(value: unknown): string[] { return Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === 'string') : [] }
function thresholds(value: unknown): { minLikes?: number; minReposts?: number } {
  const record = value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {}
  return {
    ...(typeof record.minLikes === 'number' ? { minLikes: record.minLikes } : {}),
    ...(typeof record.minReposts === 'number' ? { minReposts: record.minReposts } : {}),
  }
}
function select<T extends string>(value: unknown, values: readonly T[], fallback: T): T { return typeof value === 'string' && values.includes(value as T) ? value as T : fallback }
function nullableOutcome(value: unknown): XRunOutcome | null {
  const values: readonly XRunOutcome[] = ['completed', 'completed_budgeted', 'blocked_capability', 'blocked_auth', 'rate_limited', 'partial_retryable', 'failed_terminal']
  return typeof value === 'string' && values.includes(value as XRunOutcome) ? value as XRunOutcome : null
}
