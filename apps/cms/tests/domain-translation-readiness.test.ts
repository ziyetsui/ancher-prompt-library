import { describe, expect, it } from 'vitest'

import { isReadyTranslation } from '../src/domain/revision'

describe('domain translation readiness evidence', () => {
  const hash = 'current-approved-english-hash'

  it('accepts ready only with matching source hash and review evidence', () => {
    expect(
      isReadyTranslation(
        { locale: 'ja', qaScore: 0.99, reviewedAt: '2026-08-14T00:00:00.000Z', reviewer: 'reviewer-1', sourceHash: hash, state: 'ready' },
        hash,
      ),
    ).toBe(true)
  })

  it('rejects a ready label missing reviewer, quality, or current English source hash', () => {
    expect(isReadyTranslation({ locale: 'ja', qaScore: 1, sourceHash: hash, state: 'ready' }, hash)).toBe(false)
    expect(isReadyTranslation({ locale: 'ja', reviewer: 'reviewer-1', sourceHash: hash, state: 'ready' }, hash)).toBe(false)
    expect(isReadyTranslation({ locale: 'ja', qaScore: 1, reviewer: 'reviewer-1', sourceHash: hash, state: 'ready' }, hash)).toBe(false)
    expect(
      isReadyTranslation(
        { locale: 'ja', qaScore: 1, reviewedAt: '2026-08-14T00:00:00.000Z', reviewer: 'reviewer-1', sourceHash: 'stale', state: 'ready' },
        hash,
      ),
    ).toBe(false)
  })
})
