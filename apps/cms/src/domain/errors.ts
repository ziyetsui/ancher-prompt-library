/** Error with a stable code suitable for Payload validation responses and audits. */
export class DomainValidationError extends Error {
  readonly code: string

  constructor(code: string, message: string) {
    super(message)
    this.name = 'DomainValidationError'
    this.code = code
  }
}

export const fail = (code: string, message: string): never => {
  throw new DomainValidationError(code, message)
}
