import type { CollectionConfig } from 'payload'

import { noOne, staffOnly } from '@/access'

/** Private run ledger; cursors and request hashes never enter public projections. */
export const XDiscoveryRuns: CollectionConfig = {
  slug: 'xDiscoveryRuns',
  admin: { useAsTitle: 'idempotencyKey', defaultColumns: ['queryID', 'windowStart', 'outcome', 'candidateCount', 'retryAt'] },
  access: { create: noOne, read: staffOnly, update: noOne, delete: noOne },
  fields: [
    { name: 'idempotencyKey', type: 'text', required: true, unique: true, index: true },
    { name: 'queryRegistry', type: 'relationship', relationTo: 'xQueryRegistry' as never },
    { name: 'queryID', type: 'text', required: true, index: true },
    { name: 'queryVersion', type: 'text', required: true },
    { name: 'endpoint', type: 'select', required: true, options: ['recent', 'all'] },
    { name: 'windowStart', type: 'date', required: true, index: true },
    { name: 'windowEnd', type: 'date', required: true, index: true },
    { name: 'requestHash', type: 'text', required: true },
    { name: 'apiQuerySnapshot', type: 'textarea', required: true, access: { read: staffOnly, update: noOne } },
    { name: 'querySnapshotHash', type: 'text', required: true, index: true },
    { name: 'nextCursor', type: 'textarea', access: { read: staffOnly, update: noOne } },
    { name: 'nextPageOrdinal', type: 'number', required: true, defaultValue: 0 },
    { name: 'outcome', type: 'select', options: ['completed', 'completed_budgeted', 'blocked_capability', 'blocked_auth', 'rate_limited', 'partial_retryable', 'failed_terminal'] },
    { name: 'candidateCount', type: 'number', required: true, defaultValue: 0 },
    { name: 'completedWatermark', type: 'text' },
    { name: 'retryAt', type: 'date' },
  ],
}
