import type { CollectionConfig } from 'payload'

import { noOne, staffOnly } from '@/access'

/** Idempotent compliance/revalidation events, kept private with their actions. */
export const XRemovalEvents: CollectionConfig = {
  slug: 'xRemovalEvents',
  admin: { useAsTitle: 'idempotencyKey', defaultColumns: ['externalPostID', 'reason', 'handledAt'] },
  access: { create: noOne, read: staffOnly, update: noOne, delete: noOne },
  fields: [
    { name: 'idempotencyKey', type: 'text', required: true, unique: true, index: true },
    { name: 'externalPostID', type: 'text', required: true, index: true },
    { name: 'reason', type: 'select', required: true, options: ['delete', 'protected', 'withheld', 'drop', 'revalidation_failed'] },
    { name: 'affectedPromptItemIDs', type: 'json', required: true },
    { name: 'handledAt', type: 'date', required: true },
    { name: 'releaseRequestedAt', type: 'date' },
  ],
}
