import { createHash } from 'node:crypto'

/** Server-only X API configuration; no caller receives the token back. */
export interface XApiServerConfig {
  readonly bearerToken: string
  readonly configurationFingerprint: string
  readonly credentialVersion: string
}

export const X_BEARER_TOKEN_ENV = 'X_BEARER_TOKEN'
export const X_CREDENTIAL_VERSION_ENV = 'X_CREDENTIAL_VERSION'

export type EnvironmentValues = Readonly<Record<string, string | undefined>>

function configError(message: string): never {
  throw new Error(`Invalid X API server configuration: ${message}`)
}

/**
 * Reads only the runtime environment. This module must never be imported by a
 * client component or serialized into a public Payload document.
 */
export function loadXApiServerConfig(source: EnvironmentValues = process.env): XApiServerConfig {
  const bearerToken = source[X_BEARER_TOKEN_ENV]?.trim()
  const credentialVersion = source[X_CREDENTIAL_VERSION_ENV]?.trim()
  if (!bearerToken) configError(`${X_BEARER_TOKEN_ENV} is required`)
  if (bearerToken.length < 20) configError(`${X_BEARER_TOKEN_ENV} is too short`)
  if (!credentialVersion) configError(`${X_CREDENTIAL_VERSION_ENV} is required`)
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/.test(credentialVersion)) {
    configError(`${X_CREDENTIAL_VERSION_ENV} must be a non-secret version label`)
  }

  return {
    bearerToken,
    credentialVersion,
    // Hash only the operator-supplied non-secret generation label. Never hash
    // the bearer itself into logs or operational documents.
    configurationFingerprint: createHash('sha256').update(`x-api-v2:${credentialVersion}`).digest('hex').slice(0, 16),
  }
}
