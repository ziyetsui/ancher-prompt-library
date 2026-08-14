import { describe, expect, it } from 'vitest'

import { canonicalEnglishRevisionHash, type CanonicalEnglishFields, type TranslationStatus } from '../src/services/localization'
import {
  DeterministicFakeTranslationProvider,
  TRANSLATION_PROVIDER_ERROR,
  TRANSLATION_PROVIDER_NOT_CONFIGURED,
  runTranslationTask,
  type TranslationAuditEvent,
  type TranslationMutationContext,
  type TranslationRepository,
  type TranslationWorkItem,
} from '../src/services/translation'

class MemoryTranslationRepository implements TranslationRepository {
  readonly audit: TranslationAuditEvent[] = []
  readonly items = new Map<string, TranslationWorkItem>()

  constructor(item: TranslationWorkItem) {
    this.items.set(item.id, structuredClone(item))
  }

  async getPromptItem(id: string): Promise<TranslationWorkItem | null> {
    const item = this.items.get(id)
    return item ? structuredClone(item) : null
  }

  async updatePromptItem(
    id: string,
    patch: Pick<TranslationWorkItem, 'localized' | 'translationStatus' | 'canonicalEnglishRevisionHash'>,
    _context: TranslationMutationContext,
  ): Promise<TranslationWorkItem> {
    const prior = this.items.get(id)
    if (!prior) throw new Error('missing item')
    const next = { ...prior, ...structuredClone(patch) }
    this.items.set(id, next)
    return structuredClone(next)
  }

  async appendAudit(event: TranslationAuditEvent): Promise<void> {
    this.audit.push(event)
  }
}

const english: CanonicalEnglishFields = {
  canonicalPrompt: 'slow camera pan across a coffee cup',
  summary: 'A warm product-film composition',
  title: 'Coffee product film',
}

const request = (hash: string) => ({
  actor: 'service-user',
  approvedEnglishRevisionHash: hash,
  correlationId: 'corr-translation-1',
  promptItemId: 'prompt-1',
  reason: 'English editorial approved',
  targetLocale: 'ja' as const,
})

const item = (): TranslationWorkItem => ({ id: 'prompt-1', localized: { en: english }, translationStatus: [] })

describe('translation task', () => {
  it('fails closed and records a blocked status when no provider is configured', async () => {
    const repository = new MemoryTranslationRepository(item())
    const hash = canonicalEnglishRevisionHash(english)
    const result = await runTranslationTask(repository, request(hash), undefined)

    expect(result).toMatchObject({ errorCode: TRANSLATION_PROVIDER_NOT_CONFIGURED, outcome: 'blocked' })
    expect((await repository.getPromptItem('prompt-1'))?.translationStatus).toMatchObject([
      { lastError: TRANSLATION_PROVIDER_NOT_CONFIGURED, locale: 'ja', sourceHash: hash, state: 'blocked' },
    ])
  })

  it('uses the deterministic fake only when explicitly injected and writes a machine draft', async () => {
    const repository = new MemoryTranslationRepository(item())
    const hash = canonicalEnglishRevisionHash(english)
    const result = await runTranslationTask(repository, request(hash), new DeterministicFakeTranslationProvider())

    expect(result.outcome).toBe('machine_draft')
    expect((await repository.getPromptItem('prompt-1'))?.localized.ja).toMatchObject({ title: '[ja] Coffee product film' })
  })

  it('stores a provider failure without exposing the provider exception', async () => {
    const repository = new MemoryTranslationRepository(item())
    const hash = canonicalEnglishRevisionHash(english)
    const result = await runTranslationTask(repository, request(hash), {
      async translate() {
        throw new Error('provider secret must never reach a content record')
      },
    })

    expect(result).toMatchObject({ errorCode: TRANSLATION_PROVIDER_ERROR, outcome: 'blocked' })
    expect((await repository.getPromptItem('prompt-1'))?.translationStatus).toMatchObject([
      { lastError: TRANSLATION_PROVIDER_ERROR, locale: 'ja', state: 'blocked' },
    ])
  })

  it('does not overwrite a newer reviewed locale when an old task returns', async () => {
    const repository = new MemoryTranslationRepository(item())
    const oldHash = canonicalEnglishRevisionHash(english)
    const newerEnglish = { ...english, title: 'Coffee product film, revised' }
    const newerHash = canonicalEnglishRevisionHash(newerEnglish)
    const provider = {
      async translate() {
        const current = await repository.getPromptItem('prompt-1')
        if (!current) throw new Error('missing item')
        repository.items.set('prompt-1', {
          ...current,
          canonicalEnglishRevisionHash: newerHash,
          localized: { ...current.localized, en: newerEnglish, ja: { title: '新しいレビュー済みの訳' } },
          translationStatus: [
            { locale: 'ja', qaScore: 1, reviewedAt: '2026-08-14T00:00:00.000Z', reviewer: 'reviewer-1', sourceHash: newerHash, state: 'ready' },
          ] satisfies TranslationStatus[],
        })
        return new DeterministicFakeTranslationProvider().translate({
          english,
          idempotencyKey: 'old',
          promptItemId: 'prompt-1',
          sourceHash: oldHash,
          targetLocale: 'ja',
        })
      },
    }

    const result = await runTranslationTask(repository, request(oldHash), provider)
    const current = await repository.getPromptItem('prompt-1')
    expect(result.outcome).toBe('stale')
    expect(current?.translationStatus?.[0]).toMatchObject({ sourceHash: newerHash, state: 'ready' })
    expect(current?.localized.ja).toEqual({ title: '新しいレビュー済みの訳' })
  })
})
