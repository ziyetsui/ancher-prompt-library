import worker from '../../workers/ancher-us-site.mjs';

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const assetResponse = new Response('<!doctype html><title>Ancher</title>', {
  headers: { 'content-type': 'text/html; charset=UTF-8' },
});
const env = {
  ASSETS: {
    async fetch() {
      return assetResponse;
    },
  },
};

const canonicalResponse = await worker.fetch(new Request('https://ancher.us/library'), env);
assert(canonicalResponse.status === 200, 'canonical asset response must preserve status');
assert(canonicalResponse.headers.get('X-Ancher-Release') === 'local-unversioned', 'canonical response must carry local release fallback');
assert(canonicalResponse.headers.get('X-Content-Type-Options') === 'nosniff', 'canonical response must set nosniff');

const wwwResponse = await worker.fetch(new Request('https://www.ancher.us/library?q=video'), env);
assert(wwwResponse.status === 301, 'www must permanently redirect');
assert(wwwResponse.headers.get('location') === 'https://ancher.us/library?q=video', 'www redirect must preserve path and query');
assert(wwwResponse.headers.get('X-Ancher-Release') === 'local-unversioned', 'www redirect must carry release provenance');

console.log('Worker behavior tests passed');
