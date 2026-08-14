import { postgresAdapter } from '@payloadcms/db-postgres'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { buildConfig } from 'payload'

import { collections } from './collections'
import { getServerEnv } from './env'
import { translationTasks, xDiscoveryTasks, xRemovalTasks } from './tasks'
import { hasRole } from './access'

const env = getServerEnv()
const configDir = path.dirname(fileURLToPath(import.meta.url))

export default buildConfig({
  admin: {
    user: 'users',
    importMap: {
      baseDir: configDir,
    },
  },
  collections,
  db: postgresAdapter({
    migrationDir: path.join(configDir, 'migrations'),
    pool: {
      connectionString: env.databaseUri,
    },
    // Schema changes are applied through reviewed, explicit Payload migrations.
    // Runtime schema push is intentionally disabled in every environment.
    push: false,
  }),
  jobs: {
    // Payload's Node worker consumes the scheduled X wake-up tasks. The tasks
    // themselves still consult PostgreSQL nextDueAt, so a delayed worker is a
    // catch-up rather than a skipped collection period.
    autoRun: [{ allQueues: true, cron: '0 * * * * *' }],
    access: {
      cancel: ({ req }) => hasRole({ req }, 'admin'),
      queue: ({ req }) => hasRole({ req }, 'admin', 'service'),
      run: ({ req }) => hasRole({ req }, 'admin', 'service'),
    },
    enableConcurrencyControl: true,
    tasks: [...translationTasks, ...xDiscoveryTasks, ...xRemovalTasks],
  },
  localization: {
    locales: [
      { code: 'en', label: 'English' },
      { code: 'zh-CN', label: 'Chinese (Simplified)' },
      { code: 'ja', label: 'Japanese' },
      { code: 'ko', label: 'Korean' },
      { code: 'es', label: 'Spanish' },
      { code: 'fr', label: 'French' },
      { code: 'de', label: 'German' },
      { code: 'pt-BR', label: 'Portuguese (Brazil)' },
      { code: 'ar', label: 'Arabic', rtl: true },
    ],
    defaultLocale: 'en',
    fallback: true,
  },
  secret: env.payloadSecret,
  serverURL: env.serverUrl,
  typescript: {
    outputFile: path.join(configDir, 'payload-types.ts'),
  },
})
