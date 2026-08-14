# Survey: X API-first ingestion for Ancher

Status: Done · Owner: Product research · Date: 2026-08-15 · Sources checked: 2026-08-15

## Research question

How should Ancher turn the Semrush-to-X discovery playbook into a dependable,
multilingual and rights-aware production intake without using browser automation
or Computer Use as its production collector?

## Decision

Use the official X API v2 as the only production acquisition path for X posts.
Computer Use may be used by a human for one-off UX/reference verification, but
it must not supply a crawler cursor, source-of-record fields, or a scheduled
job result. A run that cannot use the authorized API enters a visible blocked
state; it does not silently fall back to HTML parsing or an interactive
session.

The read-only adapter uses an app-only Bearer token. X documents this mode as
appropriate for public-data reads, including post search; it is app-scoped and
rate-limited per endpoint. Store the token only in the server/runtime secret
store—never in a browser bundle, CMS record, job log, GitHub Action output or
public repository. [X app-only authentication](https://docs.x.com/fundamentals/authentication/oauth-2-0/application-only) and [X credential guidance](https://docs.x.com/x-api/getting-started/getting-access)

## API capability contract

| Need | Contract | Product consequence |
| --- | --- | --- |
| Fresh discovery | `GET /2/tweets/search/recent`, last seven days, up to 100 posts per page | The six-hour hot lane is the default live collector. |
| 30/180-day research windows | `GET /2/tweets/search/all` only when the project capability probe confirms pay-per-use or Enterprise archive access | Do not schedule a 30- or 180-day crawl on a recent-only credential. Put the lane in `blocked_capability` with the reason recorded. |
| Query text | API query syntax plus `start_time` inclusive and `end_time` exclusive, in UTC | Store logical-window boundaries and query-registry version with each run. |
| Pagination | Persist each response `next_token`; replay same immutable request shape until no next token or page budget ends | A crash resumes the exact window without skipping or double-counting posts. |
| Heat signals | Request public metrics; unknown values remain `null` | Rankings are snapshots, not live social claims. |
| Removals | Use the compliance stream if the enabled plan grants it; otherwise run a bounded revalidation sweep and honour lookup/search unavailability immediately | A deleted, protected, withheld, dropped or inaccessible source enters hold/withdrawal before public display. |

Recent Search covers the last seven days, whereas Full-Archive Search reaches
back to 2006 and requires pay-per-use or Enterprise access. Recent Search
supports 100 results per request; Full Archive supports 500. [X Search Posts](https://docs.x.com/x-api/posts/search/introduction)

## Required request profile

For each search page request, the adapter requests the smallest field set that
fulfils the Gallery/detail contract:

```text
endpoint: /2/tweets/search/recent  (or /all only after capability probe)
query: <registry query>
start_time: <windowStart RFC3339 UTC>
end_time: <windowEnd RFC3339 UTC>
max_results: 100 recent / <=500 archive

tweet.fields:
  attachments,author_id,conversation_id,created_at,edit_controls,entities,
  lang,possibly_sensitive,public_metrics,referenced_tweets
expansions:
  author_id,attachments.media_keys,referenced_tweets.id,
  referenced_tweets.id.author_id,referenced_tweets.id.attachments.media_keys
user.fields:
  username,name,profile_image_url,verified,public_metrics
media.fields:
  alt_text,duration_ms,height,media_key,preview_image_url,public_metrics,
  type,url,width
```

`author_id` and `attachments.media_keys` expansions return the related author
and media objects. The documented post fields include language, conversation,
entities, public metrics and sensitivity; media fields include source/preview
URLs, dimensions, duration and alt text. [X search integration guide](https://docs.x.com/x-api/posts/search/integrate/overview), [X fields guide](https://docs.x.com/x-api/fundamentals/fields), [X data dictionary](https://docs.x.com/x-api/fundamentals/data-dictionary/reference)

The adapter preserves media order from `attachments.media_keys`; it does not
assume every source URL is redistributable. The default public-media policy is
link/embed-only until rights review approves a derivative.

## Query registry: Semrush intent translated for the API

Semrush establishes durable demand and intent; X search establishes current
creator evidence. The query registry keeps the two signals distinct so a high
volume keyword never becomes a false claim that Ancher can create the result.

Each registry row records:

```text
id, active, product, semrushCluster, semrushIntent, landingTemplate,
canonicalModelIDs, rawAliases, capabilityTerms, outcomeTerms, promptSignals,
languageFamily, apiQuery, timeTier, minLikes, minReposts, mediaRequirement,
queryVersion, validFrom, validUntil, owner, enabledByCapability
```

API translations must use API operators, not the web-search spellings from
older operational notes. In particular, use `min_likes:` and `min_reposts:`;
`min_faves:` and `min_retweets:` are web-only names and X documents that they
are rejected by the API. Use `has:media`, `has:images`, `has:video_link`,
`-is:retweet`, `-is:reply`, `lang:`, `from:`, `url:` and boolean grouping only
as supported by the API operator reference. [X Search Operators](https://docs.x.com/x-api/posts/search/integrate/operators)

Examples (illustrative registry entries, not hard-coded source truth):

```text
"product ad" (prompt OR workflow) has:media -is:retweet min_likes:50
("landing page" OR "web design") (prompt OR breakdown) has:images -is:retweet
("Seedance 2.0" OR Seedance2) (prompt OR workflow) has:video_link -is:retweet
("TikTok Shop" OR "UGC ad") (prompt OR workflow) has:media -is:retweet
```

Run two language passes per cluster: first a global, no-`lang:` query; then
localized prompt/craft vocabulary for `zh-CN`, `ja`, `ko`, `es`, `pt`, `fr`,
and `de`. Original post text and detected `lang` are immutable evidence;
English is the canonical editorial display copy, never a replacement for the
source. Small-language lanes use cohort-relative thresholds rather than only
English absolute-like counts.

### Landing-route implication (for the SEO implementation owner)

| Semrush intent / evidence cluster | Indexable landing template | Example route contract | Publication threshold |
| --- | --- | --- | --- |
| Model + prompt | model hub | `/models/:model` | governed model, >=10 reviewed prompts or a noindex bootstrap state |
| Scenario/outcome + medium | scenario collection | `/scenarios/:scenario/:medium` | >=10 deduped, reproducible, reviewed items |
| Prompt pack / recurring workflow | curated pack | `/plays/:slug` | >=3 ordered reviewed items and a written editorial thesis |
| One source-backed reusable prompt | canonical detail | `/prompts/:slug` | source URL, English review, rights decision, prompt provenance |
| Model × scenario opportunity | programmatic cross-index | `/models/:model/:scenario` | only when enough approved inventory; otherwise redirect/filter, never make thin pages |
| Result/tool intent | tool landing | `/tools/:tool` | current generation destination or a clear non-generation fallback |

The collection page may hold a canonical `semrushCluster` and representative
query-run evidence, but it must not publish raw query text, tokens, cursor
values, or unreviewed source content.

## Run algorithm and recovery

1. The scheduler selects a due logical window and obtains a PostgreSQL advisory
   lock on `x:queryID:registryVersion:windowStart:windowEnd`.
2. It performs a capability preflight once per job: valid server-side token,
   approved Project/App, allowed endpoint, remaining quota, and archive access
   if the lane needs more than seven days. Secrets are neither emitted nor
   persisted with the result.
3. It sends the first immutable request, writes only a redacted request hash and
   the raw response to private retention-controlled storage, then captures
   `meta.newest_id`, `meta.oldest_id`, result count and rate-limit headers.
4. It persists `next_token` before asking for the following page. It uses the
   same query/window and, for polling, the first page's `newest_id` as the next
   completed watermark only after every page is terminal.
5. It upserts `(source='x', externalPostID)`, appends a metrics snapshot and
   resolves quote/reply/root ancestry. It never promotes a repost or translated
   copy merely because it is new.
6. It ends as `completed`, `completed_budgeted`, `blocked_capability`,
   `blocked_auth`, `rate_limited`, `partial_retryable`, or `failed_terminal`.
   Only completed forms advance the durable due cursor; retryable forms retain
   the same idempotency key and resume cursor.

X documents that recent-search `next_token` values are reusable and that pages
arrive in reverse chronological order; its polling guidance keeps the first
page's newest ID as the next interval watermark. [X search pagination](https://docs.x.com/x-api/posts/search/integrate/paginate)

Read the returned `x-rate-limit-limit`, `x-rate-limit-remaining`, and
`x-rate-limit-reset` headers every request. On 429, stop the source circuit,
store only these non-secret facts and wait until reset plus jitter; never busy
loop or use a browser fallback. Published limits are an upper bound, not the
configured budget: the current documented Recent Search table lists 450
app-only requests per 15 minutes and at most 100 results per request. [X rate limits](https://docs.x.com/x-api/fundamentals/rate-limits)

## Retention, compliance and observability

- Store an immutable, access-controlled source evidence snapshot and a
  sanitized response hash; ordinary logs contain IDs, hashes, counts and error
  classifications—not raw post text, media URLs or authorization material.
- On lookup/search unavailability, protected source, explicit takedown or
  compliance event, immediately mark the item `rights_hold`/`withdrawn`, remove
  the public projection in the next removal release, and invalidate affected
  cache keys.
- If the plan exposes the post compliance stream, consume delete, edit,
  withheld and drop/undrop events. X states that compliance streams are
  Enterprise-access functionality and identifies those event types; without it,
  the three-day revalidation sweep is mandatory rather than optional. [X compliance-stream introduction](https://docs.x.com/x-api/compliance/streams/introduction)
- Track query/window completion, page and candidate budgets, responses by HTTP
  class, rate-limit facts, permission failures, cursor age, duplicate ratio,
  hydration completeness, withdrawal SLA and public-release SHA.

## Adopted and avoided patterns

Adopt: API first; explicit access capability probe; registry versioning;
fixed UTC windows; persisted pagination/resume state; public-metric snapshots;
rights hold and source withdrawal; original evidence separated from English and
reconstructed prompts.

Avoid: browser/Computer Use scraping in a scheduled flow; silently treating
the 7-day endpoint as a 30/180-day archive; web-only operator names; embedding
credentials in source/config snapshots; automatic third-party media download;
publishing a search result without source, rights and editorial review.
