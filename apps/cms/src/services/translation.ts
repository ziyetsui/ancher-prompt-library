import {
  type CanonicalEnglishFields,
  canonicalEnglishRevisionHash,
  type LocalizedPromptItem,
  type SupportedLocale,
  type TranslationStatus,
  type TranslationState,
  isSecondaryLocale,
  markMismatchedTranslationsStale,
  replaceTranslationStatus,
} from './localization'

export const TRANSLATION_PROVIDER_NOT_CONFIGURED = 'translation_provider_not_configured'
export const TRANSLATION_PROVIDER_ERROR = 'translation_provider_error'
export const TRANSLATION_STALE_RESULT = 'translation_stale_result'

export interface TranslationWorkItem extends LocalizedPromptItem {
  id: string
  localized: Partial<Record<SupportedLocale, CanonicalEnglishFields>>
  canonicalEnglishRevisionHash?: string | null
  translationStatus?: TranslationStatus[] | null
}

export interface TranslationRepository {
  getPromptItem(id: string): Promise<TranslationWorkItem | null>
  updatePromptItem(
    id: string,
    patch: Pick<TranslationWorkItem, 'localized' | 'translationStatus' | 'canonicalEnglishRevisionHash'>,
    context: TranslationMutationContext,
  ): Promise<TranslationWorkItem>
  appendAudit?(event: TranslationAuditEvent): Promise<void>
}

export interface TranslationMutationContext {
  actor: string
  correlationId: string
  reason: string
}

export interface TranslationAuditEvent extends TranslationMutationContext {
  promptItemId: string
  locale: Exclude<SupportedLocale, 'en'>
  idempotencyKey: string
  outcome: 'queued' | 'machine_draft' | 'human_review' | 'blocked' | 'stale' | 'already_current'
  sourceHash: string
  errorCode?: string
}

export interface TranslationProviderInput {
  promptItemId: string
  targetLocale: Exclude<SupportedLocale, 'en'>
  english: CanonicalEnglishFields
  sourceHash: string
  idempotencyKey: string
}

export interface TranslationProviderResult {
  localized: CanonicalEnglishFields
  provider: string
  method: string
  modelVersion?: string
}

export interface TranslationProvider {
  translate(input: TranslationProviderInput): Promise<TranslationProviderResult>
}

export interface TranslationRequest extends TranslationMutationContext {
  promptItemId: string
  targetLocale: Exclude<SupportedLocale, 'en'>
  approvedEnglishRevisionHash: string
}

export interface TranslationTaskResult {
  outcome: TranslationAuditEvent['outcome']
  idempotencyKey: string
  errorCode?: string
}

export function translationIdempotencyKey(
  promptItemId: string,
  locale: Exclude<SupportedLocale, 'en'>,
  approvedEnglishRevisionHash: string,
): string {
  return `${promptItemId}:${locale}:${approvedEnglishRevisionHash}`
}

/**
 * Queue a translation intent. A stale English revision is never queued: the caller
 * must use the currently approved English revision it observed after approval.
 */
export async function queueTranslation(
  repository: TranslationRepository,
  request: TranslationRequest,
): Promise<TranslationTaskResult> {
  const item = await requireItem(repository, request.promptItemId)
  const sourceHash = currentEnglishHash(item)
  const idempotencyKey = translationIdempotencyKey(
    request.promptItemId,
    request.targetLocale,
    request.approvedEnglishRevisionHash,
  )
  if (sourceHash !== request.approvedEnglishRevisionHash) {
    await audit(repository, request, idempotencyKey, sourceHash, 'stale', TRANSLATION_STALE_RESULT)
    return { outcome: 'stale', idempotencyKey, errorCode: TRANSLATION_STALE_RESULT }
  }

  const existing = item.translationStatus?.find((entry) => entry.locale === request.targetLocale)
  if (
    existing?.sourceHash === sourceHash &&
    (existing.state === 'machine_draft' || existing.state === 'human_review' || existing.state === 'ready')
  ) {
    return { outcome: 'already_current', idempotencyKey }
  }
  if (existing?.state === 'queued' && existing.sourceHash === sourceHash) {
    return { outcome: 'queued', idempotencyKey }
  }

  await repository.updatePromptItem(
    item.id,
    {
      canonicalEnglishRevisionHash: sourceHash,
      localized: item.localized,
      translationStatus: replaceTranslationStatus(item.translationStatus, {
        ...existing,
        locale: request.targetLocale,
        sourceHash,
        state: 'queued',
        lastError: undefined,
      }),
    },
    request,
  )
  await audit(repository, request, idempotencyKey, sourceHash, 'queued')
  return { outcome: 'queued', idempotencyKey }
}

