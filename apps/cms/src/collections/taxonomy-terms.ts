import type { CollectionConfig } from 'payload'

import { editorialWrite, noOne, publicTaxonomyRead, versionReviewRead } from '@/access'

export const TaxonomyTerms: CollectionConfig = {
  slug: 'taxonomyTerms',
  admin: { useAsTitle: 'slug', defaultColumns: ['slug', 'kind', 'lifecycleState', 'sortPriority'] },
  access: { create: editorialWrite, read: publicTaxonomyRead, readVersions: versionReviewRead, update: editorialWrite, delete: noOne, unlock: editorialWrite },
  versions: { drafts: { autosave: { interval: 8000 }, schedulePublish: true }, maxPerDoc: 30 },
  fields: [
    {
      name: 'kind',
      type: 'select',
      required: true,
      options: ['outcome', 'productionCategory', 'medium', 'promptTask', 'audience', 'industry', 'channel', 'style', 'subject', 'format', 'language', 'trend'],
    },
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
    { name: 'label', type: 'text', required: true, localized: true },
    { name: 'description', type: 'textarea', localized: true },
    { name: 'parent', type: 'relationship', relationTo: 'taxonomyTerms' },
    { name: 'aliases', type: 'text', hasMany: true },
    { name: 'sortPriority', type: 'number', required: true, defaultValue: 0 },
    { name: 'lifecycleState', type: 'select', required: true, defaultValue: 'active', options: ['active', 'deprecated', 'hidden'] },
    { name: 'queryTerms', type: 'json', admin: { description: 'Per-locale discovery terms; never a public editorial label.' } },
  ],
}
