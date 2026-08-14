import { describe, expect, it } from 'vitest'

import {
  XApiV2Adapter,
  compileXApiQuery,
  loadXApiServerConfig,
  validateXApiQuery,
} from '../../src/ingestion'

const now = new Date('2026-08-15T12:00:00.000Z')
const config = loadXApiServerConfig({ X_BEARER_TOKEN: 'x'.repeat(32), X_CREDENTIAL_VERSION: 'prod-2026-08' })

describe('X API query contract', () => {
  it('rejects browser-only metric operators and compiles API metric equivalents', () => {
    expect(() => validateXApiQuery('seedance min_faves:100')).toThrow('web-only')
    expect(() => validateXApiQuery('kling min_retweets:10')).toThrow('web-only')
    expect(compileXApiQuery('seedance prompt', { minLikes: 100, minReposts: 10 })).toBe(
      'seedance prompt min_likes:100 min_reposts:10',
    )
  })

  it('requires a server-only bearer value without putting it in the error', () => {
    expect(() => loadXApiServerConfig({})).toThrow('X_BEARER_TOKEN is required')
    expect(() => loadXApiServerConfig({ X_BEARER_TOKEN: 'secret-value' })).toThrow('too short')
    expect(() => loadXApiServerConfig({ X_BEARER_TOKEN: 'x'.repeat(32) })).toThrow('X_CREDENTIAL_VERSION is required')
  })

  it('fingerprints only the non-secret credential generation label', () => {
    const first = loadXApiServerConfig({ X_BEARER_TOKEN: 'a'.repeat(32), X_CREDENTIAL_VERSION: 'generation-1' })
    const rotatedSecret = loadXApiServerConfig({ X_BEARER_TOKEN: 'b'.repeat(32), X_CREDENTIAL_VERSION: 'generation-1' })
    const rotatedGeneration = loadXApiServerConfig({ X_BEARER_TOKEN: 'b'.repeat(32), X_CREDENTIAL_VERSION: 'generation-2' })
    expect(first.configurationFingerprint).toBe(rotatedSecret.configurationFingerprint)
    expect(first.configurationFingerprint).not.toBe(rotatedGeneration.configurationFingerprint)
    expect(first.configurationFingerprint).not.toContain('a'.repeat(8))
  })
})