/**
 * Execute a queued request. Provider output is committed only if both the English
 * revision and target locale state are still compatible at write time.
 */
export async function runTranslationTask(
  repository: TranslationRepository,
  request: TranslationRequest,
  provider: TranslationProvider | undefined,
): Promise<TranslationTaskResult> {
  const queued = await queueTranslation(repository, request)
  if (queued.outcome !== 'queued') return queued

  const beforeProvider = await requireItem(repository, request.promptItemId)
  const sourceHash = currentEnglishHash(beforeProvider)
  if (sourceHash !== request.approvedEnglishRevisionHash) {
    return recordStale(repository, request, sourceHash, queued.idempotencyKey)
  }
  if (!provider) {
    return blockTranslation(repository, request, beforeProvider, sourceHash, queued.idempotencyKey)
  }

  let translated: TranslationProviderResult
  try {
    translated = await provider.translate({
      english: beforeProvider.localized.en ?? {},
      idempotencyKey: queued.idempotencyKey,
      promptItemId: request.promptItemId,
      sourceHash,
      targetLocale: request.targetLocale,
    })
  } catch {
    return blockTranslation(
      repository,
      request,
      beforeProvider,
      sourceHash,
      queued.idempotencyKey,
      TRANSLATION_PROVIDER_ERROR,
    )
  }
  const latest = await requireItem(repository, request.promptItemId)
  const latestHash = currentEnglishHash(latest)
  const latestStatus = latest.translationStatus?.find((entry) => entry.locale === request.targetLocale)
  if (
    latestHash !== sourceHash ||
    (latestStatus?.state === 'ready' && latestStatus.sourceHash === latestHash)
  ) {
    return recordStale(repository, request, latestHash, queued.idempotencyKey)
  }

  await repository.updatePromptItem(
    latest.id,
    {
      canonicalEnglishRevisionHash: latestHash,
      localized: { ...latest.localized, [request.targetLocale]: translated.localized },
      translationStatus: replaceTranslationStatus(latest.translationStatus, {
        ...latestStatus,
        locale: request.targetLocale,
        method: translated.method,
        modelVersion: translated.modelVersion,
        provider: translated.provider,
        sourceHash: latestHash,
        state: 'machine_draft',
        lastError: undefined,
      }),
    },
    request,
  )
  await audit(repository, request, queued.idempotencyKey, latestHash, 'machine_draft')
  return { outcome: 'machine_draft', idempotencyKey: queued.idempotencyKey }
}

/** Apply a human-provided translation and route it to reviewer approval. */
export async function saveManualTranslation(
  repository: TranslationRepository,
  request: TranslationRequest,
  localized: CanonicalEnglishFields,
): Promise<TranslationTaskResult> {
  const item = await requireItem(repository, request.promptItemId)
  const sourceHash = currentEnglishHash(item)
  const idempotencyKey = translationIdempotencyKey(item.id, request.targetLocale, request.approvedEnglishRevisionHash)
  if (sourceHash !== request.approvedEnglishRevisionHash) {
    return recordStale(repository, request, sourceHash, idempotencyKey)
  }
  const current = item.translationStatus?.find((entry) => entry.locale === request.targetLocale)
  await repository.updatePromptItem(
    item.id,
    {
      canonicalEnglishRevisionHash: sourceHash,
      localized: { ...item.localized, [request.targetLocale]: localized },
      translationStatus: replaceTranslationStatus(item.translationStatus, {
        ...current,
        locale: request.targetLocale,
        method: 'manual',
        provider: 'manual',
        sourceHash,
        state: 'human_review',
        lastError: undefined,
      }),
    },
    request,
  )
  await audit(repository, request, idempotencyKey, sourceHash, 'human_review')
  return { outcome: 'human_review', idempotencyKey }
}

/** Deterministic local test provider. It is deliberately not selected in production. */
export class DeterministicFakeTranslationProvider implements TranslationProvider {
  async translate(input: TranslationProviderInput): Promise<TranslationProviderResult> {
    const prefix = `[${input.targetLocale}] `
    const translate = (value: string | null | undefined): string | undefined =>
      value == null ? undefined : `${prefix}${value}`
    return {
      localized: {
        canonicalPrompt: translate(input.english.canonicalPrompt),
        expectedResult: translate(input.english.expectedResult),
        howToUse: translate(input.english.howToUse),
        negativePrompt: translate(input.english.negativePrompt),
        parameters: input.english.parameters,
        promptTitle: translate(input.english.promptTitle),
        summary: translate(input.english.summary),
        title: translate(input.english.title),
      },
      method: 'deterministic-fake',
      modelVersion: 'v1',
      provider: 'deterministic-fake',
    }
  }
}

