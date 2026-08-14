---
title: Ancher Prompt Library — Ingestion, Editorial State, Payload CMS, and Open-Source Sync Specification
status: implementation-ready-m2a-cms
owner: ziye
created: 2026-08-14
updated: 2026-08-15
default_locale: en
feature: ingestion-cms-open-source-sync
---

# Ancher Prompt Library — Ingestion, Editorial State, Payload CMS, and Open-Source Sync Specification

## 1. Purpose

This specification defines how Ancher continuously discovers AI prompt content, preserves source evidence, enriches and reviews it, manages English-first multilingual content in Payload CMS, exports an approved public projection to GitHub, and updates the frontend from a versioned release without synchronization loops.

It answers five implementation questions:

1. What should be searched, how often and in which languages?
2. Which source, media, prompt, metric and taxonomy fields are required?
3. How does an item move from discovery to public release or withdrawal?
4. Which system is authoritative at each stage?
5. How can the repository remain open while secrets, raw responses, rights evidence and unreviewed content stay private?

## 2. Research decisions incorporated

- [AI model, X prompt and production taxonomy survey](../../docs/research/survey-ai-models-prompt-taxonomy.md).
- [Payload multilingual prompt CMS survey](../../docs/research/survey-payload-multilingual-prompt-cms.md).
- [GitHub-first open-source sync survey](../../docs/research/survey-github-open-source-sync.md).
- [YouMind reference-site survey](../../docs/semrush-x/survey-youmind-prompt-library.md).
- [X API-first ingestion survey](../../docs/research/survey-x-api-ingestion.md).

The following decisions are binding for M2 and production planning:

1. Payload/PostgreSQL is authoritative for private collection, enrichment, rights and editorial state.
2. GitHub is authoritative for code, schema and immutable approved public release snapshots.
3. A reviewed data-only pull request is the only normal path from Payload to public Git data.
4. A merged Git commit SHA is the public release ID and the only content event that deploys or revalidates the frontend.
5. Git public data never automatically publishes back into Payload; corrections re-enter as review candidates.
6. The default operational cadence is six-hour discovery, daily curation and a durable three-day integrity sweep.
7. English is the default editorial representation; original language and verbatim source evidence remain immutable.
8. Author-provided, translated and reconstructed prompts are separate fields with separate provenance.
9. Production X collection is API-first: an authorized X API v2 adapter is the only source-of-record collector; Computer Use and browser HTML are not production acquisition fallbacks.

## 3. Scope

### 3.1 In scope

- Governed model registry and aliases.
- Query taxonomy covering models, production categories, monetization outcomes, media, prompt tasks, audience and language.
- Source adapter interface for X and later authorized sources.
- Scheduled discovery, hydration, deduplication, scoring, translation, reconstruction, review and revalidation.
- Original post text, ordered media references and point-in-time engagement snapshots.
- Payload collections, localized fields, versions, drafts, access rules, review cases and jobs.
- English canonical copy and optional localized variants.
- Deterministic approved-content projection to GitHub.
- GitHub Actions schedule, data PR, release manifest and frontend deployment contract.
- Public contribution, correction and takedown intake.
- Audit, idempotency, failure recovery, security and rights boundaries.

### 3.2 Out of scope for M1 prototype

- Live X credentials or a production crawler.
- Automated publication without human rights and editorial review.
- Full-resolution third-party media mirroring.
- Unbounded scraping or a claim of total X coverage.
- Production translation/reconstruction provider procurement.
- A blanket open-data license over third-party source content.

## 4. System architecture

```text
                                      PRIVATE CONTROL PLANE
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                                                                        │
│ Official model sources             Authorized source adapters                          │
│ - canonical names/releases         - X API/provider                                    │
│ - capability/availability          - creator submissions                               │
│           │                         - future approved sources                            │
│           └──────────────┬───────────────────┬───────────────────────────────────────┐   │
│                          ▼                   ▼                                       │   │
│                    Model Registry      SourcePost capture                            │   │
│                          │                   │                                       │   │
│                          └─────────┬─────────┘                                       │   │
│                                    ▼                                                  │   │
│                    dedupe → score → translate → reconstruct                          │   │
│                                    │                                                  │   │
│                         Payload CMS + PostgreSQL                                      │   │
│                     drafts · versions · rights · review                               │   │
│                                    │ approved_for_export revision                     │   │
└────────────────────────────────────┼──────────────────────────────────────────────────┘
                                     ▼
                                 PUBLIC RELEASE PLANE
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ Deterministic exporter → bot branch → schema checks → data-only PR → protected merge   │
│                                                                  │                     │
│                                                        Git SHA release ID               │
│                                                                  ▼                     │
│                                     frontend build/revalidate → CDN → public site       │
│                                                                  │                     │
│                                          SHA acknowledgement only ───────────────┐      │
└─────────────────────────────────────────────────────────────────────────────────┼──────┘
                                                                                  ▼
                                                                    Payload export audit
```

Forbidden arrows:

- Public Git data must not automatically change Payload review or publish state.
- Frontend analytics must not directly edit ranking or editorial fields.
- A fork pull request must not run a workflow with ingestion, CMS or cloud credentials.
- X acquisition must use the official API adapter; no scheduled run may use Computer Use, a logged-in browser session or HTML parsing as a source-of-record fallback.

## 5. Authority and public/private boundary

