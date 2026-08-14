import type { CollectionConfig } from 'payload'

import { noOne, staffOnly } from '@/access'

/** Non-secret X entitlement/rate-limit observations used to make runs fail closed. */
export const XCapabilityProbes: CollectionConfig = {
  slug: 'xCapabilityProbes',
  admin: { useAsTitle: 'checkedAt', defaultColumns: ['checkedAt', 'credentialPresent', 'recentSearch', 'fullArchive'] },
  access: { create: noOne, read: staffOnly, update: noOne, delete: noOne },
  fields: [
    { name: 'checkedAt', type: 'date', required: true, index: true },
    { name: 'configurationFingerprint', type: 'text', required: true },
    { name: 'credentialPresent', type: 'checkbox', required: true },
    { name: 'recentSearch', type: 'select', required: true, options: ['available', 'unavailable', 'unknown'] },
    { name: 'fullArchive', type: 'select', required: true, options: ['available', 'unavailable', 'unknown'] },
    { name: 'rateLimit', type: 'json' },
  ],
}
