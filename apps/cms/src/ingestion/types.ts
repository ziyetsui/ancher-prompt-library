/** Shared, server-only contracts for durable X API ingestion. */

export const X_SOURCE = 'x' as const

export type XSearchEndpoint = 'recent' | 'all'
export type XWindowTier = 'hot' | 'daily' | 'integrity'

export type XRunOutcome =
  | 'completed'
  | 'completed_budgeted'
  | 'blocked_capability'
  | 'blocked_auth'
  | 'rate_limited'
  | 'partial_retryable'
  | 'failed_terminal'

export interface UtcLogicalWindow {
  /** Inclusive, immutable UTC boundary. */
  start: string
  /** Exclusive, immutable UTC boundary. */
  end: string
}

export interface XRateLimitFacts {
  limit: number | null
  remaining: number | null
  resetAt: string | null
  retryAfterAt: string | null
}

export interface XQueryRegistryRow {
  id: string
  active: boolean
  apiQuery: string
  capabilityTerms: readonly string[]
  canonicalModelIds: readonly string[]
  interactionThresholds: {
    minLikes?: number
    minReposts?: number
  }
  languageFamily: string
  landingTemplate: string
  mediaRequired: boolean
  outcomeTerms: readonly string[]
  owner: string
  product: string
  promptTerms: readonly string[]
  queryVersion: string
  requiredCapability: XSearchEndpoint
  semrushCluster: string
  semrushIntent: string
  tier: XWindowTier
  unverifiedAliases: readonly string[]
  validFrom: string
  validUntil: string | null
}

export interface XApiCapabilities {
  checkedAt: string
  configurationFingerprint: string
  credentialPresent: boolean
  recentSearch: 'available' | 'unavailable' | 'unknown'
  fullArchive: 'available' | 'unavailable' | 'unknown'
  rateLimit: XRateLimitFacts | null
}

export interface XDiscoveryPageLedger {
  cursor: string | null
  newestId: string | null
  oldestId: string | null
  nextCursor: string | null
  ordinal: number
  requestHash: string
  resultCount: number
  rateLimit: XRateLimitFacts
  receivedAt: string
}

export interface XDiscoveryRun {
  id: string
  idempotencyKey: string
  queryId: string
  queryVersion: string
  endpoint: XSearchEndpoint
  window: UtcLogicalWindow
  requestHash: string
  /** Immutable compiled query used by this run; private operational evidence. */
  apiQuerySnapshot: string
  /** SHA-256 of the compiled query snapshot. */
  querySnapshotHash: string
  nextCursor: string | null
  nextPageOrdinal: number
  outcome: XRunOutcome | null
  candidateCount: number
  completedWatermark: string | null
  retryAt: string | null
}

export interface XPublicMetrics {
  bookmarkCount: number | null
  impressionCount: number | null
  likeCount: number | null
  quoteCount: number | null
  replyCount: number | null
  repostCount: number | null
}

export interface XMediaReference {
  altText: string | null
  durationMs: number | null
  height: number | null
  mediaKey: string
  /** Private API evidence; never a public derivative URL. */
  previewUrl: string | null
  publicMetrics: XPublicMetrics | null
  /** Private API evidence; publication requires a separate rights-reviewed derivative. */
  sourceUrl: string | null
  type: string | null
  width: number | null
}

export interface XAuthorEvidence {
  displayName: string | null
  externalAuthorId: string
  handle: string | null
  profileImageUrl: string | null
  verified: boolean | null
}

export interface XReferencedPostEvidence {
  externalPostId: string
  relationType: 'quoted' | 'replied_to' | 'retweeted' | 'unknown'
}

export interface XSourcePostUpsert {
  authorId: string | null
  author: XAuthorEvidence | null
  conversationId: string | null
  createdAt: string | null
  externalPostId: string
  language: string | null
  media: readonly XMediaReference[]
  metrics: XPublicMetrics | null
  permalink: string
  referencedPosts: readonly XReferencedPostEvidence[]
  source: typeof X_SOURCE
  sourceText: string | null
}

export interface XDiscoveryLock {
  readonly key: string
  readonly token: string
  release(): Promise<void>
}

/**
 * Persistence boundary. Production composition implements this against private
 * PostgreSQL/object storage; unit tests use an in-memory implementation.
 */
export interface XIngestionRepository {
  acquireLock(key: string): Promise<XDiscoveryLock | null>
  createRun(run: Omit<XDiscoveryRun, 'id'>): Promise<XDiscoveryRun>
  finishRun(
    idempotencyKey: string,
    patch: Pick<XDiscoveryRun, 'outcome' | 'retryAt' | 'completedWatermark'>,
  ): Promise<XDiscoveryRun>
  getRun(idempotencyKey: string): Promise<XDiscoveryRun | null>
  /**
   * Starts the next attempt for an elapsed retryable result while retaining its
   * immutable window, cursor/page ledger and idempotency key. Implementations
   * retain the prior attempt outcome in private operational history.
   */
  resumeRun(idempotencyKey: string): Promise<XDiscoveryRun>
  /** Atomic: the ledger and all source upserts commit together before another page is requested. */
  persistPageAndSources(
    idempotencyKey: string,
    page: XDiscoveryPageLedger,
    sources: readonly XSourcePostUpsert[],
  ): Promise<XDiscoveryRun>
}

export interface XSourceRevalidationResult {
  availablePosts: readonly XSourcePostUpsert[]
  checkedAt: string
  unavailablePostIds: readonly string[]
}

export interface XRemovalRepository {
  findPublicItemsByExternalPostId(externalPostId: string): Promise<readonly string[]>
  holdPublicItem(input: {
    externalPostId: string
    promptItemId: string
    reason: XRemovalReason
  }): Promise<void>
  requestTargetedRemovalRelease(input: {
    externalPostId: string
    promptItemIds: readonly string[]
    reason: XRemovalReason
  }): Promise<void>
}

export type XRemovalReason =
  | 'delete'
  | 'protected'
  | 'withheld'
  | 'drop'
  | 'revalidation_failed'

export interface XRemovalEvent {
  externalPostId: string
  reason: XRemovalReason
}