| Domain | Authority | Public repository? | Rule |
| --- | --- | --- | --- |
| Application code, schemas, docs, workflows | GitHub `main` | Yes | Protected PR merge |
| Canonical models and taxonomy definitions | Payload during editing; approved projection in Git | Approved projection only | Changes need editorial version and export |
| Raw X/API response, cursors and rate-limit headers | Private PostgreSQL/object storage | No | Retention and redaction policy applies |
| Rights evidence, moderation and reviewer notes | Payload/private storage | No | Never export |
| Original source URL, author display and allowed excerpt | Payload then public projection | Yes, after review | Minimize to publication-safe fields |
| Original media | External source or private object storage | Not by default | Export only permitted derivative/embed reference |
| Reconstructed prompt draft/provider trace | Payload/private run records | No | Export only approved prompt, label and confidence |
| Approved public PromptItem | Git `data/public/` projection | Yes | Immutable release history by SHA |
| Frontend cache/search index | Deployment of Git SHA | Yes | No write-back except analytics events |

## 6. Collection strategy

### 6.1 Query axes

Every discovery query combines at least two of the following, and high-priority queries combine three:

```text
(model alias or capability) + (production job/outcome) + (prompt signal) + optional language
```

#### Model lanes

Initial verified priority lanes:

- Seedance 2.0.
- Kling 3.0 family.
- Veo 3.1.
- GPT-Image-1.5 / ChatGPT Images.
- ChatGPT Images 2.0 as a distinct product label pending API mapping.
- Runway Gen-4.5.
- Seedream 5.0 Lite.
- Seed3D 2.0.

`Seedance 2.5` remains a monitored raw alias until verified in a first-party source. `K3` remains ambiguous and must not automatically map to Kling 3.0.

#### Production and outcome lanes

- E-commerce: TikTok Shop, affiliate, UGC ad, DTC, Shopify, Amazon listing, Etsy, product hero, packshot, unboxing, virtual try-on.
- Creator growth: short-form hook, carousel, thumbnail, viral series, faceless channel, newsletter growth, community growth.
- Web/front-end: landing page, SaaS, web app, design system, UI component, Framer, Webflow, Shopify theme, interactive 3D, configurator.
- 3D/spatial: image-to-3D, text-to-3D, product asset, game asset, AR, education visual, digital twin.
- Video/film: storyboard, product film, camera movement, transition, first/last frame, character consistency, cinematic sequence.
- Brand/marketing: campaign creative, pitch, launch kit, performance ad, localized ad, social post.
- Automation/productivity: research, content pipeline, localization, batch generation, structured output, agent workflow.

#### Prompt signals

English: `prompt`, `exact prompt`, `prompt below`, `workflow`, `breakdown`, `JSON prompt`, `how I made`, `copy this`.

Additional language signals:

- Chinese: `提示词`, `工作流`, `同款`, `教程`.
- Japanese: `プロンプト`, `作り方`.
- Korean: `프롬프트`, `워크플로`.
- Spanish: `prompt`, `flujo de trabajo`.
- Portuguese: `prompt`, `tutorial`.
- French: `prompt`, `tutoriel`.

Model names remain canonical strings in every language query; only production and prompt signals are localized.

### 6.2 Coverage tiers

| Tier | Purpose | Candidate rule |
| --- | --- | --- |
| Breaking | New verified model/capability during first 14 days | Capped, manually enabled query group; may run every two hours after quotas are proven |
| Hot | P0 models, money outcomes and web/creator topics from previous 72 hours | Six-hour discovery by default |
| Broad | P1 models, all categories and six language families | Daily rotating schedule |
| Integrity | Long-tail gaps, aliases, source availability, rights and stale public records | Durable every-three-day sweep |

“Full coverage” means every active query in the declared registry received a terminal run result for its logical window. It never means all posts on X were captured.

### 6.3 X API-first adapter contract

`XApiV2Adapter` is the sole production source adapter for X. It calls
`GET /2/tweets/search/recent` for the six-hour Hot lane. Recent Search is a
seven-day source; the 30-day and 180-day Semrush research windows require
`GET /2/tweets/search/all` and are eligible only after a startup capability
probe confirms the account's pay-per-use or Enterprise archive entitlement.
Otherwise those registry rows end `blocked_capability`; they must not be
silently truncated, collected by browser, or represented as complete.

The adapter authenticates with an app-only Bearer token for read-only public
data. The token and any consumer/API keys live only in the deployment secret
manager/runtime environment. `.env` is local-only and ignored by Git; no
credential value, request authorization header, raw response, cursor, or
unredacted media URL may enter Git, browser JavaScript, Payload editorial data,
ordinary logs, GitHub Action output, test fixture, or public projection. The
credential preflight records only credential presence, endpoint capability,
HTTP outcome, rate-limit facts and a non-secret configuration fingerprint.

Each API query registry row stores `id`, `active`, product,
`semrushCluster`, `semrushIntent`, `landingTemplate`, canonical model IDs,
unverified aliases, capability/outcome/prompt terms, language family,
API-ready query text, time tier, interaction thresholds, media requirement,
owner, `queryVersion`, validity interval and required source capability. An
active row is rejected at configuration time if it contains web-only syntax.
In particular API runs use `min_likes:` / `min_reposts:` rather than
`min_faves:` / `min_retweets:`; the latter are browser-search names and are
invalid X API operators.

#### 6.3.1 Fixed request shape

Every discovery request has a single UTC logical window and a stable request
shape for all of its pages:

```text
GET /2/tweets/search/recent  # or /all after capability gate
query=<registry apiQuery>
start_time=<inclusive RFC3339 UTC window start>
end_time=<exclusive RFC3339 UTC window end>
max_results=100 recent / <=500 archive

tweet.fields=attachments,author_id,conversation_id,created_at,edit_controls,
             entities,lang,possibly_sensitive,public_metrics,referenced_tweets
expansions=author_id,attachments.media_keys,referenced_tweets.id,
           referenced_tweets.id.author_id,
           referenced_tweets.id.attachments.media_keys
user.fields=username,name,profile_image_url,verified,public_metrics
media.fields=alt_text,duration_ms,height,media_key,preview_image_url,
             public_metrics,type,url,width
```

