import type { Payload } from 'payload'

import {
  SUPPORTED_LOCALES,
  type CanonicalEnglishFields,
  type LocaleRead,
  type SupportedLocale,
  type TranslationStatus,
  readLocalizedPrompt,
} from './localization'

export interface PublicLocalePromptResponse extends LocaleRead<CanonicalEnglishFields> {
  id: string
  sources: PublicSourceAttribution[]
}

type PublicPromptDocument = Record<string, unknown> & { id: string | number }

/**
 * The public-read locale contract. This adapter never exposes source evidence;
 * it always emits locale metadata even when Payload's native fallback succeeds.
 */
export function readPublicPromptLocale(
  document: PublicPromptDocument,
  requestedLocale: SupportedLocale,
): PublicLocalePromptResponse {
  const englishPrompt = object(document.englishPrompt)
  const localeRead = readLocalizedPrompt(
    {
      canonicalEnglishRevisionHash: stringOrNull(document.canonicalEnglishRevisionHash),
      localized: Object.fromEntries(
        SUPPORTED_LOCALES.map((locale) => [
          locale,
          contentForLocale(document, englishPrompt, locale),
        ]),
      ),
      translationStatus: Array.isArray(document.translationStatus)
        ? (document.translationStatus as TranslationStatus[])
        : [],
    },
    requestedLocale,
  )
  return { id: String(document.id), sources: [], ...localeRead }
}

/** Minimal Payload client form, reusable by REST/Next route code without leaking raw fields. */
export async function readPublicPromptLocaleByID(
  payload: Pick<Payload, 'findByID'>,
  id: string,
  requestedLocale: SupportedLocale,
): Promise<PublicLocalePromptResponse> {
  const document = (await payload.findByID({
    collection: 'promptItems',
    depth: 0,
    fallbackLocale: false,
    id,
    locale: 'all',
    overrideAccess: true,
  })) as unknown as PublicPromptDocument
  if (
    document._status !== 'published' ||
    document.workflowState !== 'published' ||
    document.publicEligible !== true
  ) {
    throw new PublicPromptUnavailableError()
  }
  const sourceIDs = relationshipIDs(document.sources)
  const sources = await Promise.all(
    sourceIDs.map(async (sourceID) => {
      const source = (await payload.findByID({
        collection: 'sourcePosts',
        depth: 0,
        fallbackLocale: false,
        id: sourceID,
        overrideAccess: false,
      })) as unknown as Record<string, unknown>
      return projectPublicSourceAttribution(source)
    }),
  )
  return { ...readPublicPromptLocale(document, requestedLocale), sources }
}

/** The narrow, rights-safe source attribution allowed in a public projection. */
export interface PublicSourceAttribution {
  authorDisplayName?: string
  canonicalPermalink: string
  postedAt?: string
  sourceLanguage?: string
}

export function projectPublicSourceAttribution(source: Record<string, unknown>): PublicSourceAttribution {
  const publicAttribution = object(source.publicAttribution)
  const canonicalPermalink = stringValue(publicAttribution.permalink)
  if (!canonicalPermalink) throw new PublicLocaleReadError('public_source_permalink_required')
  return {
    ...(stringValue(publicAttribution.displayAuthor) ? { authorDisplayName: stringValue(publicAttribution.displayAuthor) } : {}),
    canonicalPermalink,
    ...(stringValue(publicAttribution.sourceDate) ? { postedAt: stringValue(publicAttribution.sourceDate) } : {}),
    ...(stringValue(publicAttribution.sourceLanguage) ? { sourceLanguage: stringValue(publicAttribution.sourceLanguage) } : {}),
  }
}

function contentForLocale(
  document: PublicPromptDocument,
  englishPrompt: Record<string, unknown>,
  locale: SupportedLocale,
): CanonicalEnglishFields {
  return {
    canonicalPrompt: localized(englishPrompt.prompt, locale),
    expectedResult: localized(englishPrompt.expectedResult, locale),
    howToUse: localized(englishPrompt.howToUse, locale),
    negativePrompt: localized(englishPrompt.negativePrompt, locale),
    parameters: englishPrompt.parameters,
    promptTitle: localized(englishPrompt.title, locale),
    summary: localized(document.summary, locale),
    title: localized(document.title, locale),
  }
}

function localized(value: unknown, locale: SupportedLocale): string | null | undefined {
  const result = object(value)[locale]
  return typeof result === 'string' || result === null ? result : undefined
}

function object(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {}
}

function stringOrNull(value: unknown): string | null {
  return typeof value === 'string' ? value : null
}

function stringValue(value: unknown): string | undefined {
  return typeof value === 'string' && value.length > 0 ? value : undefined
}

function relationshipIDs(value: unknown): Array<string | number> {
  return (Array.isArray(value) ? value : []).flatMap((entry) => {
    if (typeof entry === 'string' || typeof entry === 'number') return [entry]
    if (entry && typeof entry === 'object' && 'id' in entry) {
      const id = (entry as { id?: unknown }).id
      return typeof id === 'string' || typeof id === 'number' ? [id] : []
    }
    return []
  })
}

export class PublicLocaleReadError extends Error {
  constructor(readonly code: 'public_source_permalink_required') {
    super(code)
    this.name = 'PublicLocaleReadError'
  }
}

export class PublicPromptUnavailableError extends Error {
  readonly status = 404

  constructor() {
    super('public_prompt_not_found')
    this.name = 'PublicPromptUnavailableError'
  }
}
