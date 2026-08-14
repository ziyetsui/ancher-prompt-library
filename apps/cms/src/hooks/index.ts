import type { CollectionAfterChangeHook, CollectionBeforeChangeHook, Where } from 'payload'

import { actorID, hasRole } from '@/access'
import {
  assertLegalWorkflowTransition,
  assertPublishable,
  computeCanonicalEnglishRevisionHash,
  computePublicSourceSetRevisionHash,
  DomainValidationError,
  markMismatchedTranslationsStale,
  normalizedPublicMediaChecksums,
  POLICY_VERSION,
} from '@/domain'

type AnyDocument = Record<string, unknown>
type HookRequest = Parameters<CollectionBeforeChangeHook>[0]['req']
type AnyHook = Parameters<CollectionBeforeChangeHook>[0] & { originalDoc?: AnyDocument; req: HookRequest; data: AnyDocument }

const relationIDs = (value: unknown): (string | number)[] =>
  (Array.isArray(value) ? value : []).flatMap((entry) => {
    if (typeof entry === 'string' || typeof entry === 'number') return [entry]
    if (entry && typeof entry === 'object' && 'id' in entry) return [(entry as { id: string | number }).id]
    return []
  })

const sameValue = (left: unknown, right: unknown): boolean => JSON.stringify(left) === JSON.stringify(right)

const requireReason = (hook: AnyHook): string => {
  const reason = hook.data.workflowReason ?? hook.req.context?.workflowReason
  if (typeof reason !== 'string' || reason.trim().length === 0) {
    throw new DomainValidationError('WORKFLOW_REASON_REQUIRED', 'A non-empty workflow reason is required.')
  }
  return reason.trim()
}

const actorValue = (req: HookRequest): string | number => {
  const id = actorID({ req })
  if (id === undefined) throw new DomainValidationError('ACTOR_REQUIRED', 'An authenticated actor is required.')
  return id
}

const actorEquals = (left: unknown, right: unknown): boolean => {
  const leftID = left && typeof left === 'object' ? (left as AnyDocument).id : left
  const rightID = right && typeof right === 'object' ? (right as AnyDocument).id : right
  return String(leftID) === String(rightID)
}

const relationshipID = (value: string | number): number => {
  const numeric = typeof value === 'number' ? value : /^\d+$/.test(value) ? Number(value) : Number.NaN
  if (!Number.isInteger(numeric)) {
    throw new DomainValidationError('RELATIONSHIP_ID_INVALID', 'PostgreSQL relationship IDs must be numeric.')
  }
  return numeric
}

const requiredSourceAndReviewDocs = async (hook: AnyHook, prompt: AnyDocument) => {
  const sourceIDs = relationIDs(prompt.sources)
  const mediaIDs = relationIDs(prompt.gallery)
  const promptID = prompt.id ?? hook.originalDoc?.id
  const payload = hook.req.payload
  // A Payload request owns one PostgreSQL transaction client. Keep its queries
  // sequential so pg never receives overlapping client.query calls.
  const sourceResult = await payload.find({ collection: 'sourcePosts', where: { id: { in: sourceIDs } }, limit: sourceIDs.length || 1, overrideAccess: true, req: hook.req })
  const reviewResult = await payload.find({ collection: 'reviewCases', where: { promptItem: { equals: promptID } }, limit: 0, pagination: false, overrideAccess: true, req: hook.req })
  const mediaResult = await payload.find({ collection: 'mediaAssets', where: { id: { in: mediaIDs } }, limit: mediaIDs.length || 1, overrideAccess: true, req: hook.req })
  return { sources: sourceResult.docs, reviews: reviewResult.docs, media: mediaResult.docs }
}