The normal global pass has no `lang:` operator. Local discovery passes use
native terms and the API language codes `zh-CN`, `ja`, `ko`, `es`, `pt`, `fr`
and `de`; they are additional evidence lanes, never a replacement for global
discovery. Preserve the returned language and source text exactly. English is
editorial normalization only.

#### 6.3.2 Pagination, cursor and idempotency

The first response's `meta.newest_id`, `meta.oldest_id`, `result_count` and
`next_token` are persisted before the second page is requested. Each subsequent
request retains the immutable query/window and passes the returned token until
there is no token or a declared page budget is reached. For a polling lane, the
completed watermark is the first page's `newest_id`, written only after every
page in that logical window has reached a terminal state. `next_token` and a
redacted request hash are private operational records, not public data.

The discovery idempotency key remains
`x:queryID:registryVersion:windowStart:windowEnd`; page records add the page
ordinal and request hash. Replays resume the persisted next token and may
upsert the same `(source='x', externalPostID)` only. They must never duplicate a
metrics snapshot for the same response hash, move a newer source revision
backward, or create a second PromptItem.

#### 6.3.3 Metrics, media, source relations and removals

`public_metrics` produces a timestamped source snapshot: likes, reposts,
replies, quotes, bookmarks and impressions/views when present. Missing API
values stay `null`. Preserve output-media order from `attachments.media_keys`,
and request media type, dimensions, duration, alt text, preview/source URL and
media public metrics. A referenced post is evidence for quote/reply/thread
analysis; it is not automatically an original, prompt-complete source.

Source media is `link_only` by default. The API response permits Gallery
preview/reference handling but does not itself grant redistribution permission;
only explicit rights review may create an allowed derivative. A protected,
deleted, withheld, dropped, inaccessible or validly challenged source enters
`RIGHTS_HOLD`/`WITHDRAWN` and triggers a targeted public-removal release. When
the enabled X plan includes the post compliance stream, consume its delete,
edit, withheld, drop and undrop events. Without it, the durable integrity sweep
must revalidate every published X source on schedule.

#### 6.3.4 Quotas and terminal outcomes

Store `x-rate-limit-limit`, `x-rate-limit-remaining` and
`x-rate-limit-reset` for every API response. On 429, stop further requests for
the source circuit and retry no earlier than the reset with bounded jitter; do
not poll, rotate credentials, or use an interactive fallback. A run ends as
`completed`, `completed_budgeted`, `blocked_capability`, `blocked_auth`,
`rate_limited`, `partial_retryable`, or `failed_terminal`. Only completed forms
advance the due period; a retryable result retains its exact idempotency key and
cursor. Repeated 401/403/429 states open a circuit breaker and a review alert.

The API capacity envelope is configuration, not a promise. Before live enable,
the capability probe must record the plan's current endpoint limits and source
retention policy. The initial 1,000 candidates/day cap is applied after page
collection and before hydration; it cannot be bypassed by adding more aliases.

## 7. Scheduling model

### 7.1 Default cadence

| Job | Cron eligibility wake-up (UTC) | Durable logical cadence | Purpose |
| --- | --- | --- | --- |
| `discoverHot` | `17 */6 * * *` | Every 6 hours | P0 model/outcome queries, hydrate new candidates |
| `dailyCuration` | `41 2 * * *` | Daily | Full rotation, re-score, dedupe, enrich, review digest |
| `integritySweep` | `23 5 */3 * *` | 72 hours from last completed period | Revalidate sources, aliases, rights, projection drift |
| `exportPublicData` | Event/manual | Within 15 minutes after eligible approval batch | Deterministic projection and data PR |
| `publishWeb` | Push to protected `main` with path filter | Per merged release | Build or revalidate exact Git SHA |

The cron expression is only a wake-up. PostgreSQL stores `nextDueAt`, logical window and terminal result. A delayed or dropped scheduled Action must create a deterministic catch-up run. `*/3` in day-of-month does not define true 72-hour intervals across month boundaries.

### 7.2 Concurrency and quotas

- GitHub Actions `concurrency` prevents overlapping workflow runs but does not replace a durable database advisory lock.
- Lock keys include source, query registry version and logical time window.
- Each source has request, page, candidate and media budgets.
- `Retry-After` is honored when present; X API 429 handling additionally honors the recorded `x-rate-limit-reset` time with bounded jitter.
- Repeated 401/403/429 results open a circuit breaker and a review alert.
- The initial system caps hydrated candidates at 1,000/day and rejects configuration without an explicit storage and provider-spend budget.

## 8. Operational state machine

```text
[DISCOVERED]
      │ source candidate with query/run provenance
      ▼
[CAPTURED] ───────────────► [DUPLICATE]
      │ normalized SourcePost and media references
      ▼
[ENRICHING] ──────────────► [ENRICHMENT_FAILED]
      │ model/taxonomy/English/reconstruction candidates
      ▼
[REVIEW_REQUIRED]
      ├──────────────► [REJECTED]
      ├──────────────► [RIGHTS_HOLD]
      └──────────────► [APPROVED_FOR_EXPORT]
                              │ revision hash H
                              ▼
                        [EXPORT_PENDING(H)]
                           ├──────────► [EXPORT_FAILED]
                           ▼
                      [EXPORTED(Git SHA)]
                           ▼
                        [PUBLIC_LIVE]
                           │ source unavailable / valid takedown
                           ▼
                       [WITHDRAWN]
                           ▼
                  removal PR → [UNPUBLISHED]
```

Every transition appends a workflow event with item ID, previous/new state, actor/service, revision hash, run ID, timestamp, policy version and reason. State fields are not reconstructed from logs, and logs are not overwritten by later transitions.

## 9. Idempotency and deduplication

### 9.1 Source identity

