import { describe, expect, it } from 'vitest'

import { canonicalEnglishRevisionHash } from '../src/services/localization'
import {
  projectPublicSourceAttribution,
  readPublicPromptLocale,
} from '../src/services/public-locale-read'

describe('public locale read contract', () => {
  const english = { canonicalPrompt: 'camera pan', summary: 'Coffee film', title: 'Coffee' }
  const hash = canonicalEnglishRevisionHash(english)
  const document = {
    canonicalEnglishRevisionHash: hash,
    englishPrompt: { prompt: { en: 'camera pan', ja: 'カメラパン' } },
    id: 'prompt-1',
    rawSourceText: 'private evidence must not be returned',
    summary: { en: 'Coffee film', ja: 'コーヒーフィルム' },
    title: { en: 'Coffee', ja: 'コーヒー' },
    translationStatus: [{ locale: 'ja', sourceHash: 'old-hash', state: 'stale' }],
  }

  it('always makes non-ready locale fallback explicit', () => {
    expect(readPublicPromptLocale(document, 'ja')).toMatchObject({
      content: english,
      contentLocale: 'en',
      fallbackLocale: 'en',
      id: 'prompt-1',
      requestedLocale: 'ja',
      translated: false,
    })
  })

  it('returns public source attribution without raw source evidence', () => {
    const projected = projectPublicSourceAttribution({
      publicAttribution: {
        displayAuthor: 'A creator',
        permalink: 'https://x.example/creator/status/1',
        sourceDate: '2026-08-14T00:00:00.000Z',
        sourceLanguage: 'en',
      },
      rawSourceText: 'must not appear',
      responseHash: 'private',
    })
    expect(projected).toEqual({
      authorDisplayName: 'A creator',
      canonicalPermalink: 'https://x.example/creator/status/1',
      postedAt: '2026-08-14T00:00:00.000Z',
      sourceLanguage: 'en',
    })
    expect(projected).not.toHaveProperty('rawSourceText')
    expect(projected).not.toHaveProperty('responseHash')
  })
})
