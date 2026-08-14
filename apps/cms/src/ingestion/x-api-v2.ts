import { compileRequest, assertEndpointWindow } from './query'
import type {
  UtcLogicalWindow,
  XApiCapabilities,
  XAuthorEvidence,
  XMediaReference,
  XPublicMetrics,
  XRateLimitFacts,
  XSearchEndpoint,
  XSourcePostUpsert,
  XSourceRevalidationResult,
} from './types'
import type { XApiServerConfig } from './config'

const API_ORIGIN = 'https://api.x.com'
/** Hard upper bound is far below the 20-minute PostgreSQL lease. */
export const X_API_REQUEST_TIMEOUT_MS = 30_000

export const X_TWEET_FIELDS = [
  'attachments',
  'author_id',
  'conversation_id',
  'created_at',
  'edit_controls',
  'entities',
  'lang',
  'possibly_sensitive',
  'public_metrics',
  'referenced_tweets',
] as const

export const X_EXPANSIONS = [
  'author_id',
  'attachments.media_keys',
  'referenced_tweets.id',
  'referenced_tweets.id.author_id',
  'referenced_tweets.id.attachments.media_keys',
] as const

export const X_USER_FIELDS = ['username', 'name', 'profile_image_url', 'verified', 'public_metrics'] as const

export const X_MEDIA_FIELDS = [
  'alt_text',
  'duration_ms',
  'height',
  'media_key',
  'preview_image_url',
  'public_metrics',
  'type',
  'url',
  'width',
] as const

export type FetchLike = (input: string | URL, init?: RequestInit) => Promise<Response>

export interface XApiPageRequest {
  cursor?: string | null
  endpoint: XSearchEndpoint
  maxResults?: number
  query: string
  window: UtcLogicalWindow
}

export interface XApiPageSuccess {
  kind: 'success'
  nextCursor: string | null
  newestId: string | null
  oldestId: string | null
  posts: readonly XSourcePostUpsert[]
  rateLimit: XRateLimitFacts
  requestHash: string
  resultCount: number
}

export interface XApiPageRateLimited {
  kind: 'rate_limited'
  rateLimit: XRateLimitFacts
  retryAt: string
  requestHash: string
}

export interface XApiPageFailure {
  kind: 'auth_failure' | 'capability_failure' | 'retryable_failure' | 'terminal_failure'
  httpStatus: number
  rateLimit: XRateLimitFacts
  requestHash: string
}

export type XApiPageResult = XApiPageSuccess | XApiPageRateLimited | XApiPageFailure

interface XApiTweet {
  attachments?: { media_keys?: string[] }
  author_id?: string
  conversation_id?: string
  created_at?: string
  id: string
  lang?: string
  public_metrics?: Record<string, unknown>
  referenced_tweets?: Array<{ id: string; type?: string }>
  text?: string
}

interface XApiUser {
  id: string
  name?: string
  profile_image_url?: string
  username?: string
  verified?: boolean
}

interface XApiMedia {
  alt_text?: string
  duration_ms?: number
  height?: number
  media_key: string
  preview_image_url?: string
  public_metrics?: Record<string, unknown>
  type?: string
  url?: string
  width?: number
}

interface XApiSearchResponse {
  data?: XApiTweet[]
  errors?: Array<{ resource_id?: string; value?: string }>
  includes?: { media?: XApiMedia[]; users?: XApiUser[] }
  meta?: { newest_id?: string; next_token?: string; oldest_id?: string; result_count?: number }
}

/** X API-v2-only implementation. There is intentionally no browser or HTML fallback. */
export class XApiV2Adapter {
  constructor(
    private readonly config: XApiServerConfig,
    private readonly fetchImpl: FetchLike = fetch,
    private readonly now: () => Date = () => new Date(),
    private readonly requestTimeoutMs = X_API_REQUEST_TIMEOUT_MS,
  ) {}

