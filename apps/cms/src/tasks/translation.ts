/**
 * Background-task boundary for machine translation.  Queue runners supply a
 * repository and an explicitly configured provider; no provider is discovered
 * from client input and missing configuration fails closed.
 */
export {
  DeterministicFakeTranslationProvider,
  LEGAL_TRANSLATION_STATES,
  TRANSLATION_PROVIDER_ERROR,
  TRANSLATION_PROVIDER_NOT_CONFIGURED,
  TRANSLATION_STALE_RESULT,
  queueTranslation,
  runTranslationTask,
  saveManualTranslation,
  translationIdempotencyKey,
  type TranslationProvider,
  type TranslationProviderInput,
  type TranslationProviderResult,
  type TranslationRepository,
  type TranslationRequest,
  type TranslationTaskResult,
} from '../services/translation'

import { createPayloadTranslationRepository, type PayloadClient } from '../services/payload-translation-repository'
import {
  assertTranslationTarget,
  runTranslationTask,
  type TranslationProvider,
  type TranslationRequest,
} from '../services/translation'
import type { SupportedLocale } from '../services/localization'
import type { TaskConfig } from 'payload'

type TranslationTaskInput = {
  approvedEnglishRevisionHash: string
  correlationId: string
  promptItemId: string
  targetLocale: 'zh-CN' | 'ja' | 'ko' | 'es' | 'fr' | 'de' | 'pt-BR' | 'ar'
}

type TranslationTaskShape = {
  input: TranslationTaskInput
  output: { errorCode: string; outcome: string }
}

/**
 * Registered Payload job. Without an explicitly configured server provider it
 * calls the service with `undefined`, producing a durable blocked status rather
 * than passing English text off as a translation.
 */
const translationTask = {
    concurrency: ({ input }) =>
      `translation:${input.promptItemId}:${input.targetLocale}:${input.approvedEnglishRevisionHash}`,
    handler: async ({ input, req }) => {
      const targetLocale = input.targetLocale as SupportedLocale
      assertTranslationTarget(targetLocale)
      const request: TranslationRequest = {
        actor: String(req.user?.id ?? 'service'),
        approvedEnglishRevisionHash: input.approvedEnglishRevisionHash,
        correlationId: input.correlationId,
        promptItemId: input.promptItemId,
        reason: 'translation task execution',
        targetLocale,
      }
      const result = await runTranslationTask(
        createPayloadTranslationRepository(req.payload as unknown as PayloadClient, req),
        request,
        configuredTranslationProvider(),
      )
      return { output: { errorCode: result.errorCode ?? '', outcome: result.outcome } }
    },
    inputSchema: [
      { name: 'promptItemId', required: true, type: 'text' },
      { name: 'targetLocale', required: true, type: 'text' },
      { name: 'approvedEnglishRevisionHash', required: true, type: 'text' },
      { name: 'correlationId', required: true, type: 'text' },
    ],
    outputSchema: [
      { name: 'outcome', required: true, type: 'text' },
      { name: 'errorCode', required: true, type: 'text' },
    ],
    retries: 2,
    slug: 'translate-prompt-item',
  } satisfies TaskConfig<TranslationTaskShape>

export const translationTasks = [translationTask]

/** Providers are injected by server composition; no environment value is itself a provider implementation. */
let providerFactory: (() => TranslationProvider | undefined) | undefined

export function setTranslationProviderFactory(factory: (() => TranslationProvider | undefined) | undefined): void {
  providerFactory = factory
}

function configuredTranslationProvider(): TranslationProvider | undefined {
  return providerFactory?.()
}