const assertReadyTranslationEvidence = async (hook: AnyHook, prompt: AnyDocument, englishHash: string) => {
  const previousStatuses = (hook.originalDoc?.translationStatus ?? []) as AnyDocument[]
  const nextStatuses = (prompt.translationStatus ?? []) as AnyDocument[]
  const changedReadyStatuses = nextStatuses.filter((status) => {
    if (status.state !== 'ready') return false
    const previous = previousStatuses.find((entry) => entry.locale === status.locale)
    return !sameValue(status, previous)
  })
  if (changedReadyStatuses.length === 0) return

  const promptID = prompt.id ?? hook.originalDoc?.id
  if (promptID === undefined) {
    throw new DomainValidationError('TRANSLATION_READY_PERSISTED_PROMPT_REQUIRED', 'A translation can only become ready on a persisted PromptItem.')
  }

  for (const status of changedReadyStatuses) {
    const locale = typeof status.locale === 'string' ? status.locale : ''
    const reviewer = relationIDs([status.reviewer])[0]
    const assignee = relationIDs([status.assignee])[0]
    const qaScore = status.qaScore
    const reviewedAt = typeof status.reviewedAt === 'string' ? status.reviewedAt : ''
    if (!locale || locale === 'en' || status.sourceHash !== englishHash) {
      throw new DomainValidationError('TRANSLATION_READY_REVISION_INVALID', 'Ready translations must reference the current canonical English revision.')
    }
    if (
      reviewer === undefined ||
      (assignee !== undefined && actorEquals(reviewer, assignee)) ||
      typeof qaScore !== 'number' ||
      !Number.isFinite(qaScore) ||
      qaScore < 0 ||
      qaScore > 1 ||
      !reviewedAt ||
      Number.isNaN(Date.parse(reviewedAt))
    ) {
      throw new DomainValidationError('TRANSLATION_READY_EVIDENCE_INVALID', 'Ready translations require independent reviewer, review time, and a valid QA score.')
    }

    const approvedReviews = await hook.req.payload.find({
      collection: 'reviewCases',
      limit: 1,
      overrideAccess: true,
      req: hook.req,
      where: {
        and: [
          { promptItem: { equals: promptID } },
          { reviewType: { equals: 'translation' } },
          { targetLocale: { equals: locale } },
          { targetCanonicalRevisionHash: { equals: englishHash } },
          { state: { equals: 'approved' } },
          { reviewer: { equals: reviewer } },
        ],
      },
    })
    const approvedReview = approvedReviews.docs[0] as unknown as AnyDocument | undefined
    if (!approvedReview || !approvedReview.reviewedAt || new Date(String(approvedReview.reviewedAt)).getTime() !== new Date(reviewedAt).getTime()) {
      throw new DomainValidationError('TRANSLATION_READY_REVIEW_REQUIRED', 'Ready translations must match an approved locale-specific translation review.')
    }
  }
}

/** Prevents ordinary editorial updates from rewriting source evidence. */
export const protectSourceEvidence: CollectionBeforeChangeHook = ({ data, originalDoc, operation, req }) => {
  if (operation !== 'update' || !originalDoc) return data
  // Only the server-side X API repository may append a point-in-time metrics
  // snapshot. It cannot rewrite source text, identity, permalink or hashes.
  const ingestionMetricsAppend = req.context?.ingestionEvidenceWrite === true
  const protectedFields = [
    'source',
    'externalPostID',
    'canonicalPermalink',
    'rawSourceText',
    'authorExternalID',
    'authorHandle',
    'authorDisplayName',
    'authorProfileURL',
    'authorAvatarEvidenceURL',
    'authorVerified',
    'conversationID',
    'threadRootID',
    'quotePostID',
    'replyToPostID',
    'referencedPostEvidence',
    'orderedMediaReferences',
    'originalLanguage',
    'postedAt',
    'retrievedAt',
    'responseHash',
    'parserVersion',
    'sourceSchemaVersion',
  ]
  for (const field of protectedFields) {
    if (field in data && !sameValue(data[field], originalDoc[field])) {
      throw new DomainValidationError('EVIDENCE_FIELD_PROTECTED', `${field} is immutable evidence.`)
    }
  }
  if ('metricSnapshots' in data && !sameValue(data.metricSnapshots, originalDoc.metricSnapshots) && !ingestionMetricsAppend) {
    throw new DomainValidationError('EVIDENCE_FIELD_PROTECTED', 'metricSnapshots is immutable evidence.')
  }
  return data
}

/** The server, not client input, records who submitted work for independent review. */
export const stampReviewSubmitter: CollectionBeforeChangeHook = ({ data, originalDoc, operation, req }) => {
  const authenticatedActor = actorID({ req })
  if (operation === 'create') {
    return authenticatedActor === undefined ? data : { ...data, submittedBy: authenticatedActor }
  }
  if (originalDoc && 'submittedBy' in data && !sameValue(data.submittedBy, originalDoc.submittedBy)) {
    throw new DomainValidationError('REVIEW_SUBMITTER_IMMUTABLE', 'The original review submitter cannot be changed.')
  }
  return data
}

const reviewTargetFields = ['targetCanonicalRevisionHash', 'targetSourcePublicRevisionHash', 'targetMediaPublicChecksums']

