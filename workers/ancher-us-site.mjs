/**
 * Public Ancher edge shell.
 *
 * Static files are served exclusively through the Workers Static Assets binding.
 * The Worker adds release provenance and keeps www canonical without ever
 * connecting to Payload, PostgreSQL, or source-provider credentials.
 */

import { RELEASE_ID } from './release-id.mjs';

const CANONICAL_HOST = 'ancher.us';
const WWW_HOST = `www.${CANONICAL_HOST}`;
const LOCAL_RELEASE = 'local-unversioned';

function releaseId() {
  const candidate = RELEASE_ID;

  return typeof candidate === 'string' && /^[0-9a-f]{7,40}$/i.test(candidate)
    ? candidate
    : LOCAL_RELEASE;
}

function responseWithRelease(response, release) {
  const headers = new Headers(response.headers);

  headers.set('X-Ancher-Release', release);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

  return new Response(response.body, {
    headers,
    status: response.status,
    statusText: response.statusText,
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.hostname.toLowerCase() === WWW_HOST) {
      url.protocol = 'https:';
      url.hostname = CANONICAL_HOST;
      url.port = '';

      return responseWithRelease(Response.redirect(url.toString(), 301), releaseId());
    }

    const response = await env.ASSETS.fetch(request);
    return responseWithRelease(response, releaseId());
  },
};
