/**
 * The CMS fixture seed is intentionally insert-only.  It cannot delete or reset
 * data, and production-like environments require a two-part explicit opt-in.
 */
export const CONTROLLED_SEED_CONFIRMATION = 'seed-controlled-fixtures'

export interface ControlledSeedOptions {
  confirmation: string
  environment?: string
  /** Required in addition to ANCHER_ALLOW_CONTROLLED_SEED outside test. */
  allowNonTestData?: boolean
}

export interface ControlledFixture {
  key: string
  title: string
  sourceExternalId: string
}

export interface ControlledSeedRepository {
  /** Must atomically insert only when this controlled fixture key does not exist. */
  insertFixtureIfAbsent(fixture: ControlledFixture): Promise<'inserted' | 'existing'>
}

export const CONTROLLED_FIXTURES: readonly ControlledFixture[] = [
  { key: 'm2a-cms-fixture-001', sourceExternalId: 'fixture-source-001', title: 'Controlled fixture — coffee product film' },
  { key: 'm2a-cms-fixture-002', sourceExternalId: 'fixture-source-002', title: 'Controlled fixture — editorial landing page' },
]

export function assertControlledSeedPermission(options: ControlledSeedOptions): void {
  if (options.confirmation !== CONTROLLED_SEED_CONFIRMATION) {
    throw new ControlledSeedError('seed_confirmation_required')
  }
  const environment = options.environment ?? process.env.NODE_ENV
  if (environment === 'test') return
  if (!options.allowNonTestData || process.env.ANCHER_ALLOW_CONTROLLED_SEED !== 'true') {
    throw new ControlledSeedError('non_test_seed_not_authorized')
  }
}

export async function seedControlledFixtures(
  repository: ControlledSeedRepository,
  options: ControlledSeedOptions,
): Promise<{ inserted: number; existing: number }> {
  assertControlledSeedPermission(options)
  let inserted = 0
  let existing = 0
  for (const fixture of CONTROLLED_FIXTURES) {
    if ((await repository.insertFixtureIfAbsent(fixture)) === 'inserted') inserted += 1
    else existing += 1
  }
  return { existing, inserted }
}

export class ControlledSeedError extends Error {
  constructor(readonly code: 'seed_confirmation_required' | 'non_test_seed_not_authorized') {
    super(code)
    this.name = 'ControlledSeedError'
  }
}