- Database uniqueness: `(source, externalPostID)`.
- Secondary detection: canonical URL hash and normalized quote/repost ancestry.
- Media similarity: SHA-256 for exact files and a perceptual hash for visually similar output.
- Prompt similarity is advisory only and must not merge two distinct source posts automatically.

### 9.2 Job identity

| Operation | Idempotency key |
| --- | --- |
| Discovery window | `source:queryID:registryVersion:windowStart:windowEnd` |
| Source hydration | `source:externalPostID:sourceRevision` |
| English normalization | `promptItemID:sourceHash:editorialMethodVersion` |
| Reconstruction | `promptItemID:orderedMediaHash:methodVersion` |
| Translation | `promptItemID:locale:approvedEnglishRevisionHash` |
| Ranking | `promptItemID:metricsSnapshotHash:scoreVersion` |
| Public export | `publicItemID:revisionHash:projectionSchemaVersion` |

A repeated operation returns or updates the same run record. It must never create a second public item or overwrite a newer approved revision with a stale response.

## 10. Heat ranking

At capture time, store each available counter and the exact observation time. Unknown values remain null.

```text
engagement = likes + 2*reposts + 2*replies + 3*bookmarks
rate       = engagement / max(views, 1)
velocity   = log1p(views) / max(age_hours, 1)^0.35
heat       = 0.45*percentile(log1p(engagement))
           + 0.35*percentile(rate, minimum_views=1,000)
           + 0.20*percentile(velocity)
```

Default `Hot` gate:

- `views >= 5,000` and `engagement >= 50`; or
- editor-approved high-rate exception with `views >= 1,000`, `rate >= 3%` and `engagement >= 30`.

Items with unknown views may be `Featured` after review but receive no numerical heat rank. Ranking stores component values, cohort, window, version and computation time.

## 11. Content model

### 11.1 `Models`

Required fields:

- `id`, canonical name, immutable slug, vendor and family.
- media/capability array.
- aliases with source, language and confidence.
- official product URL, release date and last verified time.
- availability: `active | legacy | ending | unverified`.
- ingestion query groups and generator destinations.
- editorial caveats and supported public locales.

An alias may produce discovery candidates but cannot populate `canonicalModelID` without a verified rule or human decision.

### 11.2 `TaxonomyTerms`

Fields:

- kind: `outcome | productionCategory | medium | promptTask | audience | industry | channel | style | subject | format | language | trend`.
- localized label and description.
- parent relation, immutable slug, aliases, sort priority and lifecycle state.
- optional query terms per language.

Public primary facet limits: one medium, one primary outcome, up to three production/outcome secondary terms and up to five descriptive craft terms.

### 11.3 `SourcePosts`

Audit-first and mostly immutable. Required fields:

- source, external post ID, canonical permalink and relation type.
- author handle, display name, profile URL and permitted avatar reference.
- original language, raw source text, posted/retrieved timestamps.
- thread/root/quote/reply links and prompt-completeness state.
- ordered source media references.
- append-only metric snapshots.
- API evidence: X post/edit-history identifiers, conversation ID, source relation
  types, sensitivity flag, requested-field schema version and sanitized response
  hash.
- source availability, rights state and revalidation time.
- sanitized response hash, parser version and source schema version.

`SourcePosts` do not use Payload editorial versions; changes are append-only evidence or explicit availability corrections.

### 11.4 `MediaAssets`

Required fields:

- origin: `source-embed | permitted-download | creator-upload | derived`.
- original URL and SourcePost relation.
- permission/license basis and rights-review state.
- SHA-256, perceptual hash, MIME type, width, height and duration.
- ordered role: output, reference, before, after, frame, poster or supplemental.
- moderation state and last source check.
- localized alt text and public derivative/embed decision.

Recommended image derivatives: `gallery-2x` 1600×1200, `gallery` 800×600, `thumb` 480×360 and un-cropped `detail` capped at 2400px. Video stores poster and delivery metadata; image resizing is not treated as video transcoding.

### 11.5 `PromptItems`

#### Identity and discovery

- stable ID, English canonical slug, localized title and summary.
- Model relations, taxonomy relations and primary outcome.
- SourcePost relations and ordered gallery.
- current workflow state, `_status`, publish and update timestamps.
- Opportunity Play membership and editorial ordering.

#### Prompt provenance

- `authorPrompt`: verbatim text, source language, exact source span/link, extraction confidence and missing flag.
- `englishPrompt`: approved English title, prompt, negative prompt, parameters, how-to-use, expected result and source revision hash.
- `reconstructedPrompt`: prompt, negative constraints, parameters, rationale, confidence, evidence basis, method version, provider/model/version, ordered input hashes, generated time, reviewer and approval time.
- `translationStatus[]`: locale, state, approved English revision hash, provider/method, QA score, assignee, reviewer and error.

#### Discovery and delivery

- score components, score version and bounded editorial boost.
- generator target, validated structured payload, fallback and last verification time.
- SEO title/description, canonical/noindex state and locale readiness.

### 11.6 `OpportunityPlays`

- title, slug, localized thesis and primary outcome.
- target creator, channel, freshness and selection criteria.
- ordered PromptItem members and editor.
- publish/review state and public counts derived from approved members.

### 11.7 `ReviewCases`

Review types:

- source attribution;
- rights/media;
- safety;
- model identity;
- English editorial;
- reconstructed prompt;
- translation;
- publish;
- takedown/revalidation.

Fields: state, assignee, checklist, evidence links, comments, decision, reviewer/time, policy version, SLA due time and escalation reason. An editor cannot approve their own reconstructed prompt or rights decision.

### 11.8 Operational records

