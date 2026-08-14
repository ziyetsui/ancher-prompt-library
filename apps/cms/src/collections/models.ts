import type { CollectionConfig } from 'payload'

import { editorialWrite, noOne, publicModelRead, staffOnly, versionReviewRead } from '@/access'
import { SUPPORTED_LOCALES } from '@/domain'

export const Models: CollectionConfig = {
  slug: 'models',
  admin: { useAsTitle: 'canonicalName', defaultColumns: ['canonicalName', 'vendor', 'availability', 'updatedAt'] },
  access: { create: editorialWrite, read: publicModelRead, readVersions: versionReviewRead, update: editorialWrite, delete: noOne, unlock: editorialWrite },
  versions: { drafts: { autosave: { interval: 8000 }, schedulePublish: true }, maxPerDoc: 30 },
  fields: [
    { name: 'canonicalName', type: 'text', required: true },
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
    { name: 'vendor', type: 'text', required: true },
    { name: 'family', type: 'text', required: true },
    { name: 'capabilities', type: 'select', hasMany: true, options: ['image', 'video', '3d', 'text', 'audio', 'agent'] },
    {
      name: 'aliases',
      type: 'array',
      fields: [
        { name: 'value', type: 'text', required: true },
        { name: 'source', type: 'text', required: true },
        { name: 'language', type: 'select', options: [...SUPPORTED_LOCALES] },
        { name: 'confidence', type: 'number', min: 0, max: 1, required: true },
        { name: 'verified', type: 'checkbox', required: true, defaultValue: false },
      ],
    },
    { name: 'officialProductURL', type: 'text' },
    { name: 'releaseDate', type: 'date' },
    { name: 'lastVerifiedAt', type: 'date' },
    { name: 'availability', type: 'select', required: true, defaultValue: 'unverified', options: ['active', 'legacy', 'ending', 'unverified'] },
    { name: 'ingestionQueryGroups', type: 'json', access: { read: staffOnly, update: editorialWrite } },
    { name: 'generatorDestinations', type: 'json', access: { read: staffOnly, update: editorialWrite } },
    { name: 'editorialCaveats', type: 'textarea', localized: true },
    { name: 'supportedPublicLocales', type: 'select', hasMany: true, options: [...SUPPORTED_LOCALES], defaultValue: ['en'] },
  ],
}
