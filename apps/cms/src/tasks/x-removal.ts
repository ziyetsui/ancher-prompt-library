import type { TaskConfig } from 'payload'

import { applyXRemovalEvent, type XRemovalReason } from '../ingestion'
import { createPayloadXRemovalRepository } from './x-repository'

type RemovalTaskShape = {
  input: { externalPostID: string; reason: XRemovalReason }
  output: { affectedPromptItems: number; outcome: 'handled' }
}

/**
 * Private compliance-stream/revalidation hand-off. It relies on the existing
 * evidence hook to place published items on rights hold before writing the
 * idempotent removal-release request. Jobs without a service/admin actor fail
 * rather than bypassing the workflow audit trail.
 */
const xRemovalTask = {
  concurrency: ({ input }) => `x-removal:${input.externalPostID}:${input.reason}`,
  handler: async ({ input, req }) => {
    if (!req.user) {
      const serviceUsers = await req.payload.find({
        collection: 'users',
        limit: 1,
        overrideAccess: true,
        req,
        where: { and: [{ active: { equals: true } }, { role: { equals: 'service' } }] },
      })
      const serviceUser = serviceUsers.docs[0]
      if (!serviceUser) throw new Error('X removal requires one active service user for workflow audit attribution')
      req.user = { ...serviceUser, collection: 'users' }
    }
    const affected = await applyXRemovalEvent(
      createPayloadXRemovalRepository(req.payload, req),
      { externalPostId: input.externalPostID, reason: input.reason },
    )
    return { output: { affectedPromptItems: affected.length, outcome: 'handled' } }
  },
  inputSchema: [
    { name: 'externalPostID', required: true, type: 'text' },
    { name: 'reason', required: true, type: 'text' },
  ],
  outputSchema: [
    { name: 'affectedPromptItems', required: true, type: 'number' },
    { name: 'outcome', required: true, type: 'text' },
  ],
  retries: 0,
  slug: 'x-removal-event',
} satisfies TaskConfig<RemovalTaskShape>

export const xRemovalTasks = [xRemovalTask]
