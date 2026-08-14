/** The locales deliberately supported by the editorial backend. */
export const SUPPORTED_LOCALES = ['en', 'zh-CN', 'ja', 'ko', 'es', 'fr', 'de', 'pt-BR', 'ar'] as const

export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number]

export const USER_ROLES = ['admin', 'editor', 'reviewer', 'translator', 'analyst', 'service'] as const
export type UserRole = (typeof USER_ROLES)[number]

export const WORKFLOW_STATES = [
  'draft',
  'review_required',
  'approved',
  'published',
  'rights_hold',
  'rejected',
  'withdrawn',
] as const
export type WorkflowState = (typeof WORKFLOW_STATES)[number]

export const REVIEW_TYPES = [
  'source_attribution',
  'rights_media',
  'safety',
  'model_identity',
  'english_editorial',
  'reconstructed_prompt',
  'translation',
  'publish',
  'takedown_revalidation',
] as const
export type ReviewType = (typeof REVIEW_TYPES)[number]

export const REVIEW_STATES = ['open', 'in_review', 'approved', 'rejected', 'reopened', 'blocked'] as const
export type ReviewState = (typeof REVIEW_STATES)[number]

export const TRANSLATION_STATES = [
  'not_requested',
  'queued',
  'machine_draft',
  'human_review',
  'ready',
  'blocked',
  'stale',
] as const
export type TranslationState = (typeof TRANSLATION_STATES)[number]

export const POLICY_VERSION = 'm2a-cms-v1'
