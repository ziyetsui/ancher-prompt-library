import {
  canonicalEnglishRevisionHash,
  markMismatchedTranslationsStale,
  type LocalizedPromptItem,
  type TranslationStatus,
} from './localization'

export interface ReviewCaseForRestore {
  id: string
  promptItemId: string
  type: 'english_editorial' | 'reconstructed_prompt' | 'publish' | string
  state: string
}

export interface PromptItemVersion {
  id: string
  version: RestorablePromptItem
}

export interface RestorablePromptItem extends LocalizedPromptItem {
  id: string
  _status?: 'draft' | 'published'
  canonicalEnglishRevisionHash?: string | null
  restoredFromVersion?: string | null
  translationStatus?: TranslationStatus[] | null
  localized: NonNullable<LocalizedPromptItem['localized']>
  [key: string]: unknown
}

export interface RestoreRequest {
  actor: string
  correlationId: string
  reason: string
  promptItemId: string
  sourceVersionId: string
}

export interface RestoreRepository {
  getPromptItem(id: string): Promise<RestorablePromptItem | null>
  getPromptItemVersion(promptItemId: string, versionId: string): Promise<PromptItemVersion | null>
  createDraftFromVersion(
    promptItemId: string,
    sourceVersionId: string,
    source: RestorablePromptItem,
    patch: Pick<RestorablePromptItem, '_status' | 'canonicalEnglishRevisionHash' | 'restoredFromVersion' | 'translationStatus'>,
    context: Pick<RestoreRequest, 'actor' | 'correlationId' | 'reason'>,
  ): Promise<RestorablePromptItem>
  findReviewCases(promptItemId: string): Promise<ReviewCaseForRestore[]>
  reopenReviewCase(
    reviewCaseId: string,
    context: Pick<RestoreRequest, 'actor' | 'correlationId' | 'reason'>,
  ): Promise<void>
  appendWorkflowEvent(event: RestoreWorkflowEvent): Promise<void>
}

export interface RestoreWorkflowEvent {
  type: 'prompt_item_restored'
  promptItemId: string
  restoredFromVersion: string
  actor: string
  correlationId: string
  reason: string
  revisionHash: string
  previousState: string
  nextState: 'review_required'
}

export interface RestoreResult {
  promptItem: RestorablePromptItem
  reopenedReviewCaseIds: string[]
}

/**
 * Restore performs a copy into a newly persisted draft/version. It never mutates
 * a historic version or deletes later history. Reopening reviews is deliberately
 * part of the same repository transaction when the implementation supports one.
 */
export async function restorePromptItemAsNewDraft(
  repository: RestoreRepository,
  request: RestoreRequest,
): Promise<RestoreResult> {
  const current = await repository.getPromptItem(request.promptItemId)
  if (!current) throw new RestoreError('prompt_item_not_found', `PromptItem ${request.promptItemId} was not found`)
  const sourceVersion = await repository.getPromptItemVersion(request.promptItemId, request.sourceVersionId)
  if (!sourceVersion) {
    throw new RestoreError(
      'source_version_not_found',
      `Version ${request.sourceVersionId} does not belong to PromptItem ${request.promptItemId}`,
    )
  }

  const englishHash = canonicalEnglishRevisionHash(sourceVersion.version.localized.en ?? {})
  const restored = await repository.createDraftFromVersion(
    current.id,
    sourceVersion.id,
    sourceVersion.version,
    {
      _status: 'draft',
      canonicalEnglishRevisionHash: englishHash,
      restoredFromVersion: sourceVersion.id,
      translationStatus: markMismatchedTranslationsStale(sourceVersion.version.translationStatus, englishHash),
    },
    request,
  )
  const affected = (await repository.findReviewCases(current.id)).filter((reviewCase) =>
    ['english_editorial', 'reconstructed_prompt', 'publish'].includes(reviewCase.type),
  )
  for (const reviewCase of affected) await repository.reopenReviewCase(reviewCase.id, request)
  await repository.appendWorkflowEvent({
    actor: request.actor,
    correlationId: request.correlationId,
    promptItemId: current.id,
    reason: request.reason,
    restoredFromVersion: sourceVersion.id,
    revisionHash: englishHash,
    previousState: workflowState(current),
    nextState: 'review_required',
    type: 'prompt_item_restored',
  })
  return { promptItem: restored, reopenedReviewCaseIds: affected.map((reviewCase) => reviewCase.id) }
}

function workflowState(item: RestorablePromptItem): string {
  return typeof item.workflowState === 'string' ? item.workflowState : 'draft'
}

export class RestoreError extends Error {
  constructor(
    readonly code: 'prompt_item_not_found' | 'source_version_not_found',
    message: string,
  ) {
    super(message)
    this.name = 'RestoreError'
  }
}
