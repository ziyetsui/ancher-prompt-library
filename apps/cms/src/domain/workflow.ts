import type { WorkflowState } from './constants'
import { fail } from './errors'

const TRANSITIONS: Readonly<Record<WorkflowState, readonly WorkflowState[]>> = {
  draft: ['review_required', 'rejected'],
  review_required: ['approved', 'rights_hold', 'rejected', 'draft'],
  approved: ['published', 'review_required', 'rights_hold', 'rejected'],
  published: ['review_required', 'rights_hold', 'withdrawn'],
  rights_hold: ['review_required', 'withdrawn', 'rejected'],
  rejected: ['draft', 'review_required'],
  withdrawn: ['review_required'],
}

export const isLegalWorkflowTransition = (from: WorkflowState, to: WorkflowState): boolean =>
  from === to || TRANSITIONS[from].includes(to)

export const assertLegalWorkflowTransition = (from: WorkflowState, to: WorkflowState): void => {
  if (!isLegalWorkflowTransition(from, to)) {
    fail('WORKFLOW_TRANSITION_INVALID', `Cannot transition PromptItem from ${from} to ${to}.`)
  }
}

export const isPublicWorkflowState = (state: unknown): state is 'published' => state === 'published'
