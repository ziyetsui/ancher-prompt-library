import { describe, expect, it } from 'vitest'

import {
  CONTROLLED_SEED_CONFIRMATION,
  seedControlledFixtures,
} from '../src/seed/controlled'
import {
  restorePromptItemAsNewDraft,
  type RestoreRepository,
  type RestorablePromptItem,
} from '../src/services/restore-prompt-item'

describe('restore as a new draft', () => {
  it('keeps history, stales mismatched locales, and reopens required reviews', async () => {
    const source: RestorablePromptItem = {
      id: 'prompt-1',
      localized: { en: { title: 'Older English title' } },
      translationStatus: [{ locale: 'fr', sourceHash: 'old-translation-hash', state: 'ready' }],
    }
    const reopened: string[] = []
    const events: unknown[] = []
    const repository: RestoreRepository = {
      async appendWorkflowEvent(event) {
        events.push(event)
      },
      async createDraftFromVersion(_id, _versionId, _source, patch) {
        return { ...source, ...patch, id: 'prompt-1' }
      },
      async findReviewCases() {
        return [
          { id: 'review-english', promptItemId: 'prompt-1', state: 'approved', type: 'english_editorial' },
          { id: 'review-publish', promptItemId: 'prompt-1', state: 'approved', type: 'publish' },
          { id: 'review-rights', promptItemId: 'prompt-1', state: 'approved', type: 'rights_media' },
        ]
      },
      async getPromptItem() {
        return { ...source, id: 'prompt-1' }
      },
      async getPromptItemVersion() {
        return { id: 'version-14', version: source }
      },
      async reopenReviewCase(id) {
        reopened.push(id)
      },
    }

    const result = await restorePromptItemAsNewDraft(repository, {
      actor: 'admin-1',
      correlationId: 'restore-1',
      promptItemId: 'prompt-1',
      reason: 'Recover approved editorial revision',
      sourceVersionId: 'version-14',
    })
    expect(result.promptItem).toMatchObject({ _status: 'draft', restoredFromVersion: 'version-14' })
    expect(result.promptItem.translationStatus).toMatchObject([{ locale: 'fr', state: 'stale' }])
    expect(reopened).toEqual(['review-english', 'review-publish'])
    expect(events).toHaveLength(1)
  })
})

describe('controlled seed', () => {
  it('is repeatable and insert-only in test', async () => {
    const keys = new Set<string>()
    const repository = {
      async insertFixtureIfAbsent(fixture: { key: string }) {
        if (keys.has(fixture.key)) return 'existing' as const
        keys.add(fixture.key)
        return 'inserted' as const
      },
    }
    const options = { confirmation: CONTROLLED_SEED_CONFIRMATION, environment: 'test' }
    await expect(seedControlledFixtures(repository, options)).resolves.toEqual({ existing: 0, inserted: 2 })
    await expect(seedControlledFixtures(repository, options)).resolves.toEqual({ existing: 2, inserted: 0 })
  })

  it('rejects non-test writes without both explicit confirmations', async () => {
    await expect(
      seedControlledFixtures({ async insertFixtureIfAbsent() { return 'existing' as const } }, { confirmation: CONTROLLED_SEED_CONFIRMATION, environment: 'production' }),
    ).rejects.toMatchObject({ code: 'non_test_seed_not_authorized' })
  })
})