/** Binds every review case to the exact public-facing revisions it evaluated. */
export const stampReviewTargetRevisions: CollectionBeforeChangeHook = async ({ data, originalDoc, operation, req }) => {
  if (operation === 'update') {
    for (const field of reviewTargetFields) {
      if (field in data && !sameValue(data[field], originalDoc?.[field])) {
        throw new DomainValidationError('REVIEW_TARGET_IMMUTABLE', `${field} is bound when a review is created.`)
      }
    }
    return data
  }

  const promptID = relationIDs([data.promptItem])[0]
  if (promptID === undefined) throw new DomainValidationError('REVIEW_PROMPT_REQUIRED', 'A review must target one persisted PromptItem.')
  const prompt = await req.payload.findByID({
    collection: 'promptItems',
    id: promptID,
    depth: 0,
    overrideAccess: true,
    req,
    select: { canonicalEnglishRevisionHash: true, gallery: true, id: true, sources: true },
  })
  const promptDocument = prompt as unknown as AnyDocument | undefined
  if (!promptDocument || typeof promptDocument.canonicalEnglishRevisionHash !== 'string') {
    throw new DomainValidationError('REVIEW_PROMPT_REVISION_MISSING', 'The target PromptItem has no canonical English revision.')
  }
  const sourceIDs = relationIDs(promptDocument.sources)
  const mediaIDs = relationIDs(promptDocument.gallery)
  const sourceResult = await req.payload.find({
    collection: 'sourcePosts',
    where: { id: { in: sourceIDs } },
    limit: 0,
    pagination: false,
    depth: 0,
    overrideAccess: true,
    req,
    select: { availability: true, id: true, publicAttribution: true, publicAttributionApproved: true, rightsState: true },
  })
  const mediaResult = await req.payload.find({
    collection: 'mediaAssets',
    where: { id: { in: mediaIDs } },
    limit: 0,
    pagination: false,
    depth: 0,
    overrideAccess: true,
    req,
    select: { id: true, publicChecksum: true },
  })
  const sources = sourceResult.docs as unknown as AnyDocument[]
  const media = mediaResult.docs as unknown as AnyDocument[]
  return {
    ...data,
    targetCanonicalRevisionHash: promptDocument.canonicalEnglishRevisionHash,
    targetSourcePublicRevisionHash: computePublicSourceSetRevisionHash(sources),
    targetMediaPublicChecksums: normalizedPublicMediaChecksums(media),
  }
}

export const requireTranslationReviewLocale: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  const next = { ...originalDoc, ...data }
  if (next.reviewType === 'translation' && (typeof next.targetLocale !== 'string' || next.targetLocale === 'en')) {
    throw new DomainValidationError('TRANSLATION_REVIEW_LOCALE_REQUIRED', 'Translation reviews require one non-English target locale.')
  }
  return data
}

/** Applies server-side self-approval protection; Admins still need an independent actor. */
export const denySelfApproval: CollectionBeforeChangeHook = ({ data, originalDoc, req }) => {
  const next = { ...originalDoc, ...data }
  const decision = next.state === 'approved' || next.decision === 'approved'
  if (!decision) return data
  const reviewer = actorValue(req)
  const author = next.submittedBy ?? next.requestedBy ?? next.subjectEditor
  if (author && actorEquals(reviewer, author)) {
    throw new DomainValidationError('SELF_APPROVAL_DENIED', 'A reviewer cannot approve their own rights or reconstructed-prompt work.')
  }
  return { ...data, reviewer, reviewedAt: new Date().toISOString() }
}

