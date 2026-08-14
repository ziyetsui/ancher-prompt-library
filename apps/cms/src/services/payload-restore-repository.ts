import type { TranslationStatus } from './localization'
import { commitTransaction, initTransaction, killTransaction, type Payload, type PayloadRequest } from 'payload'
import type {
  RestoreRepository,
  RestoreRequest,
  RestorablePromptItem,
  ReviewCaseForRestore,
} from './restore-prompt-item'

type PayloadDocument = Record<string, unknown> & { id: string | number }

export interface PayloadRestoreClient {
  create(args: Record<string, unknown>): Promise<PayloadDocument>
  find(args: Record<string, unknown>): Promise<{ docs: PayloadDocument[] }>
  findByID(args: Record<string, unknown>): Promise<PayloadDocument>
  findVersions(args: Record<string, unknown>): Promise<{ docs: PayloadVersionDocument[] }>
  update(args: Record<string, unknown>): Promise<PayloadDocument>
}

interface PayloadVersionDocument extends PayloadDocument {
  parent: string | number
  version: PayloadDocument
}

/**
 * Payload Local API adapter for restore. Every operation receives the original
 * request object so callers may wrap restore, review reopening and audit append
 * in one PostgreSQL transaction.
 */
export function createPayloadRestoreRepository(
  payload: PayloadRestoreClient | Payload,
  req: unknown,
): RestoreRepository {
  const client = payload as unknown as PayloadRestoreClient
  const requestContext = (context: Pick<RestoreRequest, 'correlationId' | 'reason'>) => ({
    correlationID: context.correlationId,
    restoreAsNewDraft: true,
    workflowReason: context.reason,
  })
  return {
    async appendWorkflowEvent(event) {
      await client.create({
        collection: 'workflowEvents',
        data: {
          actor: relationshipID(event.actor),
          correlationID: event.correlationId,
          eventType: event.type,
          nextState: event.nextState,
          occurredAt: new Date().toISOString(),
          policyVersion: 'm2a-cms-v1',
          previousState: event.previousState,
          promptItem: relationshipID(event.promptItemId),
          reason: event.reason,
          restoredFromVersion: event.restoredFromVersion,
          revisionHash: event.revisionHash,
        },
        overrideAccess: true,
        req,
      })
    },
    async createDraftFromVersion(promptItemId, sourceVersionId, source, patch, context) {
      // Updating the selected version's data creates a new current document
      // version; no historical version row is mutated or removed.
      return toRestorable(
        await client.update({
          collection: 'promptItems',
          context: requestContext(context),
          data: {
            ...payloadVersionData(source),
            ...patch,
            _status: 'draft',
            publicEligible: false,
            restoredFromVersion: sourceVersionId,
            workflowState: 'review_required',
          },
          draft: true,
          id: promptItemId,
          locale: 'en',
          overrideAccess: true,
          req,
        }),
      )
    },
    async findReviewCases(promptItemId) {
      const result = await client.find({
        collection: 'reviewCases',
        depth: 0,
        limit: 0,
        pagination: false,
        overrideAccess: true,
        req,
        where: { promptItem: { equals: promptItemId } },
      })
      return result.docs.map(toReviewCase)
    },
    async getPromptItem(id) {
      try {
        return toRestorable(
          await client.findByID({ collection: 'promptItems', depth: 0, id, locale: 'en', fallbackLocale: false, overrideAccess: true, req }),
        )
      } catch {
        return null
      }
    },
    async getPromptItemVersion(promptItemId, versionId) {
      try {
        const versions = await client.findVersions({
          collection: 'promptItems',
          depth: 0,
          limit: 1,
          locale: 'en',
          fallbackLocale: false,
          overrideAccess: true,
          req,
          where: {
            and: [
              { id: { equals: versionId } },
              { parent: { equals: promptItemId } },
            ],
          },
        })
        const found = versions.docs[0]
        if (!found || String(found.parent) !== String(promptItemId)) return null
        return { id: String(found.id), version: toRestorable(found.version) }
      } catch {
        return null
      }
    },
    async reopenReviewCase(reviewCaseId, context) {
      await client.update({
        collection: 'reviewCases',
        context: requestContext(context),
        data: { decision: 'reopen', state: 'reopened' },
        id: reviewCaseId,
        overrideAccess: true,
        req,
      })
    },
  }
}

/** Starts a transaction only when the caller request does not already own one. */
export async function restorePayloadPromptItemAsNewDraft(
  payload: PayloadRestoreClient | Payload,
  req: PayloadRequest,
  request: RestoreRequest,
): Promise<import('./restore-prompt-item').RestoreResult> {
  const { restorePromptItemAsNewDraft } = await import('./restore-prompt-item')
  const beganTransaction = await initTransaction(req)
  try {
    const result = await restorePromptItemAsNewDraft(createPayloadRestoreRepository(payload, req), request)
    if (beganTransaction) await commitTransaction(req)
    return result
  } catch (error) {
    if (beganTransaction) await killTransaction(req)
    throw error
  }
}

function toRestorable(document: PayloadDocument): RestorablePromptItem {
  const englishPrompt = object(document.englishPrompt)
  return {
    ...document,
    id: String(document.id),
    canonicalEnglishRevisionHash: stringOrNull(document.canonicalEnglishRevisionHash),
    localized: {
      en: {
        canonicalPrompt: localized(englishPrompt.prompt, 'en'),
        expectedResult: localized(englishPrompt.expectedResult, 'en'),
        howToUse: localized(englishPrompt.howToUse, 'en'),
        negativePrompt: localized(englishPrompt.negativePrompt, 'en'),
        parameters: englishPrompt.parameters,
        promptTitle: localized(englishPrompt.title, 'en'),
        summary: localized(document.summary, 'en'),
        title: localized(document.title, 'en'),
      },
    },
    translationStatus: Array.isArray(document.translationStatus)
      ? (document.translationStatus as TranslationStatus[])
      : [],
  }
}

function payloadVersionData(source: RestorablePromptItem): Record<string, unknown> {
  const document: Record<string, unknown> = { ...source }
  delete document.id
  delete document.createdAt
  delete document.updatedAt
  delete document.localized
  return document
}

function toReviewCase(document: PayloadDocument): ReviewCaseForRestore {
  return {
    id: String(document.id),
    promptItemId: relationID(document.promptItem),
    state: typeof document.state === 'string' ? document.state : 'open',
    type: typeof document.reviewType === 'string' ? document.reviewType : '',
  }
}

function localized(value: unknown, locale: 'en'): string | null | undefined {
  if (typeof value === 'string') return value
  const result = object(value)[locale]
  return typeof result === 'string' || result === null ? result : undefined
}

function relationID(value: unknown): string {
  if (typeof value === 'string' || typeof value === 'number') return String(value)
  return value && typeof value === 'object' && 'id' in value ? String((value as { id: unknown }).id) : ''
}

function relationshipID(value: string): string | number {
  return /^\d+$/.test(value) ? Number(value) : value
}

function object(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {}
}

function stringOrNull(value: unknown): string | null {
  return typeof value === 'string' ? value : null
}
