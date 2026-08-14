import { createHash } from 'node:crypto'

import type { UtcLogicalWindow, XQueryRegistryRow, XSearchEndpoint } from './types'

const WEB_ONLY_OPERATORS = [/\bmin_faves\s*:/i, /\bmin_retweets\s*:/i]
const API_METRIC_OPERATORS = [/\bmin_likes\s*:\s*\d+\b/i, /\bmin_reposts\s*:\s*\d+\b/i]
const RFC3339_UTC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/

export interface XQueryThresholds {
  minLikes?: number
  minReposts?: number
}

export interface CompiledXQuery {
  query: string
  requestHash: string
}

export class XQueryValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'XQueryValidationError'
  }
}

/** Validates API-v2 syntax at registry load time, before a source request occurs. */
export function validateXApiQuery(query: string): void {
  const trimmed = query.trim()
  if (!trimmed) throw new XQueryValidationError('apiQuery must not be empty')
  if (WEB_ONLY_OPERATORS.some((operator) => operator.test(trimmed))) {
    throw new XQueryValidationError('web-only min_faves:/min_retweets: operators are forbidden; use API metrics')
  }
}

/**
 * Builds the API query deterministically. Thresholds are expressed with v2
 * operators; existing API metric operators are rejected to avoid ambiguity.
 */
export function compileXApiQuery(apiQuery: string, thresholds: XQueryThresholds = {}): string {
  validateXApiQuery(apiQuery)
  if (API_METRIC_OPERATORS.some((operator) => operator.test(apiQuery)) &&
    (thresholds.minLikes !== undefined || thresholds.minReposts !== undefined)) {
    throw new XQueryValidationError('metric thresholds must be declared in exactly one place')
  }
  const parts = [apiQuery.trim()]
  if (thresholds.minLikes !== undefined) {
    assertNonNegativeInteger(thresholds.minLikes, 'minLikes')
    parts.push(`min_likes:${thresholds.minLikes}`)
  }
  if (thresholds.minReposts !== undefined) {
    assertNonNegativeInteger(thresholds.minReposts, 'minReposts')
    parts.push(`min_reposts:${thresholds.minReposts}`)
  }
  return parts.join(' ')
}

export function assertRegistryRow(row: XQueryRegistryRow): void {
  if (!row.id.trim() || !row.queryVersion.trim() || !row.owner.trim() || !row.product.trim()) {
    throw new XQueryValidationError('registry id, queryVersion, owner and product are required')
  }
  if (!row.active) throw new XQueryValidationError('inactive registry rows cannot be run')
  compileXApiQuery(row.apiQuery, row.interactionThresholds)
  assertUtcTimestamp(row.validFrom, 'validFrom')
  if (row.validUntil) {
    assertUtcTimestamp(row.validUntil, 'validUntil')
    if (Date.parse(row.validUntil) <= Date.parse(row.validFrom)) {
      throw new XQueryValidationError('validUntil must be after validFrom')
    }
  }
}

/** RFC3339 UTC boundaries avoid local-time/DST drift in durable scheduler records. */
export function assertUtcLogicalWindow(window: UtcLogicalWindow): void {
  if (!RFC3339_UTC.test(window.start) || !RFC3339_UTC.test(window.end)) {
    throw new XQueryValidationError('logical window must use RFC3339 UTC timestamps')
  }
  const start = Date.parse(window.start)
  const end = Date.parse(window.end)
  if (!Number.isFinite(start) || !Number.isFinite(end) || start >= end) {
    throw new XQueryValidationError('logical window start must be before end')
  }
}

/** Recent Search never requests a window older than seven days at call time. */
export function assertEndpointWindow(
  endpoint: XSearchEndpoint,
  window: UtcLogicalWindow,
  now: Date,
): void {
  assertUtcLogicalWindow(window)
  if (endpoint !== 'recent') return
  const sevenDaysAgo = now.getTime() - 7 * 24 * 60 * 60 * 1000
  if (Date.parse(window.start) < sevenDaysAgo) {
    throw new XQueryValidationError('recent search cannot request a window older than seven days')
  }
  if (Date.parse(window.end) > now.getTime()) {
    throw new XQueryValidationError('recent search cannot request a future window')
  }
}

/** A redacted deterministic request fingerprint; it deliberately contains no authorization value. */
export function redactedRequestHash(input: {
  cursor?: string | null
  endpoint: XSearchEndpoint
  query: string
  window: UtcLogicalWindow
}): string {
  const canonical = JSON.stringify({
    cursor: input.cursor ?? null,
    endpoint: input.endpoint,
    query: input.query,
    window: input.window,
  })
  return createHash('sha256').update(canonical).digest('hex')
}

export function compileRequest(input: {
  endpoint: XSearchEndpoint
  query: string
  cursor?: string | null
  window: UtcLogicalWindow
}): CompiledXQuery {
  validateXApiQuery(input.query)
  assertUtcLogicalWindow(input.window)
  return { query: input.query, requestHash: redactedRequestHash(input) }
}

function assertNonNegativeInteger(value: number, name: string): void {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new XQueryValidationError(`${name} must be a non-negative integer`)
  }
}

function assertUtcTimestamp(value: string, name: string): void {
  if (!RFC3339_UTC.test(value) || !Number.isFinite(Date.parse(value))) {
    throw new XQueryValidationError(`${name} must use RFC3339 UTC timestamp`)
  }
}
