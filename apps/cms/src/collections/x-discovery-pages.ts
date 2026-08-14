import type { CollectionConfig } from 'payload'

import { noOne, staffOnly } from '@/access'

/** One immutable cursor/page record for every successful X API response. */
export const XDiscoveryPages: CollectionConfig = {
  slug: 'xDiscoveryPages',
  admin: { useAsTitle: 'requestHash', defaultColumns: ['run', 'ordinal', 'resultCount', 'receivedAt'] },
  access: { create: noOne, read: staffOnly, update: noOne, delete: noOne },
  indexes: [{ fields: ['run', 'ordinal'], unique: true }],
  fields: [
    { name: 'run', type: 'relationship', relationTo: 'xDiscoveryRuns' as never, required: true, index: true },
    { name: 'ordinal', type: 'number', required: true },
    { name: 'cursor', type: 'textarea' },
    { name: 'nextCursor', type: 'textarea' },
    { name: 'newestID', type: 'text' },
    { name: 'oldestID', type: 'text' },
    { name: 'requestHash', type: 'text', required: true, index: true },
    { name: 'resultCount', type: 'number', required: true },
    { name: 'rateLimit', type: 'json', required: true },
    { name: 'receivedAt', type: 'date', required: true },
  ],
}