`IngestionRuns`, `EnrichmentRuns`, `RankingSnapshots`, `ExportRuns`, `WorkflowEvents` and `GeneratorClicks` store correlation ID, idempotency key, input scope, cursor, timestamps, counts by result, code/schema versions, error category, retries and relevant hashes. X ingestion runs additionally store endpoint capability, logical window, query-registry version, redacted request hash, page ordinal, newest/oldest IDs, rate-limit facts and one of the declared terminal outcomes. High-volume telemetry can be archived outside Payload after its retention window.

## 12. Reverse-prompt protocol

### 12.1 Decision order

1. Locate an explicit prompt in root post, thread, replies or linked source.
2. If present and attributable, store it verbatim as `authorPrompt`.
3. Translate/normalize only into `englishPrompt`; never overwrite the original.
4. If absent or incomplete, reconstruct from permitted media and visible evidence.
5. Record structured anatomy, confidence, evidence basis, method and input hashes.
6. Require human review before copy, generator hand-off or public export.

### 12.2 Confidence

| Confidence | Rule | Public behavior |
| --- | --- | --- |
| High | Author prompt complete or reconstruction verified through a close reproduction test | Copy/generate allowed after review |
| Medium | Major visual/structural features explained, but exact parameters or references uncertain | Copy allowed with caveat; generator warns adaptation required |
| Low | Insufficient evidence or highly model-specific hidden process | Visible as editorial analysis only; copy/generate disabled by default |

Every inferred public block begins with `Reconstructed Prompt` and an explanation that it is not the creator's original wording.

## 13. English-first multilingual model

### 13.1 Locale policy

Initial locales:

- `en` default.
- `zh-CN`, `ja`, `ko`, `es`, `fr`, `de`, `pt-BR`, `ar` supported as later reviewed variants.

Localized fields:

- PromptItem title, summary, English/reconstructed prompt display variants, how-to-use, expected result and media alt text.
- Opportunity Play and TaxonomyTerm labels/descriptions.

Non-localized evidence:

- raw source text, authorPrompt, source URL/ID, original language, model relations, metrics, rights, hashes and score records.

A Japanese source remains Japanese evidence; English becomes the canonical editorial layer. Other translations derive from the approved English revision and store that revision hash.

### 13.2 Translation states

`not_requested → queued → machine_draft → human_review → ready`, with `blocked` and `stale` branches.

If a requested locale is not ready, the public API may deliberately fall back to English and must not label that text as translated. A changed approved English revision marks dependent locale variants stale.

## 14. Payload CMS configuration

Recommended baseline: Payload 3.88.0, Next.js, PostgreSQL and S3-compatible object storage.

Use:

- localized fields with `defaultLocale: 'en'` and fallback enabled;
- drafts and versions on PromptItems, OpportunityPlays, Models, TaxonomyTerms and ReviewCases;
- a maximum of 30 PromptItem versions initially;
- autosave at an eight-second interval;
- scheduled publish only after application review gates pass;
- upload collections for rights-approved media derivatives;
- operation-, document- and field-level access control;
- Local API for server-side web reads and mutations within transactions;
- REST/GraphQL only for declared external consumers;
- Jobs Queue for ingestion and expensive enrichment.

Keep Payload `_status` for document publication. The application workflow state remains separate. A public read requires:

1. `_status === 'published'`;
2. application state `PUBLIC_LIVE` or export-eligible equivalent;
3. passing attribution, rights, English editorial and prompt provenance reviews;
4. available or explicitly link-only source state;
5. ready target locale or declared English fallback.

## 15. Roles and permissions

| Role | May do | Must not do |
| --- | --- | --- |
| Admin | Policy, users, final publish, workflow repair | Bypass immutable evidence history |
| Editor | Draft English copy, taxonomy and packs | Approve own reconstruction/rights decision |
| Reviewer | Inspect evidence, approve/reject/reopen | Alter raw source snapshot |
| Translator | Edit assigned locale fields | Change English evidence, model or publish state |
| Analyst | Read sanitized scores/runs | Edit content or reviews |
| Service | Run one bounded job with least privilege | Use an interactive superuser token |
| Anonymous | Read approved public projection | Access drafts, reviews, raw source or provider logs |

Publish operations re-check all gates inside a transaction. Long-running provider calls occur after commit in a queued task.

## 16. Open-source repository design

```text
ancher/
├── apps/
│   ├── web/                       public gallery/detail/generator routes
│   └── cms/                       Payload config and bounded job entrypoints
├── packages/
│   ├── content-schema/            public projection schema and validators
│   ├── content-exporter/          deterministic Payload → Git projection
│   ├── source-adapters/           public interfaces and fixture tests
│   ├── ui/                        shared interface components
│   └── config/                    lint, TypeScript and test configuration
├── data/
│   ├── public/
│   │   ├── manifest.json
│   │   ├── prompts/{slug}-{id}.json
│   │   ├── indexes/{facet}/{page}.json
│   │   └── locales/{locale}/
│   └── fixtures/                  invented or redistribution-safe data only
├── docs/
│   ├── ARCHITECTURE.md
│   ├── DATA-POLICY.md
│   └── CONTRIBUTING.md
├── .github/
│   ├── ISSUE_TEMPLATE/
│   ├── workflows/
│   ├── CODEOWNERS
│   └── dependabot.yml
├── LICENSE
├── DATA-LICENSE.md
├── SECURITY.md
└── CODE_OF_CONDUCT.md
```

Recommended code license is Apache-2.0. Ancher-authored documentation or curated prompt prose may use CC BY 4.0 only after contributor agreement and legal review. Third-party media and text retain their original rights and default to attribution/link-only unless redistribution is permitted.

Git and Git LFS are not used for a continuously growing media corpus. Public media derivatives live on a CDN/object store; Git stores only stable URLs, checksums and permission-safe metadata.

## 17. Public projection contract

### 17.1 Manifest

`data/public/manifest.json` contains:

