import type { CollectionConfig } from 'payload'

import { noOne, serviceOnly } from '@/access'

/** Lease rows provide a PostgreSQL-backed cross-process run lock. */
export const XOperationalLocks: CollectionConfig = {
  slug: 'xOperationalLocks',
  admin: { hidden: true },
  access: { create: noOne, read: serviceOnly, update: noOne, delete: noOne },
  fields: [
    { name: 'lockKey', type: 'text', required: true, unique: true, index: true },
    { name: 'token', type: 'text', required: true },
    { name: 'expiresAt', type: 'date', required: true, index: true },
  ],
}
