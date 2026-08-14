import config from '@payload-config'
import { getPayload } from 'payload'
import { NextRequest, NextResponse } from 'next/server'

import { isSupportedLocale } from '@/services/localization'
import { readPublicPromptLocaleByID } from '@/services/public-locale-read'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

interface RouteContext {
  params: Promise<{ id: string }>
}

/**
 * Public locale-safe read path. Payload's automatic fallback is disabled here
 * so clients always receive requestedLocale/contentLocale/fallbackLocale.
 */
export async function GET(request: NextRequest, context: RouteContext) {
  const requestedLocale = request.nextUrl.searchParams.get('locale') ?? 'en'
  if (!isSupportedLocale(requestedLocale)) {
    return NextResponse.json(
      { code: 'unsupported_locale', requestedLocale },
      { status: 400 },
    )
  }

  try {
    const { id } = await context.params
    const payload = await getPayload({ config })
    const result = await readPublicPromptLocaleByID(payload, id, requestedLocale)
    return NextResponse.json(result)
  } catch (error) {
    const status = isNotFound(error) ? 404 : 500
    return NextResponse.json(
      { code: status === 404 ? 'prompt_not_found' : 'public_prompt_read_failed' },
      { status },
    )
  }
}

function isNotFound(error: unknown): boolean {
  return Boolean(
    error &&
      typeof error === 'object' &&
      'status' in error &&
      (error as { status?: unknown }).status === 404,
  )
}
