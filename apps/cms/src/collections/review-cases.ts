import type { CollectionConfig } from 'payload'

import { editorialWrite, reviewerWrite, staffOnly, versionReviewRead } from '@/access'
import { REVIEW_STATES, REVIEW_TYPES, SUPPORTED_LOCALES } from '@/domain'
import { denySelfApproval, requireTranslationReviewLocale, revokeForReviewChange, stampReviewSubmitter, stampReviewTargetRevisions } from '@/hooks'

export const ReviewCases: CollectionConfig = {
  slug: 'reviewCases',
  admin: { useAsTitle: 'reviewType', defaultColumns: ['reviewType', 'state', 'promptItem', 'assignee', 'reviewer'] },
  access: { create: editorialWrite, read: staffOnly, readVersions: versionReviewRead, update: reviewerWrite, delete: () => false, unlock: reviewerWrite },
  versions: { drafts: { autosave: { interval: 8000 }, schedulePublish: true }, maxPerDoc: 30 },
  hooks: { beforeChange: [stampReviewSubmitter, stampReviewTargetRevisions, requireTranslationReviewLocale, denySelfApproval], afterChange: [revokeForReviewChange] },
  fields: [
    { name: 'promptItem', type: 'relationship', relationTo: 'promptItems', required: true },
    { name: 'reviewType', type: 'select', required: true, options: [...REVIEW_TYPES] },
    {
      name: 'targetLocale',
      type: 'select',
      options: SUPPORTED_LOCALES.filter((locale) => locale !== 'en'),
      admin: { condition: (_, siblingData) => siblingData?.reviewType === 'translation' },
    },
    { name: 'state', type: 'select', required: true, defaultValue: 'open', options: [...REVIEW_STATES] },
    { name: 'assignee', type: 'relationship', relationTo: 'users' },
    { name: 'submittedBy', type: 'relationship', relationTo: 'users', required: true },
    { name: 'checklist', type: 'json', required: true },
    { name: 'evidenceLinks', type: 'json' },
    { name: 'comments', type: 'textarea' },
    { name: 'decision', type: 'select', options: ['approved', 'rejected', 'reopen'] },
    { name: 'reviewer', type: 'relationship', relationTo: 'users' },
    { name: 'reviewedAt', type: 'date' },
    // These values are server-stamped by `stampReviewTargetRevisions`, not trusted from client input.
    { name: 'targetCanonicalRevisionHash', type: 'text', index: true, access: { update: () => false } },
    { name: 'targetSourcePublicRevisionHash', type: 'text', access: { update: () => false } },
    { name: 'targetMediaPublicChecksums', type: 'json', access: { update: () => false } },
    { name: 'policyVersion', type: 'text', required: true, defaultValue: 'm2a-cms-v1' },
    { name: 'slaDueAt', type: 'date' },
    { name: 'escalationReason', type: 'textarea' },
  ],
}
