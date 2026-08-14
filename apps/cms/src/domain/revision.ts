import { createHash } from 'node:crypto'

import type { TranslationState } from './constants'

export type TranslationStatus = {
  locale: string
  state: TranslationState
  sourceHash?: string | null
  assignee?: string | number | null
  provider?: string | null
  method?: string | null
  modelVersion?: string | null
  qaScore?: number | null
  reviewer?: string | number | null
  reviewedAt?: string | null
  lastError?: string | null
}

type PromptForRevision = Record<string, unknown>

const stable = (value: unknown): string => {
  if (value === null || typeof value !== 'object') return JSON.stringify(value)
  if (Array.isArray(value)) return `[${value.map(stable).join(',')}]`
  const object = value as Record<string, unknown>
  return `{${Object.keys(object)
    .sort()
    .map((key) => `${JSON.stringify(key)}:${stable(object[key])}`)
    .join(',')}}`
}

/** Hashes only canonical English editorial material; evidence and other locales never affect it. */
export const computeCanonicalEnglishRevisionHash = (prompt: PromptForRevision): string => {
  const english = (prompt.englishPrompt ?? {}) as Record<string, unknown>
  const canonical = {
    title: normalizedEnglishText(prompt.title),
    summary: normalizedEnglishText(prompt.summary),
    englishPrompt: {
      title: normalizedEnglishText(english.title),
      prompt: normalizedEnglishText(english.prompt),
      negativePrompt: normalizedEnglishText(english.negativePrompt),
      parameters: english.parameters ?? null,
      howToUse: normalizedEnglishText(english.howToUse),
      expectedResult: normalizedEnglishText(english.expectedResult),
    },
  }
  return createHash('sha256').update(stable(canonical)).digest('hex')
}

function normalizedEnglishText(value: unknown): string {
  const candidate = value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>).en
    : value
  return typeof candidate === 'string' ? candidate.replace(/\r\n/g, '\n').trim() : ''
}

export const markMismatchedTranslationsStale = (
  statuses: TranslationStatus[] | null | undefined,
  canonicalEnglishRevisionHash: string,
): TranslationStatus[] =>
  (statuses ?? []).map((status) =>
    status.locale !== 'en' && status.sourceHash !== canonicalEnglishRevisionHash && status.state !== 'not_requested'
      ? { ...status, state: 'stale' }
      : status,
  )

export const isReadyTranslation = (status: TranslationStatus, canonicalEnglishRevisionHash: string): boolean =>
  status.state === 'ready' &&
  status.sourceHash === canonicalEnglishRevisionHash &&
  Boolean(status.reviewer) &&
  Boolean(status.reviewedAt) &&
  status.qaScore !== null &&
  status.qaScore !== undefined

/** Safe public-attribution revision; raw response hashes never participate. */
export const computePublicSourceRevisionHash = (source: Record<string, unknown>): string =>
  createHash('sha256')
    .update(
      stable({
        availability: source.availability,
        id: source.id,
        publicAttribution: source.publicAttribution,
        publicAttributionApproved: source.publicAttributionApproved,
        rightsState: source.rightsState,
      }),
    )
    .digest('hex')

export const computePublicSourceSetRevisionHash = (sources: Array<Record<string, unknown>>): string =>
  createHash('sha256')
    .update(
      `${JSON.stringify(
        sources
          .map((source) => {
            const attribution = source.publicAttribution && typeof source.publicAttribution === 'object'
              ? source.publicAttribution as Record<string, unknown>
              : source
            // Keep this key ordering in lockstep with content-schema's canonicalJson.
            // The exporter hashes this public projection, never source evidence.
            return Object.fromEntries(
              [
                ['displayAuthor', attribution.displayAuthor],
                ['permalink', attribution.permalink],
                ['postedAt', attribution.sourceDate],
                ['sourceLanguage', attribution.sourceLanguage],
              ].filter(([, value]) => typeof value === 'string' && value.trim()),
            )
          })
          .sort((left, right) => String(left.permalink).localeCompare(String(right.permalink), 'en')),
        null,
        2,
      )}\n`, 'utf8')
    .digest('hex')

export const normalizedPublicMediaChecksums = (media: Array<Record<string, unknown>>): string[] =>
  media
    .map((asset) => asset.publicChecksum)
    .filter((checksum): checksum is string => typeof checksum === 'string')
    .sort((left, right) => left.localeCompare(right, 'en'))

/** API adapters must expose this marker whenever they return canonical English instead of a translation. */
export const localeFallback = (requestedLocale: string, ready: boolean) =>
  ready || requestedLocale === 'en'
    ? { locale: requestedLocale, fallbackLocale: null, translated: requestedLocale !== 'en' }
    : { locale: 'en', fallbackLocale: 'en', translated: false }