/** Enforces assigned, non-English translation work independently of Admin UI field visibility. */
export const constrainTranslatorMutation: CollectionBeforeChangeHook = ({ data, originalDoc, req }) => {
  if (!hasRole({ req }, 'translator')) return data
  const locale = req.locale
  if (!locale || locale === 'en') {
    throw new DomainValidationError('TRANSLATOR_ENGLISH_WRITE_DENIED', 'Translators may only write an assigned non-English locale.')
  }
  for (const blocked of ['workflowState', 'sources', 'models', 'modelUnknown', 'authorPrompt', 'canonicalEnglishRevisionHash', '_status']) {
    if (blocked in data && !sameValue(data[blocked], originalDoc?.[blocked])) {
      throw new DomainValidationError('TRANSLATOR_PROVENANCE_WRITE_DENIED', `Translators may not change ${blocked}.`)
    }
  }
  const originalStatuses = (originalDoc?.translationStatus ?? []) as AnyDocument[]
  const statuses = (data.translationStatus ?? originalStatuses) as AnyDocument[]
  const originalAssignment = originalStatuses.find((status) => status.locale === locale)
  if (!originalAssignment || !actorEquals(originalAssignment.assignee, actorValue(req))) {
    throw new DomainValidationError('TRANSLATOR_LOCALE_UNASSIGNED', 'The requested locale is not assigned to this translator.')
  }
  if ('translationStatus' in data) {
    for (const status of statuses) {
      const prior = originalStatuses.find((entry) => entry.locale === status.locale)
      if (status.locale !== locale && !sameValue(status, prior)) {
        throw new DomainValidationError('TRANSLATOR_STATUS_SCOPE_DENIED', 'Translators may only update their assigned locale status.')
      }
      if (status.locale === locale && !sameValue(status, prior)) {
        if (status.state === 'ready') {
          throw new DomainValidationError('TRANSLATOR_READY_DENIED', 'Only an independent reviewer can mark a translation ready.')
        }
        for (const protectedField of ['sourceHash', 'assignee', 'reviewer', 'reviewedAt', 'qaScore']) {
          if (!sameValue(status[protectedField], prior?.[protectedField])) {
            throw new DomainValidationError('TRANSLATOR_TRANSLATION_PROVENANCE_DENIED', `Translators may not change ${protectedField}.`)
          }
        }
        if (status.state !== prior?.state && status.state !== 'human_review') {
          throw new DomainValidationError('TRANSLATOR_TRANSLATION_STATE_DENIED', 'Translator changes may only submit a translation for human review.')
        }
      }
    }
  }
  return data
}

export const guardPromptItemChange: CollectionBeforeChangeHook = async (raw) => {
  const hook = raw as AnyHook
  const original = hook.originalDoc ?? {}
  const next = { ...original, ...hook.data }
  constrainTranslatorMutation(raw)

  const publicEditorialFields = ['title', 'summary', 'englishPrompt', 'reconstructedPrompt', 'models', 'taxonomyTerms', 'primaryOutcome', 'sources', 'gallery']
  const changedPublishedContent =
    original.workflowState === 'published' &&
    publicEditorialFields.some((field) => field in hook.data && !sameValue(hook.data[field], original[field]))
  if (changedPublishedContent) {
    hook.data.workflowState = 'review_required'
    hook.data.workflowReason = 'Published editorial content changed and requires a new review.'
    hook.data.publicEligible = false
    next.workflowState = 'review_required'
    next.workflowReason = hook.data.workflowReason
    next.publicEligible = false
  }

  const nextState = next.workflowState
  const previousState = original.workflowState
  if (!previousState && nextState && nextState !== 'draft') {
    throw new DomainValidationError('PROMPT_INITIAL_STATE_INVALID', 'PromptItems must be created in draft state.')
  }
  if ((original.publicEligible || previousState === 'published') && hook.data.slug && hook.data.slug !== original.slug) {
    throw new DomainValidationError('CANONICAL_SLUG_IMMUTABLE', 'The canonical English slug cannot change after publication.')
  }
  if (previousState && nextState && previousState !== nextState) {
    assertLegalWorkflowTransition(previousState, nextState)
    requireReason(hook)
    if (nextState === 'approved' || nextState === 'published') {
      if (relationIDs(next.sources).length === 0) {
        throw new DomainValidationError('PROMPT_SOURCE_REQUIRED', 'A PromptItem needs at least one source before approval.')
      }
      if (relationIDs(next.models).length === 0 && next.modelUnknown !== true) {
        throw new DomainValidationError('PROMPT_MODEL_REQUIRED', 'A PromptItem needs a governed model or modelUnknown=true before approval.')
      }
    }
    if (nextState === 'published') {
      const related = await requiredSourceAndReviewDocs(hook, next)
      assertPublishable({
        prompt: next,
        sources: related.sources as unknown as Record<string, unknown>[],
        reviews: related.reviews as unknown as Record<string, unknown>[],
        media: related.media as unknown as Record<string, unknown>[],
      })
      hook.data.publicEligible = true
    } else {
      hook.data.publicEligible = false
    }
  }

  const nextEnglishHash = computeCanonicalEnglishRevisionHash(next)
  await assertReadyTranslationEvidence(hook, next, nextEnglishHash)

  // Payload sends a single localized value for a locale-scoped write. A secondary
  // locale therefore must never be mistaken for canonical English and stale itself.
  const writesSecondaryLocale = typeof hook.req.locale === 'string' && hook.req.locale !== 'en' && hook.req.locale !== 'all'
  const writesDerivedTranslation = hook.req.context?.translationDerivedWrite === 'true'
  if (!writesSecondaryLocale && !writesDerivedTranslation) {
    const previousHash = original.canonicalEnglishRevisionHash
    const nextHash = nextEnglishHash
    if (previousHash !== nextHash) {
      hook.data.canonicalEnglishRevisionHash = nextHash
      hook.data.translationStatus = markMismatchedTranslationsStale(next.translationStatus, nextHash)
    }
  }
  return hook.data
}

