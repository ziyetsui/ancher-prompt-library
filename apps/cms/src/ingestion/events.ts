import type { XRemovalEvent, XRemovalRepository } from './types'

/**
 * Applies source availability facts conservatively. A public item is held
 * before one idempotent targeted removal release is requested.
 */
export async function applyXRemovalEvent(
  repository: XRemovalRepository,
  event: XRemovalEvent,
): Promise<readonly string[]> {
  const promptItemIds = await repository.findPublicItemsByExternalPostId(event.externalPostId)
  for (const promptItemId of promptItemIds) {
    await repository.holdPublicItem({
      externalPostId: event.externalPostId,
      promptItemId,
      reason: event.reason,
    })
  }
  if (promptItemIds.length > 0) {
    await repository.requestTargetedRemovalRelease({
      externalPostId: event.externalPostId,
      promptItemIds,
      reason: event.reason,
    })
  }
  return promptItemIds
}
