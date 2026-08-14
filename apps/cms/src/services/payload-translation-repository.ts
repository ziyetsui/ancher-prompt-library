import type { CanonicalEnglishFields, SupportedLocale, TranslationStatus } from './localization'
import type {
  TranslationMutationContext,
  TranslationRepository,
  TranslationWorkItem,
} from './translation'

export type PayloadPromptDocument = Record<string, unknown> & { id: string | number }

export interface PayloadClient {
  findByID(args: Record<string, unknown>): Promise<PayloadPromptDocument>
  update(args: Record<string, unknown>): Promise<PayloadPromptDocument>
}

/**
 * Maps Payload's native localized fields to the narrow translation-task model.
 * Source evidence, relations, workflow state and reconstruction provenance are
 * intentionally absent from this adapter and therefore cannot be provider input.
 */
export function createPayloadTranslationRepository(
  payload: PayloadClient,
  req?: unknown,
): TranslationRepository {
  return {
    async getPromptItem(id) {
      try {
        return mapPromptItem(
          await payload.findByID({ collection: 'promptItems', depth: 0, id, locale: 'all', overrideAccess: true, ...(req ? { req } : {}) }),
        )
      } catch {
        return null
      }
    },
    async updatePromptItem(id, patch, context) {
      const existing = await payload.findByID({ collection: 'promptItems', depth: 0, id, locale: 'all', overrideAccess: true, ...(req ? { req } : {}) })
      const before = mapPromptItem(existing)
      for (const [locale, content] of Object.entries(patch.localized)) {
        if (locale === 'en' || !content || JSON.stringify(content) === JSON.stringify(before.localized[locale as SupportedLocale])) continue
        await payload.update({
          collection: 'promptItems',
          context: payloadContext(context),
          data: mapLocalizedContent(content),
          id,
          locale,
          overrideAccess: true,
          ...(req ? { req } : {}),
        })
      }
      await payload.update({
        collection: 'promptItems',
        context: payloadContext(context),
        data: {
          canonicalEnglishRevisionHash: patch.canonicalEnglishRevisionHash,
          translationStatus: patch.translationStatus,
        },
        id,
        locale: 'en',
        overrideAccess: true,
        ...(req ? { req } : {}),
      })
      return mapPromptItem(
        await payload.findByID({ collection: 'promptItems', depth: 0, id, locale: 'all', overrideAccess: true, ...(req ? { req } : {}) }),
      )
    },
  }
}

function mapLocalizedContent(content: CanonicalEnglishFields): Record<string, unknown> {
  return {
    englishPrompt: {
      expectedResult: content.expectedResult,
      howToUse: content.howToUse,
      negativePrompt: content.negativePrompt,
      prompt: content.canonicalPrompt,
      title: content.promptTitle,
    },
    summary: content.summary,
    title: content.title,
  }
}

function mapPromptItem(document: PayloadPromptDocument): TranslationWorkItem {
  const locales: SupportedLocale[] = ['en', 'zh-CN', 'ja', 'ko', 'es', 'fr', 'de', 'pt-BR', 'ar']
  const englishPrompt = object(document.englishPrompt)
  return {
    canonicalEnglishRevisionHash: stringOrNull(document.canonicalEnglishRevisionHash),
    id: String(document.id),
    localized: Object.fromEntries(
      locales.map((locale) => [
        locale,
        {
          canonicalPrompt: localizedValue(englishPrompt.prompt, locale),
          expectedResult: localizedValue(englishPrompt.expectedResult, locale),
          howToUse: localizedValue(englishPrompt.howToUse, locale),
          negativePrompt: localizedValue(englishPrompt.negativePrompt, locale),
          parameters: englishPrompt.parameters,
          promptTitle: localizedValue(englishPrompt.title, locale),
          summary: localizedValue(document.summary, locale),
          title: localizedValue(document.title, locale),
        } satisfies CanonicalEnglishFields,
      ]),
    ),
    translationStatus: Array.isArray(document.translationStatus)
      ? (document.translationStatus as TranslationStatus[])
      : [],
  }
}

function localizedValue(value: unknown, locale: SupportedLocale): string | null | undefined {
  const valueByLocale = object(value)
  const candidate = valueByLocale[locale]
  return typeof candidate === 'string' || candidate === null ? candidate : undefined
}

function object(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {}
}

function stringOrNull(value: unknown): string | null {
  return typeof value === 'string' ? value : null
}

function payloadContext(context: TranslationMutationContext): Record<string, string> {
  return {
    correlationID: context.correlationId,
    translationDerivedWrite: 'true',
    workflowReason: context.reason,
  }
}