/** Appends exactly one audit record for a successful PromptItem business-state transition. */
export const appendWorkflowEvent: CollectionAfterChangeHook = async ({ doc, previousDoc, req, operation }) => {
  if (operation !== 'update' || !previousDoc || previousDoc.workflowState === doc.workflowState) return doc
  // Restore service writes the single, richer `prompt_item_restored` event after
  // its new draft and review reopen operations succeed in the shared transaction.
  if (req.context?.restoreAsNewDraft === true) return doc
  await req.payload.create({
    collection: 'workflowEvents',
    data: {
      promptItem: doc.id,
      previousState: previousDoc.workflowState,
      nextState: doc.workflowState,
      actor: relationshipID(actorValue(req)),
      reason:
        typeof doc.workflowReason === 'string'
          ? doc.workflowReason
          : typeof req.context?.workflowReason === 'string'
            ? req.context.workflowReason
            : 'Workflow state changed.',
      correlationID:
        typeof req.context?.correlationID === 'string'
          ? req.context.correlationID
          : req.headers?.get?.('x-correlation-id') ?? 'none',
      revisionHash: doc.canonicalEnglishRevisionHash,
      policyVersion: POLICY_VERSION,
      occurredAt: new Date().toISOString(),
    },
    overrideAccess: true,
    req,
  })
  return doc
}

const normalizedRelationSet = (value: unknown): string[] =>
  relationIDs(value)
    .map((id) => String(id))
    .sort((left, right) => left.localeCompare(right, 'en'))

const sameRelationSet = (left: unknown, right: unknown): boolean =>
  sameValue(normalizedRelationSet(left), normalizedRelationSet(right))

/** Compare stable public revisions, not Payload's populated-vs-ID relationship shapes. */
const publicPromptContentChanged = (current: AnyDocument, previous: AnyDocument): boolean =>
  current.canonicalEnglishRevisionHash !== previous.canonicalEnglishRevisionHash ||
  !sameValue(current.reconstructedPrompt, previous.reconstructedPrompt) ||
  ['models', 'taxonomyTerms', 'primaryOutcome', 'sources', 'gallery'].some(
    (field) => !sameRelationSet(current[field], previous[field]),
  )

/** Reopening preserves audit history while making prior approval unusable for a changed target. */
const reopenApprovedReviews = async (req: HookRequest, promptID: string | number, reason: string): Promise<void> => {
  const reviews = await req.payload.find({
    collection: 'reviewCases',
    where: { and: [{ promptItem: { equals: promptID } }, { state: { equals: 'approved' } }] },
    limit: 0,
    pagination: false,
    overrideAccess: true,
    req,
  })
  for (const review of reviews.docs) {
    const reviewID = relationIDs([review])[0]
    if (reviewID === undefined) throw new DomainValidationError('REVIEW_ID_MISSING', 'A persisted ReviewCase is missing its ID.')
    await req.payload.update({
      collection: 'reviewCases',
      id: reviewID,
      data: { decision: 'reopen', state: 'reopened', comments: reason },
      overrideAccess: true,
      req,
    })
  }
}

/** A new content revision invalidates every approval that evaluated the prior revision. */
export const reopenReviewsForPromptContentChange: CollectionAfterChangeHook = async ({ doc, previousDoc, operation, req }) => {
  if (operation !== 'update' || !previousDoc) return doc
  const current = doc as unknown as AnyDocument
  const previous = previousDoc as unknown as AnyDocument
  if (!publicPromptContentChanged(current, previous)) return doc
  const promptID = relationIDs([doc])[0]
  if (promptID === undefined) throw new DomainValidationError('PROMPT_ID_MISSING', 'A persisted PromptItem is missing its ID.')
  await reopenApprovedReviews(req, promptID, 'Target content changed; review must be repeated.')
  return doc
}

/**
 * Related evidence and review changes cannot leave an already-public PromptItem
 * readable. The resulting published → rights_hold transition is itself audited
 * by `appendWorkflowEvent` in the same request transaction.
 */
