import type { CollectionConfig } from 'payload'

import { adminsOnly, noOne, staffOnly } from '@/access'

/**
 * Private, versioned X API query registry. The API query is deliberately kept
 * server-side: it is operational configuration, not public search-page copy.
 */
export const XQueryRegistry: CollectionConfig = {
  slug: 'xQueryRegistry',
  admin: { useAsTitle: 'registryID', defaultColumns: ['registryID', 'tier', 'requiredCapability', 'active', 'queryVersion'] },
  access: { create: adminsOnly, read: staffOnly, update: noOne, delete: noOne },
  indexes: [{ fields: ['registryID', 'queryVersion'], unique: true }],
  fields: [
    { name: 'registryID', type: 'text', required: true, index: true },
    { name: 'active', type: 'checkbox', required: true, defaultValue: true },
    { name: 'product', type: 'text', required: true },
    { name: 'owner', type: 'text', required: true },
    { name: 'queryVersion', type: 'text', required: true, index: true },
    { name: 'apiQuery', type: 'textarea', required: true, admin: { description: 'X API v2 query only. Browser-only min_faves/min_retweets syntax is rejected by the runner.' } },
    { name: 'requiredCapability', type: 'select', required: true, defaultValue: 'recent', options: ['recent', 'all'] },
    { name: 'tier', type: 'select', required: true, options: ['hot', 'daily', 'integrity'] },
    { name: 'semrushCluster', type: 'text', required: true },
    { name: 'semrushIntent', type: 'text', required: true },
    { name: 'landingTemplate', type: 'text', required: true },
    { name: 'languageFamily', type: 'text', required: true },
    { name: 'canonicalModelIDs', type: 'json', required: true },
    { name: 'unverifiedAliases', type: 'json', required: true },
    { name: 'capabilityTerms', type: 'json', required: true },
    { name: 'outcomeTerms', type: 'json', required: true },
    { name: 'promptTerms', type: 'json', required: true },
    { name: 'interactionThresholds', type: 'json', required: true },
    { name: 'mediaRequired', type: 'checkbox', required: true, defaultValue: false },
    { name: 'validFrom', type: 'date', required: true },
    { name: 'validUntil', type: 'date' },
  ],
}
