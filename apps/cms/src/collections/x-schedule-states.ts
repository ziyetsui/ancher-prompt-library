import type { CollectionConfig } from 'payload'

import { noOne, staffOnly } from '@/access'

/** Durable schedule authority; cron wakes do not themselves define completed windows. */
export const XScheduleStates: CollectionConfig = {
  slug: 'xScheduleStates',
  admin: { useAsTitle: 'job', defaultColumns: ['job', 'nextDueAt', 'lastOutcome', 'candidateBudget'] },
  access: { create: noOne, read: staffOnly, update: noOne, delete: noOne },
  fields: [
    { name: 'job', type: 'select', required: true, unique: true, options: ['discoverHot', 'dailyCuration', 'integritySweep'] },
    { name: 'nextDueAt', type: 'date', required: true, index: true },
    { name: 'candidateBudget', type: 'number', required: true, defaultValue: 1000, min: 1, max: 1000 },
    { name: 'lastOutcome', type: 'text' },
    { name: 'lastRunAt', type: 'date' },
  ],
}
