import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/** Process liveness deliberately does not depend on PostgreSQL. */
export function GET() {
  return NextResponse.json({ status: 'ok' })
}