const revokePublishedPrompts = async ({
  req,
  where,
  reason,
}: {
  req: HookRequest
  where: Where
  reason: string
}): Promise<void> => {
  while (true) {
    const result = await req.payload.find({
      collection: 'promptItems',
      where: { and: [{ workflowState: { equals: 'published' } }, where] },
      limit: 100,
      overrideAccess: true,
      req,
    })
    if (result.docs.length === 0) return
    for (const prompt of result.docs) {
      const promptID = relationIDs([prompt])[0]
      if (promptID === undefined) throw new DomainValidationError('PROMPT_ID_MISSING', 'A persisted PromptItem is missing its ID.')
      await reopenApprovedReviews(req, promptID, reason)
      await req.payload.update({
        collection: 'promptItems',
        id: promptID,
        data: { workflowState: 'rights_hold', workflowReason: reason },
        context: { ...req.context, workflowReason: reason },
        overrideAccess: true,
        req,
      })
    }
  }
}

/** Evidence changes invalidate reviews even when the PromptItem has not yet been published. */
const reopenReviewsForRelatedPrompts = async (req: HookRequest, where: Where, reason: string): Promise<void> => {
  const prompts = await req.payload.find({
    collection: 'promptItems',
    where,
    limit: 0,
    pagination: false,
    overrideAccess: true,
    req,
  })
  for (const prompt of prompts.docs) {
    const promptID = relationIDs([prompt])[0]
    if (promptID === undefined) throw new DomainValidationError('PROMPT_ID_MISSING', 'A persisted PromptItem is missing its ID.')
    await reopenApprovedReviews(req, promptID, reason)
  }
}

export const revokeForSourceEvidenceChange: CollectionAfterChangeHook = async ({ doc, previousDoc, req, operation }) => {
  const source = doc as AnyDocument
  const previous = previousDoc as AnyDocument | undefined
  const sourceID = relationIDs([source])[0]
  const publicSourceChanged =
    source.availability !== previous?.availability ||
    source.rightsState !== previous?.rightsState ||
    source.publicAttributionApproved !== previous?.publicAttributionApproved ||
    !sameValue(source.publicAttribution, previous?.publicAttribution)
  if (
    operation === 'update' &&
    publicSourceChanged
  ) {
    if (sourceID === undefined) throw new DomainValidationError('SOURCE_ID_MISSING', 'A persisted SourcePost is missing its ID.')
    const where = { sources: { contains: sourceID } }
    const reason = 'Source availability or rights changed.'
    await reopenReviewsForRelatedPrompts(req, where, reason)
    await revokePublishedPrompts({ req, where, reason })
  }
  return doc
}

export const revokeForMediaEvidenceChange: CollectionAfterChangeHook = async ({ doc, previousDoc, req, operation }) => {
  const media = doc as AnyDocument
  const previous = previousDoc as AnyDocument | undefined
  const mediaID = relationIDs([media])[0]
  const publicMediaChanged =
    media.publicDecision !== previous?.publicDecision ||
    media.rightsReviewState !== previous?.rightsReviewState ||
    media.moderationState !== previous?.moderationState ||
    media.publicURL !== previous?.publicURL ||
    media.publicChecksum !== previous?.publicChecksum ||
    !sameValue(media.altText, previous?.altText)
  if (
    operation === 'update' &&
    publicMediaChanged
  ) {
    if (mediaID === undefined) throw new DomainValidationError('MEDIA_ID_MISSING', 'A persisted MediaAsset is missing its ID.')
    const where = { gallery: { contains: mediaID } }
    const reason = 'Public media safety changed.'
    await reopenReviewsForRelatedPrompts(req, where, reason)
    await revokePublishedPrompts({ req, where, reason })
  }
  return doc
}

export const revokeForReviewChange: CollectionAfterChangeHook = async ({ doc, previousDoc, req }) => {
  const review = doc as AnyDocument
  const previous = previousDoc as AnyDocument | undefined
  if (review.state !== 'approved' && review.state !== previous?.state && review.promptItem) {
    const promptID = relationIDs([review.promptItem])[0]
    if (promptID === undefined) throw new DomainValidationError('REVIEW_PROMPT_ID_MISSING', 'A ReviewCase has no valid PromptItem relation.')
    await revokePublishedPrompts({ req, where: { id: { equals: promptID } }, reason: 'A required review is no longer approved.' })
  }
  return doc
}