  /**
   * Validates authentication and endpoint entitlement without emitting a source
   * record. Archive capability is inferred only from an explicit archive probe.
   */
  async probeCapabilities(probeArchive = false): Promise<XApiCapabilities> {
    const recent = await this.probeEndpoint('recent')
    const archive = probeArchive ? await this.probeEndpoint('all') : null
    return {
      checkedAt: this.now().toISOString(),
      configurationFingerprint: this.config.configurationFingerprint,
      credentialPresent: true,
      fullArchive: archive?.available ?? 'unknown',
      rateLimit: archive?.rateLimit ?? recent.rateLimit,
      recentSearch: recent.available,
    }
  }

  async searchPage(request: XApiPageRequest): Promise<XApiPageResult> {
    assertEndpointWindow(request.endpoint, request.window, this.now())
    const maxResults = request.maxResults ?? (request.endpoint === 'recent' ? 100 : 500)
    assertMaxResults(request.endpoint, maxResults)
    const compiled = compileRequest(request)
    const url = this.buildSearchUrl({ ...request, maxResults })
    let response: Response
    try {
      response = await this.fetchWithTimeout(url, {
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${this.config.bearerToken}`,
        },
        method: 'GET',
      })
    } catch {
      return {
        httpStatus: 0,
        kind: 'retryable_failure',
        rateLimit: emptyRateLimit(),
        requestHash: compiled.requestHash,
      }
    }

    const rateLimit = readRateLimit(response.headers, this.now())
    if (response.status === 429) {
      return {
        kind: 'rate_limited',
        rateLimit,
        requestHash: compiled.requestHash,
        retryAt: boundedRetryAt(rateLimit, this.now()).toISOString(),
      }
    }
    if (!response.ok) {
      return {
        httpStatus: response.status,
        kind: response.status === 401 || response.status === 403
          ? 'auth_failure'
          : response.status === 400 || response.status === 404 || response.status === 422
            ? 'capability_failure'
            : response.status >= 500
              ? 'retryable_failure'
              : 'terminal_failure',
        rateLimit,
        requestHash: compiled.requestHash,
      }
    }

    let body: XApiSearchResponse
    try {
      body = await response.json() as XApiSearchResponse
    } catch {
      return { httpStatus: response.status, kind: 'terminal_failure', rateLimit, requestHash: compiled.requestHash }
    }
    const posts = normalizePosts(body)
    return {
      kind: 'success',
      newestId: body.meta?.newest_id ?? null,
      nextCursor: body.meta?.next_token ?? null,
      oldestId: body.meta?.oldest_id ?? null,
      posts,
      rateLimit,
      requestHash: compiled.requestHash,
      resultCount: body.meta?.result_count ?? posts.length,
    }
  }

  /**
   * Revalidates known IDs through the official Posts Lookup endpoint. Only a
   * successful response can classify an omitted ID as unavailable; auth,
   * timeout and server failures throw and never enqueue removals.
   */
  async lookupPosts(externalPostIds: readonly string[]): Promise<XSourceRevalidationResult> {
    const ids = [...new Set(externalPostIds.map((value) => value.trim()).filter(Boolean))]
    if (ids.length === 0 || ids.length > 100) throw new Error('posts lookup requires 1 to 100 unique IDs')
    const url = new URL('/2/tweets', API_ORIGIN)
    url.searchParams.set('ids', ids.join(','))
    url.searchParams.set('tweet.fields', X_TWEET_FIELDS.join(','))
    url.searchParams.set('expansions', X_EXPANSIONS.join(','))
    url.searchParams.set('user.fields', X_USER_FIELDS.join(','))
    url.searchParams.set('media.fields', X_MEDIA_FIELDS.join(','))
    let response: Response
    try {
      response = await this.fetchWithTimeout(url, {
        headers: { Accept: 'application/json', Authorization: `Bearer ${this.config.bearerToken}` },
        method: 'GET',
      })
    } catch (error) {
      throw new XApiRevalidationError('lookup_transport_failure', error)
    }
    if (!response.ok) throw new XApiRevalidationError(`lookup_http_${response.status}`)
    let body: XApiSearchResponse
    try {
      body = await response.json() as XApiSearchResponse
    } catch (error) {
      throw new XApiRevalidationError('lookup_invalid_json', error)
    }
    const availablePosts = normalizePosts(body)
    const available = new Set(availablePosts.map((post) => post.externalPostId))
    return {
      availablePosts,
      checkedAt: this.now().toISOString(),
      unavailablePostIds: ids.filter((id) => !available.has(id)),
    }
  }

  private async probeEndpoint(endpoint: XSearchEndpoint): Promise<{ available: 'available' | 'unavailable'; rateLimit: XRateLimitFacts }> {
    const now = this.now()
    const end = new Date(now.getTime() - 60_000)
    const start = new Date(end.getTime() - 60_000)
    const url = this.buildSearchUrl({
      endpoint,
      maxResults: 10,
      query: 'prompt',
      window: { end: end.toISOString(), start: start.toISOString() },
    })
    try {
      const response = await this.fetchWithTimeout(url, {
        headers: { Accept: 'application/json', Authorization: `Bearer ${this.config.bearerToken}` },
        method: 'GET',
      })
      return { available: response.ok ? 'available' : 'unavailable', rateLimit: readRateLimit(response.headers, now) }
    } catch {
      return { available: 'unavailable', rateLimit: emptyRateLimit() }
    }
  }

  private async fetchWithTimeout(url: URL, init: RequestInit): Promise<Response> {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(new Error('X API request timed out')), this.requestTimeoutMs)
    try {
      return await this.fetchImpl(url, { ...init, signal: controller.signal })
    } finally {
      clearTimeout(timer)
    }
  }

  private buildSearchUrl(request: XApiPageRequest & { maxResults: number }): URL {
    const url = new URL(`/2/tweets/search/${request.endpoint}`, API_ORIGIN)
    url.searchParams.set('query', request.query)
    url.searchParams.set('start_time', request.window.start)
    url.searchParams.set('end_time', request.window.end)
    url.searchParams.set('max_results', String(request.maxResults))
    url.searchParams.set('tweet.fields', X_TWEET_FIELDS.join(','))
    url.searchParams.set('expansions', X_EXPANSIONS.join(','))
    url.searchParams.set('user.fields', X_USER_FIELDS.join(','))
    url.searchParams.set('media.fields', X_MEDIA_FIELDS.join(','))
    if (request.cursor) url.searchParams.set('next_token', request.cursor)
    return url
  }
}

export class XApiRevalidationError extends Error {
  constructor(readonly code: string, options?: unknown) {
    super(code, options instanceof Error ? { cause: options } : undefined)
    this.name = 'XApiRevalidationError'
  }
}

function normalizePosts(body: XApiSearchResponse): XSourcePostUpsert[] {
  const mediaByKey = new Map((body.includes?.media ?? []).map((media) => [media.media_key, media]))
  const authorsByID = new Map((body.includes?.users ?? []).map((user) => [user.id, normalizeAuthor(user)]))
  return (body.data ?? []).map((tweet) => normalizeTweet(tweet, mediaByKey, authorsByID))
}

function normalizeAuthor(user: XApiUser): XAuthorEvidence {
  return {
    displayName: user.name ?? null,
    externalAuthorId: user.id,
    handle: user.username ?? null,
    profileImageUrl: user.profile_image_url ?? null,
    verified: typeof user.verified === 'boolean' ? user.verified : null,
  }
}

function normalizeTweet(
  tweet: XApiTweet,
  mediaByKey: ReadonlyMap<string, XApiMedia>,
  authorsByID: ReadonlyMap<string, XAuthorEvidence>,
): XSourcePostUpsert {
  const media = (tweet.attachments?.media_keys ?? []).map((mediaKey) => normalizeMedia(mediaByKey.get(mediaKey), mediaKey))
  return {
    authorId: tweet.author_id ?? null,
    author: tweet.author_id ? authorsByID.get(tweet.author_id) ?? null : null,
    conversationId: tweet.conversation_id ?? null,
    createdAt: tweet.created_at ?? null,
    externalPostId: tweet.id,
    language: tweet.lang ?? null,
    media,
    metrics: normalizeMetrics(tweet.public_metrics),
    permalink: `https://x.com/i/web/status/${encodeURIComponent(tweet.id)}`,
    referencedPosts: (tweet.referenced_tweets ?? []).map((reference) => ({
      externalPostId: reference.id,
      relationType: reference.type === 'quoted' || reference.type === 'replied_to' || reference.type === 'retweeted'
        ? reference.type
        : 'unknown',
    })),
    source: 'x',
    sourceText: tweet.text ?? null,
  }
}

function normalizeMedia(media: XApiMedia | undefined, mediaKey: string): XMediaReference {
  // URLs remain private SourcePost evidence. They are never public derivative
  // fields and confer no redistribution permission.
  return {
    altText: media?.alt_text ?? null,
    durationMs: numericOrNull(media?.duration_ms),
    height: numericOrNull(media?.height),
    mediaKey,
    previewUrl: media?.preview_image_url ?? null,
    publicMetrics: media?.public_metrics ? normalizeMetrics(media.public_metrics) : null,
    sourceUrl: media?.url ?? null,
    type: media?.type ?? null,
    width: numericOrNull(media?.width),
  }
}

function normalizeMetrics(metrics: Record<string, unknown> | undefined): XPublicMetrics | null {
  if (!metrics) return null
  return {
    bookmarkCount: numericOrNull(metrics.bookmark_count),
    impressionCount: numericOrNull(metrics.impression_count ?? metrics.view_count),
    likeCount: numericOrNull(metrics.like_count),
    quoteCount: numericOrNull(metrics.quote_count),
    replyCount: numericOrNull(metrics.reply_count),
    repostCount: numericOrNull(metrics.retweet_count),
  }
}

function numericOrNull(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function assertMaxResults(endpoint: XSearchEndpoint, maxResults: number): void {
  const maximum = endpoint === 'recent' ? 100 : 500
  if (!Number.isInteger(maxResults) || maxResults < 10 || maxResults > maximum) {
    throw new Error(`${endpoint} max_results must be an integer between 10 and ${maximum}`)
  }
}

function readRateLimit(headers: Headers, now: Date): XRateLimitFacts {
  const retryAfter = headers.get('retry-after')
  const reset = headers.get('x-rate-limit-reset')
  const retryAfterAt = retryAfter ? parseRetryAfter(retryAfter, now) : null
  const resetMilliseconds = reset && /^\d+$/.test(reset) ? Number(reset) * 1000 : Number.NaN
  return {
    limit: parseIntegerHeader(headers.get('x-rate-limit-limit')),
    remaining: parseIntegerHeader(headers.get('x-rate-limit-remaining')),
    resetAt: Number.isFinite(resetMilliseconds) ? new Date(resetMilliseconds).toISOString() : null,
    retryAfterAt,
  }
}

function parseIntegerHeader(value: string | null): number | null {
  return value && /^\d+$/.test(value) ? Number(value) : null
}

function parseRetryAfter(value: string, now: Date): string | null {
  if (/^\d+$/.test(value)) return new Date(now.getTime() + Number(value) * 1000).toISOString()
  const date = Date.parse(value)
  return Number.isFinite(date) ? new Date(date).toISOString() : null
}

function emptyRateLimit(): XRateLimitFacts {
  return { limit: null, remaining: null, resetAt: null, retryAfterAt: null }
}

/**
 * Never retries before either server hint. The deterministic 1–5 second offset
 * prevents a synchronized worker herd without adding nondeterminism to tests.
 */
function boundedRetryAt(rateLimit: XRateLimitFacts, now: Date): Date {
  const serverTimes = [rateLimit.retryAfterAt, rateLimit.resetAt]
    .filter((value): value is string => value !== null)
    .map((value) => Date.parse(value))
    .filter(Number.isFinite)
  const base = Math.max(now.getTime() + 60_000, ...serverTimes)
  const jitterMilliseconds = 1_000 + (now.getTime() % 4_001)
  return new Date(base + jitterMilliseconds)
}