/** Apply English revision changes without falsely altering locale content. */
export function withEnglishRevision(item: TranslationWorkItem): Pick<TranslationWorkItem, 'canonicalEnglishRevisionHash' | 'translationStatus'> {
  const hash = canonicalEnglishRevisionHash(item.localized.en ?? {})
  return {
    canonicalEnglishRevisionHash: hash,
    translationStatus: markMismatchedTranslationsStale(item.translationStatus, hash),
  }
}

function currentEnglishHash(item: TranslationWorkItem): string {
  // Payload's hook owns the persisted revision algorithm. Generic repositories
  // may omit it, in which case the narrow canonical-field hash remains useful
  // for unit tests and non-Payload adapters.
  return item.canonicalEnglishRevisionHash || canonicalEnglishRevisionHash(item.localized.en ?? {})
}

async function requireItem(repository: TranslationRepository, id: string): Promise<TranslationWorkItem> {
  const item = await repository.getPromptItem(id)
  if (!item) throw new TranslationTaskError('prompt_item_not_found', `PromptItem ${id} was not found`)
  return item
}

async function blockTranslation(
  repository: TranslationRepository,
  request: TranslationRequest,
  item: TranslationWorkItem,
  sourceHash: string,
  idempotencyKey: string,
  errorCode = TRANSLATION_PROVIDER_NOT_CONFIGURED,
): Promise<TranslationTaskResult> {
  const current = item.translationStatus?.find((entry) => entry.locale === request.targetLocale)
  await repository.updatePromptItem(
    item.id,
    {
      canonicalEnglishRevisionHash: sourceHash,
      localized: item.localized,
      translationStatus: replaceTranslationStatus(item.translationStatus, {
        ...current,
        locale: request.targetLocale,
        sourceHash,
        state: 'blocked',
        lastError: errorCode,
      }),
    },
    request,
  )
  await audit(repository, request, idempotencyKey, sourceHash, 'blocked', errorCode)
  return { outcome: 'blocked', idempotencyKey, errorCode }
}

async function recordStale(
  repository: TranslationRepository,
  request: TranslationRequest,
  sourceHash: string,
  idempotencyKey: string,
): Promise<TranslationTaskResult> {
  const item = await requireItem(repository, request.promptItemId)
  const current = item.translationStatus?.find((entry) => entry.locale === request.targetLocale)
  if (current?.state === 'ready' && current.sourceHash === sourceHash) {
    await audit(repository, request, idempotencyKey, sourceHash, 'stale', TRANSLATION_STALE_RESULT)
    return { outcome: 'stale', idempotencyKey, errorCode: TRANSLATION_STALE_RESULT }
  }
  await repository.updatePromptItem(
    item.id,
    {
      canonicalEnglishRevisionHash: sourceHash,
      localized: item.localized,
      translationStatus: replaceTranslationStatus(item.translationStatus, {
        ...current,
        locale: request.targetLocale,
        sourceHash: current?.sourceHash ?? request.approvedEnglishRevisionHash,
        state: 'stale',
      }),
    },
    request,
  )
  await audit(repository, request, idempotencyKey, sourceHash, 'stale', TRANSLATION_STALE_RESULT)
  return { outcome: 'stale', idempotencyKey, errorCode: TRANSLATION_STALE_RESULT }
}

async function audit(
  repository: TranslationRepository,
  request: TranslationRequest,
  idempotencyKey: string,
  sourceHash: string,
  outcome: TranslationAuditEvent['outcome'],
  errorCode?: string,
): Promise<void> {
  await repository.appendAudit?.({
    ...request,
    errorCode,
    idempotencyKey,
    locale: request.targetLocale,
    outcome,
    promptItemId: request.promptItemId,
    sourceHash,
  })
}

export class TranslationTaskError extends Error {
  constructor(
    readonly code: 'prompt_item_not_found',
    message: string,
  ) {
    super(message)
    this.name = 'TranslationTaskError'
  }
}

export function assertTranslationTarget(locale: SupportedLocale): asserts locale is Exclude<SupportedLocale, 'en'> {
  if (!isSecondaryLocale(locale)) throw new Error('English is not a translation target')
}

export const LEGAL_TRANSLATION_STATES: readonly TranslationState[] = [
  'not_requested',
  'queued',
  'machine_draft',
  'human_review',
  'ready',
  'blocked',
  'stale',
]
