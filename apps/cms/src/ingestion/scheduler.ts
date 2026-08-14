import type { UtcLogicalWindow, XRunOutcome } from './types'

export type DurableJobName = 'discoverHot' | 'dailyCuration' | 'integritySweep'

export interface DurableScheduleState {
  job: DurableJobName
  /** Next immutable UTC logical window start, not merely the last cron wake-up. */
  nextDueAt: string
}

export interface DueLogicalWindow {
  job: DurableJobName
  window: UtcLogicalWindow
}

const DURATION_MS: Readonly<Record<DurableJobName, number>> = {
  dailyCuration: 24 * 60 * 60 * 1000,
  discoverHot: 6 * 60 * 60 * 1000,
  integritySweep: 72 * 60 * 60 * 1000,
}

/**
 * The cron invocation is only a wake-up. Repeated calls return the same due
 * period until it is terminally completed, creating deterministic catch-up.
 */
export function dueLogicalWindow(state: DurableScheduleState, now: Date): DueLogicalWindow | null {
  const start = parseUtc(state.nextDueAt)
  if (start.getTime() > now.getTime()) return null
  const end = new Date(start.getTime() + DURATION_MS[state.job])
  return { job: state.job, window: { end: end.toISOString(), start: start.toISOString() } }
}

/** Only completed variants advance a polling schedule; blocked/retryable runs retain the exact period. */
export function advanceAfterRun(state: DurableScheduleState, outcome: XRunOutcome): DurableScheduleState {
  if (outcome !== 'completed' && outcome !== 'completed_budgeted') return state
  const next = new Date(parseUtc(state.nextDueAt).getTime() + DURATION_MS[state.job])
  return { ...state, nextDueAt: next.toISOString() }
}

/** Initialize an aligned UTC cadence; integrity stays a true 72-hour duration across months. */
export function initialScheduleState(job: DurableJobName, now: Date): DurableScheduleState {
  const duration = DURATION_MS[job]
  const start = new Date(Math.floor(now.getTime() / duration) * duration)
  return { job, nextDueAt: start.toISOString() }
}

function parseUtc(value: string): Date {
  if (!value.endsWith('Z')) throw new Error('durable schedule timestamps must be UTC')
  const parsed = new Date(value)
  if (!Number.isFinite(parsed.getTime())) throw new Error('invalid durable schedule timestamp')
  return parsed
}
