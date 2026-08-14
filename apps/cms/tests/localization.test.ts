import { describe, expect, it } from 'vitest'

import {
  canonicalEnglishRevisionHash,
  markMismatchedTranslationsStale,
  readLocalizedPrompt,
} from '../src/services/localization'
import { computeCanonicalEnglishRevisionHash } from '../src/domain/revision'

describe('locale readiness', () => {
  it('returns explicit English fallback and never labels it translated', () => {
    const english = { title: 'Coffee film', summary: 'A product shot' }
    const hash = canonicalEnglishRevisionHash(english)
    const result = readLocalizedPrompt(
      {
        canonicalEnglishRevisionHash: hash,
        localized: { en: english, 'zh-CN': { title: '咖啡影片', summary: '产品镜头' } },
        translationStatus: [{ locale: 'zh-CN', state: 'stale', sourceHash: 'old' }],
      },
      'zh-CN',
    )

    expect(result).toMatchObject({
      content: english,
      contentLocale: 'en',
      fallbackLocale: 'en',
      requestedLocale: 'zh-CN',
      translated: false,
    })
  })

  it('only serves a reviewed, quality-scored translation from the current English revision', () => {
    const english = { title: 'Coffee film' }
    const hash = canonicalEnglishRevisionHash(english)
    const result = readLocalizedPrompt(
      {
        canonicalEnglishRevisionHash: hash,
        localized: { en: english, ja: { title: 'コーヒーフィルム' } },
        translationStatus: [
          { locale: 'ja', qaScore: 0.99, reviewedAt: '2026-08-14T00:00:00.000Z', reviewer: 'reviewer-1', sourceHash: hash, state: 'ready' },
        ],
      },
      'ja',
    )

    expect(result).toMatchObject({ contentLocale: 'ja', translated: true })
    expect(result).not.toHaveProperty('fallbackLocale')
  })

  it('hashes canonical editorial content only and stales mismatched derived locales', () => {
    const initial = canonicalEnglishRevisionHash({ title: 'Coffee film' })
    const edited = canonicalEnglishRevisionHash({ title: 'Coffee film, revised' })
    expect(initial).not.toBe(edited)
    expect(
      markMismatchedTranslationsStale([{ locale: 'de', sourceHash: initial, state: 'ready' }], edited),
    ).toEqual([{ locale: 'de', sourceHash: initial, state: 'stale' }])
  })

  it('uses the same revision algorithm as the PromptItem hook', () => {
    const fields = {
      canonicalPrompt: 'camera pan',
      negativePrompt: 'no text',
      parameters: { duration: 4, ratio: '16:9' },
      promptTitle: 'Product film',
      summary: 'A short prompt',
      title: 'Coffee',
    }
    expect(canonicalEnglishRevisionHash(fields)).toBe(
      computeCanonicalEnglishRevisionHash({
        englishPrompt: {
          negativePrompt: { en: 'no text' },
          parameters: { duration: 4, ratio: '16:9' },
          prompt: { en: 'camera pan' },
          title: { en: 'Product film' },
        },
        summary: { en: 'A short prompt' },
        title: { en: 'Coffee' },
      }),
    )
  })

  it('keeps hashes stable when Payload persists omitted optional fields as null', () => {
    expect(
      computeCanonicalEnglishRevisionHash({ title: 'Coffee', englishPrompt: { prompt: 'camera pan' } }),
    ).toBe(
      computeCanonicalEnglishRevisionHash({
        title: 'Coffee',
        summary: null,
        englishPrompt: {
          expectedResult: null,
          howToUse: null,
          negativePrompt: null,
          parameters: null,
          prompt: 'camera pan',
          title: null,
        },
      }),
    )
  })
})
