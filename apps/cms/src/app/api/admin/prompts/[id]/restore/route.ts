import config from '@payload-config'
import { createLocalReq, getPayload } from 'payload'
import { NextRequest, NextResponse } from 'next/server'

import { restorePayloadPromptItemAsNewDraft } from '@/services/payload-restore-repository'
import { RestoreError } from '@/services/restore-prompt-item'
import { hasRole } from '@/access'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

interface RouteContext {
  params: Promise<{ id: string }>
}

/** Admin-only recovery entry point used by the editorial UI or operations API. */
export async function POST(request: NextRequest, context: RouteContext) {
  const payload = await getPayload({ config })
  const authentication = await payload.auth({ headers: request.headers })
  const user = authentication.user
  if (!user || user.collection !== 'users' || !hasRole({ req: { user } }, 'admin')) {
    return NextResponse.json({ code: 'restore_admin_required' }, { status: 403 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ code: 'invalid_json' }, { status: 400 })
  }
  const sourceVersionId = stringField(body, 'sourceVersionId')
  const reason = stringField(body, 'reason')
  if (!sourceVersionId || !reason) {
    return NextResponse.json(
      { code: 'restore_source_version_and_reason_required' },
      { status: 400 },
    )
  }

  try {
    const { id } = await context.params
    const req = await createLocalReq({ user }, payload)
    const result = await restorePayloadPromptItemAsNewDraft(payload, req, {
      actor: String(user.id),
      correlationId: request.headers.get('x-correlation-id') ?? crypto.randomUUID(),
      promptItemId: id,
      reason,
      sourceVersionId,
    })
    return NextResponse.json({
      promptItemId: result.promptItem.id,
      reopenedReviewCaseIds: result.reopenedReviewCaseIds,
      restoredFromVersion: sourceVersionId,
      status: 'draft',
      workflowState: 'review_required',
    })
  } catch (error) {
    if (error instanceof RestoreError) {
      return NextResponse.json({ code: error.code }, { status: 404 })
    }
    return NextResponse.json({ code: 'restore_failed' }, { status: 500 })
  }
}

function stringField(value: unknown, field: string): string | undefined {
  if (!value || typeof value !== 'object' || !(field in value)) return undefined
  const candidate = (value as Record<string, unknown>)[field]
  return typeof candidate === 'string' && candidate.trim().length > 0 ? candidate.trim() : undefined
}