- projection schema version;
- release ID with a pending Git SHA during PR, resolved to the immutable merge SHA after merge;
- generated timestamp;
- approved item and index counts;
- index shard list and hashes;
- locale readiness summary;
- exporter version;
- previous release ID.

### 17.2 Public PromptItem projection

Allowed fields:

- stable ID/slug and approved localized copy.
- display attribution and original permalink.
- public source date and captured-metric snapshot approved for display.
- canonical Model and taxonomy IDs.
- rights-safe media derivative/embed references and checksums.
- author-prompt presence, publication-safe author prompt when allowed.
- approved reconstructed prompt, label, confidence and evidence basis.
- generator destination identifier and validated public payload.
- content hash, item revision and projection schema version.

Forbidden fields include API payloads, credentials, user emails, hidden metrics, storage keys, moderation notes, rights documents, provider requests/responses and full-resolution imported assets.

## 18. Export and release protocol

1. Exporter queries only `APPROVED_FOR_EXPORT` revisions at a stable cursor.
2. It creates deterministic JSON and index shards, normalizes ordering and computes content hashes.
3. Identical output produces no PR.
4. A bot branch writes only `data/public/**` and its manifest.
5. CI validates schema, referential integrity, attribution, rights decisions, forbidden fields, deterministic regeneration, diff budget and URL rules.
6. `CODEOWNERS` requires a data steward; unclear external-media changes require a rights reviewer.
7. Protected merge creates the release SHA.
8. A path-filtered deployment builds or revalidates the frontend from the same SHA.
9. Health checks verify manifest hash, index count and CDN readiness.
10. Payload records `exportedAt` and `exportedGitSHA` only; it does not change review state from the acknowledgement.

Every public response includes or can expose `X-Ancher-Release: <Git SHA>` so a rendered card can be traced to its data release.

## 19. GitHub contribution flow

Issue forms:

- `submit-prompt`.
- `suggest-correction`.
- `request-takedown`.
- `new-model`.
- `security` redirect.

Submission requires source permalink, attribution, language, claimed model, intended category/outcome, media rights/link decision and a declaration that the submitter grants no rights they do not possess.

An issue is an intake record only. A maintainer or bounded service creates a private candidate and relation to the issue; approval and publication still follow Payload review and the export PR.

## 20. Security and compliance controls

- No secrets or write credentials on fork-triggered `pull_request` workflows.
- Never use `pull_request_target` to execute fork code.
- Environment-scoped secrets or OIDC short-lived cloud credentials only.
- Minimal GitHub token permissions per workflow.
- Third-party Actions pinned by full commit SHA.
- Lockfile and frozen installs; dependency review, Dependabot, secret scanning and push protection.
- Source adapter honors authentication, platform terms, robots/access controls, rate limits and removals.
- Media supports `link_only`, `allowed`, `rights_hold`, `withdrawn` and `removed` states.
- Takedown requests create a hold within four hours and a public removal/retraction within 24 hours after validation.
- Provider/model/version and input hashes are recorded for automated translation and reconstruction.

## 21. Error and recovery model

| Failure | Behavior | Recovery |
| --- | --- | --- |
| Schedule delayed/dropped | Logical window remains due | Next wake-up creates deterministic catch-up run |
| Source 429 | Record rate-limit facts, stop within budget | Retry after header with jittered backoff |
| Source auth/permission | Open circuit and operational alert | Manual credential/provider review |
| X archive capability absent | Mark 30/180-day row `blocked_capability`; do not substitute browser/web search | Enable only after API access probe and cost/retention approval |
| X API schema/query validation error | Preserve redacted request fingerprint and fail the registry row | Correct API operator/field contract; rerun same logical window |
| Partial hydration | SourcePost stays incomplete and non-publishable | Resume by source revision/idempotency key |
| Translation/reconstruction error | Store terminal/provider error, no public overwrite | Retry envelope then human fallback |
| Duplicate candidate | Relate run to existing SourcePost | No new PromptItem without editorial decision |
| Export CI failure | No merge, no deployment | Fix Payload revision/exporter and update same PR |
| Frontend deploy failure | Previous Git release stays active | Redeploy exact SHA or revert merge |
| Source withdrawn | Immediate hold, remove/replace media | Removal PR + targeted cache invalidation |
| Payload/Git acknowledgement gap | Release remains public and auditable in Git | Reconciler writes SHA audit fact only |

## 22. Observability

Required metrics and logs:

- schedule due/start/finish lag by job and logical period.
- queries attempted/succeeded/blocked and candidates returned.
- source requests, 429/401/403 rates and remaining quotas.
- candidates hydrated, deduplicated, rejected and awaiting review.
- reconstruction and translation latency, cost, error and review acceptance.
- review queue age by gate and assignee role.
- approvals to export PR latency and merge to public latency.
- release SHA, item counts, manifest/index hash consistency.
- public source revalidation and takedown times.
- generator clicks by release/model/outcome, without using analytics to rewrite editorial score.

Logs use correlation ID, run ID, item ID, source ID and release SHA. Raw source content, prompts subject to rights constraints and provider payloads are excluded from ordinary application logs.

## 23. Functional requirements