describe('X API v2 adapter', () => {
  it('uses required API v2 fields and expansions with a bounded recent window', async () => {
    let requested: URL | undefined
    let authorization: string | null = null
    const adapter = new XApiV2Adapter(
      config,
      async (input, init) => {
        requested = new URL(String(input))
        authorization = new Headers(init?.headers).get('authorization')
        return new Response(JSON.stringify({
          data: [{
            attachments: { media_keys: ['m1'] },
            author_id: 'a1',
            conversation_id: 'thread-1',
            created_at: '2026-08-15T11:01:00.000Z',
            id: 't1',
            lang: 'en',
            public_metrics: { like_count: 7, retweet_count: 2 },
            referenced_tweets: [{ id: 'quoted-1', type: 'quoted' }],
            text: 'prompt text',
          }],
          includes: {
            media: [{
              alt_text: 'A generated product scene',
              height: 768,
              media_key: 'm1',
              preview_image_url: 'https://pbs.twimg.com/preview.jpg',
              type: 'photo',
              url: 'https://pbs.twimg.com/source.jpg',
              width: 1024,
            }],
            users: [{
              id: 'a1',
              name: 'Prompt Author',
              profile_image_url: 'https://pbs.twimg.com/avatar.jpg',
              username: 'promptauthor',
              verified: true,
            }],
          },
          meta: { newest_id: 't1', oldest_id: 't1', result_count: 1 },
        }), { headers: { 'content-type': 'application/json', 'x-rate-limit-limit': '300' } })
      },
      () => now,
    )
    const result = await adapter.searchPage({
      endpoint: 'recent',
      query: 'seedance prompt min_likes:20',
      window: { end: '2026-08-15T11:59:00.000Z', start: '2026-08-15T11:00:00.000Z' },
    })

    expect(result.kind).toBe('success')
    expect(requested?.pathname).toBe('/2/tweets/search/recent')
    expect(requested?.searchParams.get('tweet.fields')).toContain('public_metrics')
    expect(requested?.searchParams.get('expansions')).toContain('attachments.media_keys')
    expect(requested?.searchParams.get('user.fields')).toContain('username')
    expect(requested?.searchParams.get('media.fields')).toContain('alt_text')
    expect(authorization).toBe(`Bearer ${'x'.repeat(32)}`)
    if (result.kind !== 'success') throw new Error('expected success')
    expect(result.posts[0]).toMatchObject({
      author: { displayName: 'Prompt Author', externalAuthorId: 'a1', handle: 'promptauthor', verified: true },
      conversationId: 'thread-1',
      externalPostId: 't1',
      metrics: { likeCount: 7, repostCount: 2 },
      referencedPosts: [{ externalPostId: 'quoted-1', relationType: 'quoted' }],
    })
    expect(result.posts[0]?.media[0]).toMatchObject({
      altText: 'A generated product scene',
      height: 768,
      mediaKey: 'm1',
      previewUrl: 'https://pbs.twimg.com/preview.jpg',
      sourceUrl: 'https://pbs.twimg.com/source.jpg',
      width: 1024,
    })
  })

  it('records Retry-After on 429 and refuses a window older than seven days', async () => {
    const adapter = new XApiV2Adapter(
      config,
      async () => new Response('', { status: 429, headers: { 'retry-after': '120', 'x-rate-limit-remaining': '0' } }),
      () => now,
    )
    const result = await adapter.searchPage({
      endpoint: 'recent',
      query: 'prompt',
      window: { end: '2026-08-15T11:00:00.000Z', start: '2026-08-15T10:00:00.000Z' },
    })
    expect(result.kind).toBe('rate_limited')
    if (result.kind !== 'rate_limited') throw new Error('expected rate limited')
    expect(Date.parse(result.retryAt)).toBeGreaterThan(Date.parse('2026-08-15T12:02:00.000Z'))
    await expect(adapter.searchPage({
      endpoint: 'recent',
      query: 'prompt',
      window: { end: '2026-08-08T11:00:00.000Z', start: '2026-08-08T10:00:00.000Z' },
    })).rejects.toThrow('older than seven days')
  })

  it('aborts a stalled request far before the ingestion lease and marks it retryable', async () => {
    const adapter = new XApiV2Adapter(
      config,
      async (_input, init) => new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => reject(new Error('aborted')), { once: true })
      }),
      () => now,
      5,
    )
    const result = await adapter.searchPage({
      endpoint: 'recent',
      query: 'prompt',
      window: { end: '2026-08-15T11:00:00.000Z', start: '2026-08-15T10:00:00.000Z' },
    })
    expect(result).toMatchObject({ httpStatus: 0, kind: 'retryable_failure' })
  })

  it('revalidates known IDs with the official lookup endpoint and only then classifies omissions', async () => {
    let requested: URL | undefined
    const adapter = new XApiV2Adapter(
      config,
      async (input) => {
        requested = new URL(String(input))
        return new Response(JSON.stringify({
          data: [{ author_id: 'a1', id: 'present', text: 'still available' }],
          includes: { users: [{ id: 'a1', username: 'author' }] },
        }), { headers: { 'content-type': 'application/json' } })
      },
      () => now,
    )
    const result = await adapter.lookupPosts(['present', 'missing', 'present'])
    expect(requested?.pathname).toBe('/2/tweets')
    expect(requested?.searchParams.get('ids')).toBe('present,missing')
    expect(result.availablePosts[0]).toMatchObject({ author: { handle: 'author' }, externalPostId: 'present' })
    expect(result.unavailablePostIds).toEqual(['missing'])
    expect(result.checkedAt).toBe(now.toISOString())
  })

  it('fails closed when revalidation cannot establish a successful lookup response', async () => {
    const adapter = new XApiV2Adapter(config, async () => new Response('', { status: 503 }), () => now)
    await expect(adapter.lookupPosts(['uncertain'])).rejects.toThrow('lookup_http_503')
  })
})
