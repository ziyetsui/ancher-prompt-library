import config from '@payload-config'
import { getPayload } from 'payload'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/** Readiness verifies both Payload initialization and a live database query. */
export async function GET() {
  try {
    const payload = await getPayload({ config })

    await payload.count({
      collection: 'users',
      overrideAccess: true,
    })

    return NextResponse.json({ status: 'ok' })
  } catch {
    return NextResponse.json({ status: 'unavailable' }, { status: 503 })
  }
}