- **DATA-FR-001**: Every active query registry entry must produce one terminal run result for each logical window.
- **DATA-FR-002**: Every captured source post must have a unique source/external ID and immutable original permalink.
- **DATA-FR-003**: Every public PromptItem must relate to at least one SourcePost and one governed Model or an explicit model-unknown state.
- **DATA-FR-004**: Raw aliases must not assign a canonical model without a verified mapping or human decision.
- **DATA-FR-005**: Original, English and reconstructed prompt fields must remain distinct through ingestion, CMS, export and rendering.
- **DATA-FR-006**: Every reconstructed prompt must record method version, evidence basis, confidence, input hashes and reviewer state.
- **DATA-FR-007**: Unknown engagement metrics must remain null through scoring and export.
- **DATA-FR-008**: Every ranking result must store components, cohort/window, version and computed time.
- **DATA-FR-009**: Every workflow transition must be append-audited with actor, reason and revision.
- **DATA-FR-010**: Jobs and exports must be replay-safe under their declared idempotency keys.
- **DATA-FR-011**: No PromptItem can reach export eligibility without passing attribution, rights, English editorial and prompt-provenance review.
- **DATA-FR-012**: A Git public projection must exclude every forbidden private field.
- **DATA-FR-013**: Public export must be deterministic; identical approved input produces no diff.
- **DATA-FR-014**: The normal exporter must create/update a data-only PR and must not push to protected `main`.
- **DATA-FR-015**: Only a merged Git release SHA may trigger public content deployment/revalidation.
- **DATA-FR-016**: A Git merge acknowledgement must not alter Payload review or publication state.
- **DATA-FR-017**: English must be present and reviewed for every public item; other locales must declare ready, fallback or stale state.
- **DATA-FR-018**: Source withdrawal must be able to remove a public item and its cache without rebuilding unrelated media.
- **DATA-FR-019**: Scheduled tasks must recover missed logical windows rather than relying on wall-clock cron delivery.
- **DATA-FR-020**: Fork and issue workflows must never receive production ingestion, CMS or cloud secrets.
- **DATA-FR-021**: GitHub community submissions must enter candidate/review state and must never self-publish.
- **DATA-FR-022**: All public items and API responses must be traceable to a projection schema version and Git release SHA.
- **DATA-FR-023**: Production X discovery must use the authorized X API v2 adapter; Computer Use, browser sessions and HTML parsing must not produce a scheduled source-of-record run.
- **DATA-FR-024**: Every X run must record endpoint capability, immutable UTC window, query-registry version, redacted request hash, pagination terminal state and non-secret rate-limit facts.
- **DATA-FR-025**: A recent-search-only credential must not run a 30-day or 180-day registry row; the row must end `blocked_capability` until archive access is verified.
- **DATA-FR-026**: X API query validation must reject web-only `min_faves:` and `min_retweets:` operators and accept API `min_likes:` and `min_reposts:` equivalents.
- **DATA-FR-027**: X credentials and raw acquisition artifacts must remain server-private and must not be included in Git, client bundles, Payload editorial records, routine logs or public projections.
- **DATA-FR-028**: Every returned `next_token` must be durably persisted before the next page and a polling watermark may advance only after its full logical window reaches a completed terminal state.
- **DATA-FR-029**: A source delete/protection/withhold/drop event or failed revalidation must hold the public item and trigger a targeted removal release; compliance-stream use is required when the enabled X plan supports it.

## 24. Initial capacity and performance assumptions

- 50 active discovery query groups × four six-hour windows = up to 200 hot windows/day.
- Daily rotation may add up to 400 broad/multilingual windows, for a planning envelope of 600 query windows/day.
- Hard cap: 1,000 hydrated candidates/day before review.
- Media planning worst case: 10 referenced objects per candidate; download/storage is not automatic.
- Public data PR default budget: fewer than 2,000 changed files and under 20 MB, otherwise explicit maintainer exception.
- Public repository clone target: under 250 MB at launch.
- Public gallery derivative target: no larger than 800px logical width and 250 KB p95 where format/rights permit.

These are configuration safeguards and test assumptions, not promises of source availability or Payload throughput.

## 25. Rollout phases

### M1 — Prototype with fixtures

- Public schema subset and 12–24 curated fixture PromptItems.
- Home, filtered gallery and prompt detail.
- English default, provenance stack and reconstructed-prompt labels.
- Simulated refresh/release metadata; no live source credentials.

### M2a — CMS and exporter proof

- Payload collections, roles, review cases and jobs with one legal source/fixture adapter.
- 100 deliberately reviewed items.
- Deterministic public projection, data PR, manifest, release SHA and rollback.

### M2b — Scheduled source ingestion

- Enable the API-first six-hour X Recent Search lane for bounded P0 registry rows after credential, endpoint, rate-limit and retention capability checks pass.
- Add daily rotation and three-day integrity only after quotas, retries, rights and observability pass.
- Expand languages and model lanes in bounded increments.

### M3 — Open contribution and production scale

- Structured GitHub intake, contribution agreement and takedown process.
- Additional source adapters, search index and production generator hand-off.
- Capacity, security, accessibility, SEO and legal launch gates.

## 26. Assumptions, blockers and required decisions

### Assumptions

- Payload 3.88.0 is the planning baseline and must be re-pinned at implementation.
- PostgreSQL and S3-compatible object storage are available for private operational data.
- GitHub Actions is a trigger and review surface, not a durable scheduler or database.
- M1 contains redistribution-safe drawn fixtures rather than third-party media copies.

### Blockers before live ingestion

- Authorized X API Project/App, server-only credentials, successful endpoint/plan capability probe and documented retention budget.
- Written rights, embed/cache, retention and takedown policy.
- Approved translation/reconstruction providers and cost budgets.
- Generator destination contract.
- Legal approval of code and data licenses.

No blocker prevents the M1 prototype or the schema/export proof with fixtures.

## 27. M2a-CMS execution contract

### 27.1 Phase boundary

M2a-CMS is the first independently shippable part of the broader M2a milestone. It includes the Payload/PostgreSQL editorial backend, localized fields, translation readiness, review gates, audit events, drafts/versions and restore behavior. It excludes live source adapters, recurring schedules, Git projection/export, data pull requests and public release automation.

### 27.2 Runtime and dependency contract

