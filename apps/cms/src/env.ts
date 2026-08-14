/** Server-only runtime configuration for the Payload application. */
export type ServerEnv = Readonly<{
  databaseUri: string
  payloadSecret: string
  serverUrl: string
}>

const minimumSecretLength = 32
let cachedEnv: ServerEnv | undefined

function configurationError(message: string): never {
  throw new Error(`Invalid CMS server configuration: ${message}`)
}

function requiredValue(source: NodeJS.ProcessEnv, name: string): string {
  const value = source[name]?.trim()

  if (!value) {
    return configurationError(`${name} is required`)
  }

  return value
}

function validateUrl(value: string, name: string, allowedProtocols?: ReadonlySet<string>): string {
  let parsed: URL

  try {
    parsed = new URL(value)
  } catch {
    return configurationError(`${name} must be an absolute URL`)
  }

  if (allowedProtocols && !allowedProtocols.has(parsed.protocol)) {
    return configurationError(`${name} must use ${[...allowedProtocols].join(' or ')}`)
  }

  return parsed.toString()
}

/**
 * Validates configuration at the server boundary. Keeping this explicit makes a
 * missing database or secret fail at initialization instead of on a content write.
 */
export function validateServerEnv(source: NodeJS.ProcessEnv = process.env): ServerEnv {
  const databaseUri = validateUrl(
    requiredValue(source, 'DATABASE_URI'),
    'DATABASE_URI',
    new Set(['postgres:', 'postgresql:']),
  )
  const payloadSecret = requiredValue(source, 'PAYLOAD_SECRET')
  const serverUrl = validateUrl(requiredValue(source, 'SERVER_URL'), 'SERVER_URL')

  if (payloadSecret.length < minimumSecretLength) {
    return configurationError(`PAYLOAD_SECRET must be at least ${minimumSecretLength} characters`)
  }

  return { databaseUri, payloadSecret, serverUrl }
}

/** Returns the once-validated process configuration for server-only callers. */
export function getServerEnv(): ServerEnv {
  cachedEnv ??= validateServerEnv()
  return cachedEnv
}
