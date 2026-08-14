import { MediaAssets } from './media-assets'
import { Models } from './models'
import { PromptItems } from './prompt-items'
import { ReviewCases } from './review-cases'
import { SourcePosts } from './source-posts'
import { TaxonomyTerms } from './taxonomy-terms'
import { Users } from './users'
import { WorkflowEvents } from './workflow-events'
import { XCapabilityProbes } from './x-capability-probes'
import { XDiscoveryPages } from './x-discovery-pages'
import { XDiscoveryRuns } from './x-discovery-runs'
import { XOperationalLocks } from './x-operational-locks'
import { XQueryRegistry } from './x-query-registry'
import { XRemovalEvents } from './x-removal-events'
import { XScheduleStates } from './x-schedule-states'

export {
  MediaAssets, Models, PromptItems, ReviewCases, SourcePosts, TaxonomyTerms, Users, WorkflowEvents,
  XCapabilityProbes, XDiscoveryPages, XDiscoveryRuns, XOperationalLocks, XQueryRegistry, XRemovalEvents, XScheduleStates,
}

export const collections = [
  Users, Models, TaxonomyTerms, SourcePosts, MediaAssets, PromptItems, ReviewCases, WorkflowEvents,
  XQueryRegistry, XDiscoveryRuns, XDiscoveryPages, XScheduleStates, XCapabilityProbes, XOperationalLocks, XRemovalEvents,
]
