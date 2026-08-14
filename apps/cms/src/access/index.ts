import type { Where } from 'payload'

import type { UserRole } from '@/domain'

type Actor = { active?: boolean; id?: string | number; role?: UserRole } | null | undefined
// Keep the callback input broad enough for generated and pre-generated Payload
// user types; authorization claims are narrowed only after the runtime check.
type AccessArgs = { req: { user?: unknown } }

const actor = ({ req }: AccessArgs): Actor =>
  req.user && typeof req.user === 'object' ? (req.user as Actor) : undefined
export const roleOf = (request: AccessArgs): UserRole | undefined => actor(request)?.role
export const actorID = (request: AccessArgs): string | number | undefined => actor(request)?.id
export const hasRole = (request: AccessArgs, ...roles: UserRole[]): boolean => {
  const current = actor(request)
  return Boolean(current?.active === true && current.role && roles.includes(current.role))
}

export const adminsOnly = (args: AccessArgs): boolean => hasRole(args, 'admin')
export const staffOnly = (args: AccessArgs): boolean => hasRole(args, 'admin', 'editor', 'reviewer', 'translator', 'analyst', 'service')
export const editorialWrite = (args: AccessArgs): boolean => hasRole(args, 'admin', 'editor', 'service')
export const evidenceGovernanceWrite = (args: AccessArgs): boolean => hasRole(args, 'admin', 'service')
/** Translator writes are admitted here, then narrowed to an assigned locale by a server hook. */
export const promptItemWrite = (args: AccessArgs): boolean => hasRole(args, 'admin', 'editor', 'translator', 'service')
export const reviewerWrite = (args: AccessArgs): boolean => hasRole(args, 'admin', 'reviewer', 'service')
export const versionReviewRead = (args: AccessArgs): boolean => hasRole(args, 'admin', 'reviewer')
export const serviceOnly = (args: AccessArgs): boolean => hasRole(args, 'service')
export const noOne = (): boolean => false

/**
 * Database predicate for anonymous public reads. `publicEligible` is calculated
 * synchronously by the publish guard and hidden from non-staff API responses.
 */
/**
 * Native collection reads are staff-only. Anonymous prompt reads use the
 * locale-aware `/api/public/prompts/:id` projection so fallback metadata can
 * never be lost by Payload's generic REST serializer.
 */
export const publicPromptRead = (args: AccessArgs): boolean => staffOnly(args)

export const publicTaxonomyRead = (args: AccessArgs): boolean | Where =>
  staffOnly(args) ? true : { lifecycleState: { equals: 'active' } }

export const publicModelRead = (args: AccessArgs): boolean | Where =>
  staffOnly(args) ? true : { availability: { not_equals: 'unverified' } }

export const publicMediaRead = (args: AccessArgs): boolean | Where =>
  staffOnly(args)
    ? true
    : {
        and: [
          { publicDecision: { in: ['allowed', 'link_only'] } },
          { rightsReviewState: { equals: 'approved' } },
          { moderationState: { equals: 'approved' } },
        ],
      }

/** Public source reads are deliberately limited to the curated attribution projection. */
export const publicSourceRead = (args: AccessArgs): boolean | Where =>
  staffOnly(args)
    ? true
    : {
        and: [
          { publicAttributionApproved: { equals: true } },
          { availability: { equals: 'available' } },
          { rightsState: { in: ['allowed', 'link_only'] } },
        ],
      }

export const rawEvidenceRead = (args: AccessArgs): boolean => hasRole(args, 'admin', 'editor', 'reviewer', 'service')
export const protectedEvidenceWrite = (args: AccessArgs): boolean => hasRole(args, 'admin', 'service')

/** Translators can only alter a document assigned to them; field-level checks live in hooks. */
export const assignedTranslatorWrite = (args: AccessArgs): boolean => hasRole(args, 'admin', 'translator')
