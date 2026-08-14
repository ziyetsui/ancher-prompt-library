import type { CollectionConfig } from 'payload'

import { noOne, serviceOnly, staffOnly } from '@/access'
import { POLICY_VERSION, WORKFLOW_STATES } from '@/domain'

export const WorkflowEvents: CollectionConfig = {
  slug: 'workflowEvents',
  admin: { useAsTitle: 'correlationID', defaultColumns: ['promptItem', 'previousState', 'nextState', 'actor', 'occurredAt'] },
  access: { create: serviceOnly, read: staffOnly, update: noOne, delete: noOne },
  fields: [
    { name: 'promptItem', type: 'relationship', relationTo: 'promptItems', required: true, index: true },
    { name: 'previousState', type: 'select', required: true, options: [...WORKFLOW_STATES] },
    { name: 'nextState', type: 'select', required: true, options: [...WORKFLOW_STATES] },
    { name: 'actor', type: 'relationship', relationTo: 'users', required: true },
    { name: 'reason', type: 'textarea', required: true },
    { name: 'correlationID', type: 'text', required: true, index: true },
    { name: 'revisionHash', type: 'text', required: true, index: true },
    { name: 'policyVersion', type: 'text', required: true, defaultValue: POLICY_VERSION },
    { name: 'occurredAt', type: 'date', required: true },
    { name: 'eventType', type: 'select', defaultValue: 'workflow_transition', options: ['workflow_transition', 'prompt_item_restored'] },
    { name: 'restoredFromVersion', type: 'text' },
  ],
}
