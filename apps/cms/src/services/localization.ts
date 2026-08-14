import {
  SUPPORTED_LOCALES as DOMAIN_SUPPORTED_LOCALES,
  type SupportedLocale as DomainSupportedLocale,
  type TranslationState as DomainTranslationState,
} from '@/domain/constants'
import { computeCanonicalEnglishRevisionHash } from '@/domain/revision'

/** Locales supported by the M2a editorial workflow. */
export const SUPPORTED_LOCALES = DOMAIN_SUPPORTED_LOCALES
export type SupportedLocale = DomainSupportedLocale
export type TranslationState = DomainTranslationState

export interface TranslationStatus {
  locale: Exclude<SupportedLocale, 'en'>
  state: TranslationState
  /** The English revision from which this locale was derived. */
  sourceHash?: string
  assignee?: string | number
  provider?: string
  method?: string
  modelVersion?: string
  qaScore?: number
  reviewer?: string | number
  reviewedAt?: string
  lastError?: string
}

/** The English fields whose approved editorial content defines a derived locale. */
export interface CanonicalEnglishFields {
  title?: string | null
  summary?: string | null
  promptTitle?: string | null
  canonicalPrompt?: string | null
  negativePrompt?: string | null
  parameters?: unknown
  howToUse?: string | null
  expectedResult?: string | null
}

export interface LocalizedPromptItem {
  canonicalEnglishRevisionHash?: string | null
  translationStatus?: TranslationStatus[] | null
  localized?: Partial<Record<SupportedLocale, CanonicalEnglishFields>> | null
}

export interface LocaleRead<T extends CanonicalEnglishFields> {
  content: T
  requestedLocale: SupportedLocale
  contentLocale: SupportedLocale
  fallbackLocale?: 'en'
  translated: boolean
}

export const DEFAULT_LOCALE: SupportedLocale = 'en'

export function isSupportedLocale(value: string): value is SupportedLocale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(value)
}

export function isSecondaryLocale(
  locale: SupportedLocale,
): locale is Exclude<SupportedLocale, 'en'> {
  return locale !== DEFAULT_LOCALE
}

/**
 * Stable hash of only canonical, approved English editorial fields.  Evidence and
 * non-localized data deliberately never participate in translation provenance.
 */
export function canonicalEnglishRevisionHash(fields: CanonicalEnglishFields): string {
  return computeCanonicalEnglishRevisionHash({
    englishPrompt: {
      expectedResult: localizedEnglishValue(fields.expectedResult),
      howToUse: localizedEnglishValue(fields.howToUse),
      negativePrompt: localizedEnglishValue(fields.negativePrompt),
      parameters: fields.parameters,
      prompt: localizedEnglishValue(fields.canonicalPrompt),
      title: localizedEnglishValue(fields.promptTitle),
    },
    summary: localizedEnglishValue(fields.summary),
    title: localizedEnglishValue(fields.title),
  })
}

export function isReadyTranslation(
  status: TranslationStatus | undefined,
  englishRevisionHash: string,
): boolean {
  return Boolean(
    status &&
      status.state === 'ready' &&
      status.sourceHash === englishRevisionHash &&
      status.reviewer &&
      status.reviewedAt &&
      typeof status.qaScore === 'number' &&
      Number.isFinite(status.qaScore),
  )
}

/**
 * Return locale content only when its workflow record is ready for the current
 * English revision. Otherwise return explicit English fallback metadata.
 */
export function readLocalizedPrompt<T extends CanonicalEnglishFields>(
  item: LocalizedPromptItem,
  requestedLocale: SupportedLocale,
): LocaleRead<T> {
  const english = (item.localized?.en ?? {}) as T
  if (requestedLocale === DEFAULT_LOCALE) {
    return { content: english, contentLocale: 'en', requestedLocale, translated: false }
  }

  const status = item.translationStatus?.find((entry) => entry.locale === requestedLocale)
  const englishHash = item.canonicalEnglishRevisionHash ?? canonicalEnglishRevisionHash(english)
  const localized = item.localized?.[requestedLocale] as T | undefined
  if (localized && isReadyTranslation(status, englishHash)) {
    return { content: localized, contentLocale: requestedLocale, requestedLocale, translated: true }
  }

  return {
    content: english,
    contentLocale: 'en',
    fallbackLocale: 'en',
    requestedLocale,
    translated: false,
  }
}

/** Mark only derived locales whose recorded origin no longer matches English. */
export function markMismatchedTranslationsStale(
  statuses: readonly TranslationStatus[] | null | undefined,
  englishRevisionHash: string,
): TranslationStatus[] {
  return (statuses ?? []).map((status) =>
    status.sourceHash !== englishRevisionHash && status.state !== 'not_requested'
      ? { ...status, state: 'stale' }
      : { ...status },
  )
}

/** Merge one status deterministically; duplicate locale records are never emitted. */
export function replaceTranslationStatus(
  statuses: readonly TranslationStatus[] | null | undefined,
  next: TranslationStatus,
): TranslationStatus[] {
  const withoutLocale = (statuses ?? []).filter((entry) => entry.locale !== next.locale)
  return [...withoutLocale, next].sort((left, right) => left.locale.localeCompare(right.locale))
}

function normalize(value: string | null | undefined): string {
  return value?.replace(/\r\n/g, '\n').trim() ?? ''
}

function localizedEnglishValue(value: string | null | undefined): { en: string } | null | undefined {
  if (value === undefined || value === null) return value
  return { en: normalize(value) }
}