- Node.js satisfies Payload's supported engine and the repository records the minimum version.
- `payload`, `@payloadcms/next` and `@payloadcms/db-postgres` are pinned exactly to 3.88.0.
- Next.js is pinned inside the exact peer range declared by `@payloadcms/next@3.88.0`.
- PostgreSQL is the only persistence adapter in this phase. Local development uses Docker Compose; production supplies a standard TLS connection URI.
- The application validates `DATABASE_URI`, `PAYLOAD_SECRET` and server URL at startup and fails before accepting traffic when configuration is invalid.
- PostgreSQL MCP access is optional operational tooling only; migrations and application behavior must work without it.

### 27.3 Minimum collection contract

The phase implements `users`, `models`, `taxonomyTerms`, `sourcePosts`, `mediaAssets`, `promptItems`, `reviewCases` and `workflowEvents`.

Database and application invariants:

- `sourcePosts` has a database uniqueness guarantee on source plus external post ID.
- `promptItems` has at least one source relationship and either at least one governed model or `modelUnknown=true` before review approval.
- A slug is canonical English and cannot change after the first successful public transition.
- Raw source text, author prompt, source identity, metrics, rights facts and hashes are never localized.
- Title, summary, canonical prompt display text, reconstructed prompt display text, how-to-use, expected result, taxonomy labels/descriptions and media alt text are localized.
- Original author prompt, canonical English editorial prompt and reconstructed prompt remain physically separate fields.
- `workflowEvents` is append-only and has no Payload versions. `sourcePosts` has versions disabled and protected evidence fields cannot be overwritten by ordinary editors.
- `promptItems` enables drafts, eight-second autosave and at most 30 versions. Models, taxonomy terms and review cases are versioned; operational evidence collections are not.

### 27.4 Locale and translation contract

Configured locales are `en`, `zh-CN`, `ja`, `ko`, `es`, `fr`, `de`, `pt-BR` and `ar`, with English default and fallback.

Each non-English `translationStatus` record contains locale, state, current English revision hash, assignee, provider/method/model version when applicable, QA result, reviewer/time and last error. Legal states are:

```text
not_requested → queued → machine_draft → human_review → ready
       │            │              │             │
       └────────────┴──────────────┴─────────────┴──► blocked
English revision mismatch from any derived state ───► stale
```

`ready` is valid only when its source hash equals `canonicalEnglishRevisionHash` and reviewer/quality evidence is present. An English edit recomputes the stable revision hash and marks every mismatched derived locale `stale`. Locale reads return requested content only when ready; otherwise they deliberately return English with `fallbackLocale: 'en'` and never claim that fallback copy is translated.

### 27.5 RBAC and trust boundary

- Anonymous reads only documents that pass the public eligibility predicate; versions, drafts, source raw text, reviews and workflow events remain private.
- Editors manage drafts and taxonomy but cannot publish or approve their own rights/reconstruction work.
- Reviewers decide cases but cannot mutate protected source evidence.
- Translators may change assigned non-English localized fields and matching status records only; they cannot change English, evidence, model relations or publication state.
- Analysts receive sanitized read access and no content mutation access.
- Service actors are non-interactive and least privilege; administrators retain policy and recovery powers but cannot bypass append-only audit.
- Server hooks repeat the enforcement. Admin UI visibility is not a security boundary.

### 27.6 Workflow, review and publication transaction

M2a-CMS uses the application states `draft`, `review_required`, `approved`, `published`, `rights_hold`, `rejected` and `withdrawn`. Every legal transition appends one workflow event with actor, reason, correlation ID, previous/new state, revision hash and policy version in the same request transaction.

Publication fails closed unless English title/summary/canonical prompt are complete; at least one source is available with `allowed` or `link_only` rights; attribution, rights, English editorial and publish review cases are approved; a present reconstruction has an approved reconstruction case and complete provenance; public media is permission-safe and has alt text; and no blocking review remains. Anonymous read access repeats this predicate.

Validation and access failures use stable error codes and make no partial mutation. Expensive provider work is queued after commit and cannot occur in a blocking document hook.

### 27.7 Translation task boundary

The backend exposes a provider-neutral translation request shaped by PromptItem ID, target locale and approved English revision hash. Idempotency is `promptItemID:locale:approvedEnglishRevisionHash`. It records `queued`, writes a machine draft only when the returned source hash is still current, and otherwise records `stale` without overwriting newer editorial work.

Manual translation is a supported provider mode. Optional automated providers are configured only through server secrets; absence of provider configuration produces an auditable blocked/failed result, never an English copy falsely marked as a machine translation. M2a-CMS tests use a deterministic fake provider and never call a billable external service.

### 27.8 Version restore semantics

Restore is an administrator/reviewer action that copies a selected prior PromptItem version into a new draft/version. It does not delete later history. The action records `restoredFromVersion`, actor, reason and correlation ID; recomputes the English revision hash; marks mismatched translations stale; and reopens English, reconstruction and publish review cases. Restored content must pass the normal publication gate again.

### 27.9 Migration, seed and lifecycle

- A committed initial migration creates the schema from an empty PostgreSQL database.
- Deployment runs migrations as a single bounded job before application rollout; application replicas do not race schema creation.
- Destructive changes use expand/backfill/contract and include a recovery note.
- The controlled seed is repeatable and cannot reset non-test data without an explicit opt-in.
- Readiness verifies database reachability and successful Payload initialization; liveness does not depend on the database.
- Shutdown stops accepting work and closes Payload/database resources without abandoning an in-flight mutation.

### 27.10 Required tests and exit

The phase includes unit tests for state transitions, revision hashing, locale readiness, fallback markers, role predicates and publish gates, plus PostgreSQL-backed integration tests for migrations, source uniqueness, field/document access, self-approval denial, transaction atomicity, stale propagation, anonymous public reads and restore-as-new-version.

Spec 003 §14A is the authoritative M2a-CMS exit checklist. The 100-item exporter/release proof remains a later M2a-Export gate; source scheduling and replay remain M2b gates.
