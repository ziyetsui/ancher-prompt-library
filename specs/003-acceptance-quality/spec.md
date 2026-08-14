---
title: Ancher Prompt Library — Quantitative Acceptance and Quality Specification
status: active
owner: ziye
created: 2026-08-14
updated: 2026-08-15
feature: acceptance-quality
---

# Ancher Prompt Library — Quantitative Acceptance and Quality Specification

## 1. Purpose

This specification defines observable release gates for the Ancher Prompt Library. It separates the local M1 prototype from later CMS/ingestion milestones so that a visually polished prototype cannot be mistaken for a production data system, and a technically complete pipeline cannot ship a weak user experience.

All required M1 gates must pass before the prototype is called complete. M2/M3 gates are binding targets for later implementation and are not claims that the M1 fixture build operates live ingestion.

## 2. Referenced specifications

- [Product, information architecture and experience](../001-prompt-library-experience/spec.md).
- [Ingestion, CMS and open-source sync](../002-ingestion-cms/spec.md).
- [Luxury Serif visual reference](../../references/luxury-serif.md).
- [YouMind reference-site survey](../../docs/semrush-x/survey-youmind-prompt-library.md).
- [AI model/taxonomy survey](../../docs/research/survey-ai-models-prompt-taxonomy.md).
- [Payload CMS survey](../../docs/research/survey-payload-multilingual-prompt-cms.md).
- [GitHub open-source sync survey](../../docs/research/survey-github-open-source-sync.md).
- [X API-first ingestion survey](../../docs/research/survey-x-api-ingestion.md).
- [SEO intent-page architecture survey](../../docs/research/survey-seo-intent-page-architecture.md).

## 3. Release vocabulary

| Term | Meaning |
| --- | --- |
| Pass | Requirement is demonstrated by an automated check, reproducible manual test or recorded measurement |
| Fail | Result violates threshold or evidence is missing |
| Blocked | An external credential, policy or product decision prevents the test; blocked never counts as passed |
| Fixture | Deliberately curated local data that is visibly non-live and contains no protected raw source response |
| Public item | A PromptItem eligible for anonymous display in the tested milestone |
| Release ID | M1 fixture version string; M2+ merged Git commit SHA |

## 4. Milestone gates

### 4.1 M1 — Local data-driven prototype

M1 is complete only when:

1. The home, discover/filter and prompt-detail experiences are usable from local structured data.
2. Visual and motion behavior materially follows the Luxury Serif specification.
3. The product structure follows the source-backed YouMind loop but leads with creator outcome.
4. Original/English/reconstructed prompts are visibly distinct.
5. Search, filtering, detail navigation, copy and simulated generation hand-off work.
6. Responsive, reduced-motion, keyboard, performance and console gates pass.
7. The interface says fixture/demo where freshness, metrics or generation are not live.

### 4.2 M2a — CMS/export proof

M2a requires 100 hand-reviewed items, Payload workflow, deterministic projection, data PR, Git release SHA, rollback and takedown rehearsal.

### 4.3 M2a-OS — Open-source delivery foundation

M2a-OS requires the approved public repository, governance and license files, protected `main`, a release-SHA-carrying build, preview version, and deployment through the existing `ancher-us-site` Cloudflare Worker without exposing private source/CMS data.

### 4.4 M2b — Scheduled ingestion

M2b requires one authorized source, six-hour discovery, daily curation, three-day integrity, durable recovery, quotas and operational dashboards.

### 4.5 M3 — Open production launch

M3 requires public contribution, legal/rights approval, live generator integration, security review, production accessibility/performance and launch SLO evidence.

## 5. M1 content/data fixture acceptance

| ID | Requirement | Quantitative gate | Evidence |
| --- | --- | --- | --- |
| M1-DATA-001 | Prompt fixture volume | 8–16 PromptItems | Fixture schema count check |
| M1-DATA-002 | Outcome coverage | At least 5 primary outcomes; each has ≥1 item | Automated facet count |
| M1-DATA-003 | Production coverage | At least 5 production categories including e-commerce, creator, web/front-end and 3D/spatial | Automated facet count |
| M1-DATA-004 | Medium coverage | At least Image, Video, Web and 3D | Automated enum count |
| M1-DATA-005 | Model coverage | At least 4 governed model records; every item points to one or explicit unknown | Referential-integrity check |
| M1-DATA-006 | Provenance | 100% of items contain source URL, creator handle/display, source language and capture time | Schema validation |
| M1-DATA-007 | Prompt provenance | 100% contain `authorProvided`, `threadProvided`, `reconstructed` or `none`; reconstructed records contain confidence and basis | Schema validation |
| M1-DATA-008 | Media | 100% contain at least one ordered preview with known width/height or aspect ratio | Schema validation |
| M1-DATA-009 | Metrics | Unknown counters are null/absent, never synthetic zero; every snapshot has `capturedAt` | Unit/content audit |
| M1-DATA-010 | Alias safety | `Seedance 2.5` and `K3` never appear as verified canonical model values | Text/schema check |
| M1-DATA-011 | Fixture honesty | Every live-looking count/freshness/generation surface identifies local fixture/demo state | Screenshot/content audit |
| M1-DATA-012 | Release trace | UI exposes one fixture release/version identifier generated from data metadata | DOM check |

M1 preview art may be generated/drawn and does not need to reproduce X media. It must say `Source-linked preview` or equivalent when the actual third-party media is not redistributed.

## 6. M1 functional acceptance

### 6.1 Home and navigation

| ID | Test | Pass condition |
| --- | --- | --- |
| M1-FUNC-001 | Initial load | Home renders hero, Opportunity Plays, Trending, Outcomes, Models, Process and Category index with no fatal error |
| M1-FUNC-002 | Navigation | Each nav link moves to or opens the correct surface; current focus/section is understandable |
| M1-FUNC-003 | Outcome-first | Outcome/Opportunity content appears before Model and Medium browse content in DOM and visual order |
| M1-FUNC-004 | Featured item | Featured specimen opens a PromptItem detail with matching ID/title |
| M1-FUNC-005 | Opportunity Play | At least 3 play cards show thesis, count/freshness and member relationship; selecting one filters or opens its set |

### 6.2 Search and filters

| ID | Test | Pass condition |
| --- | --- | --- |
| M1-FUNC-010 | Search | Searching a title, creator, model or category returns every matching fixture and no clear non-match |
| M1-FUNC-011 | Combined facets | At least Model + Outcome + Medium can be combined; result intersection is correct |
| M1-FUNC-012 | Active state | Active filters are visible and individually removable |
| M1-FUNC-013 | Clear all | One action restores the full gallery and result count |
| M1-FUNC-014 | Sort | Trending and Newest produce deterministic, visibly different order for fixture data |
| M1-FUNC-015 | Empty state | A zero-result combination explains the constraints and provides a recovery action |
| M1-FUNC-016 | Shareable state | Search, sort, selected facets and open prompt survive reload through URL query/hash state |
| M1-FUNC-017 | Duplicate safety | A multi-tag PromptItem appears at most once in a result set |

### 6.3 Prompt detail

| ID | Test | Pass condition |
| --- | --- | --- |
| M1-FUNC-020 | Detail identity | Detail title, model, outcome and media match selected fixture |
| M1-FUNC-021 | Original source | `View original` points to fixture source URL and is clearly external |
| M1-FUNC-022 | Metrics | Available metrics and capture time render; null metrics render as unavailable and not `0` |
| M1-FUNC-023 | Provenance blocks | Original, English and Reconstructed states are visibly and semantically distinct |
| M1-FUNC-024 | Missing original | A missing author prompt renders explicit copy rather than a blank section |
| M1-FUNC-025 | Reconstruction label | Every reconstructed prompt shows confidence and evidence basis above copy/generate actions |
| M1-FUNC-026 | Copy | Copy action writes the approved displayed prompt or uses an accessible fallback; success is announced |
| M1-FUNC-027 | Low confidence | Low/unreviewed reconstruction cannot be copied or sent to generation |
| M1-FUNC-028 | Generate demonstration | Approved fixture opens a non-destructive hand-off state showing destination/model/payload; it does not claim a real generation occurred |
| M1-FUNC-029 | Close/back | Closing detail restores previous scroll, gallery filters and keyboard focus |
| M1-FUNC-030 | Related | At least 3 related items are ranked by compatible outcome/model and open correctly |

### 6.4 Motion and process stage

| ID | Test | Pass condition |
| --- | --- | --- |
| M1-FUNC-040 | Hero variables | Scroll changes hero position, scale, alpha and vignette independently |
| M1-FUNC-041 | Horizontal rail | Rail translation reaches first and final card without clipping; distance derives from measured overflow |
| M1-FUNC-042 | Process step index | Four progress intervals activate Collect, Verify, Reconstruct and Publish exactly once per crossing |
| M1-FUNC-043 | Diagram modes | Canvas/SVG diagram is materially redrawn for all four modes, not only relabelled |
| M1-FUNC-044 | rAF control | Scroll work is requestAnimationFrame-throttled and does not create one handler per card |
| M1-FUNC-045 | Reduced motion | With reduced motion, pinned/continuous animation stops and all content remains reachable in document order |

## 7. Visual fidelity acceptance

### 7.1 Token checks

| ID | Gate |
| --- | --- |
| M1-VIS-001 | Core colors match `#F5F5F2`, `#E9E8E4`, `#DEDFDB`, `#090B0C`, `#B8C0BC`, `#C9C3B9`, `#B9E5F3` within exact CSS token values |
| M1-VIS-002 | Ice blue is used as a mark/active accent and never covers more than 12% of a representative viewport screenshot |
| M1-VIS-003 | No decorative soft gradient, rounded-card system or icon font is present |
| M1-VIS-004 | Decorative imagery is drawn; third-party/source imagery appears only inside a labelled evidence/preview frame |
| M1-VIS-005 | Page wrapper is 91.5vw with 1360px max above 900px and 89vw below 900px, within ±2px rendered tolerance |
| M1-VIS-006 | Structural card radii are 0px; focus rings and media-specific masking are allowed exceptions |

### 7.2 Typography checks

| ID | Gate |
| --- | --- |
| M1-VIS-010 | Display headings use Instrument Serif or declared serif fallback; body uses DM Sans or declared sans fallback; metadata uses system monospace |
| M1-VIS-011 | Hero/display tracking is between `-.03em` and `-.05em`; line height between `.9` and `1.0` |
| M1-VIS-012 | Body copy never renders below 16px on mobile; metadata never below 10.5px |
| M1-VIS-013 | Long model names, handles and prompt text wrap without clipping at 320px |

### 7.3 Reference-informed composition

At 1440×900 screenshots, the following must be visually identifiable without inspecting code:

- near-black serif hero with ice italic mark and contour field;
- paper/tinted editorial cards with hairline frames and hard offset depth;
- a horizontal Opportunity Play sequence;
- a multi-card Trending gallery;
- a near-black four-step process stage;
- a restrained category/index table;
- source media treated as evidence, not decorative wallpaper.

The design should feel like the supplied Luxury Serif reference while the IA remains Ancher-specific. Pixel copying YouMind is a failure.

## 8. Responsive acceptance

Test viewports:

- 1440×900 desktop.
- 1024×768 small desktop/tablet landscape.
- 768×1024 tablet portrait.
- 390×844 modern mobile.
- 320×568 minimum mobile.

Required gates:

| ID | Gate |
| --- | --- |
| M1-RESP-001 | No viewport has page-level horizontal overflow greater than 1 CSS pixel |
| M1-RESP-002 | Navigation remains usable without hiding the primary action or trapping focus |
| M1-RESP-003 | Gallery resolves to 3/2/1 columns at desktop/tablet/mobile without DOM-order mismatch |
| M1-RESP-004 | Detail becomes one reading column below 700px; evidence precedes related content |
| M1-RESP-005 | Touch targets are at least 44×44 CSS px or have equivalent spacing |
| M1-RESP-006 | Horizontal rail has a usable non-pinned alternative on mobile/reduced motion |
| M1-RESP-007 | Prompt blocks and URLs remain readable through wrapping or contained scrolling |

## 9. Accessibility acceptance

Target: WCAG 2.2 AA for M1.

| ID | Gate |
| --- | --- |
| M1-A11Y-001 | Automated accessibility scan reports 0 critical and 0 serious issues on home and open-detail state |
| M1-A11Y-002 | Keyboard-only user can complete home → filter → detail → provenance → copy/generate demo → close |
| M1-A11Y-003 | Visible focus exists for 100% of interactive controls and is never fully clipped |
| M1-A11Y-004 | One H1 per rendered page/state; headings follow logical order without skipped presentation-only levels |
| M1-A11Y-005 | 100% meaningful previews have non-empty alt/accessible name; decorative canvas is ignored |
| M1-A11Y-006 | Text/controls meet 4.5:1 contrast; large display text meets 3:1; focus indicator meets 3:1 against adjacent colors |
| M1-A11Y-007 | Status never depends only on ice blue, animation or position |
| M1-A11Y-008 | Copy/filter/detail changes announce through an appropriate live region without moving focus unexpectedly |
| M1-A11Y-009 | Escape closes the detail layer if implemented as a dialog; focus returns to the opening card |
| M1-A11Y-010 | Reduced-motion preference removes non-essential continuous movement and scroll pinning |

## 10. Performance acceptance

Measure over a local HTTP server in a Chromium desktop profile, then repeat key checks with 4× CPU slowdown and Fast 3G or equivalent when tooling permits.

| ID | Target |
| --- | --- |
| M1-PERF-001 | No uncaught runtime errors or unhandled promise rejections during full interaction suite |
| M1-PERF-002 | Initial transferred assets excluding browser cache ≤2.0 MB; JavaScript ≤200 KB uncompressed for static prototype |
| M1-PERF-003 | LCP ≤2.5s on desktop test and ≤4.0s on simulated mobile |
| M1-PERF-004 | CLS ≤0.05 across initial load and gallery media render |
| M1-PERF-005 | INP or measured primary interaction latency ≤200ms p95 locally |
| M1-PERF-006 | Scroll handler does not perform forced layout more than once per animation frame; no long task >100ms during representative hero/process scroll |
| M1-PERF-007 | Canvas pauses or reduces work when document is hidden and respects device pixel ratio cap ≤2 |
| M1-PERF-008 | Filter/search response for 16 fixtures completes in the same frame or <50ms measured |

M2 public targets increase content scale and use cached TTFB/API budgets defined below.

## 11. Browser acceptance

M1 must pass current stable Chromium. Static layout and critical functions must also pass current stable Safari on macOS if available. Firefox is a documented best-effort check for the prototype and becomes required before M3.

Unsupported `mix-blend-mode`, canvas or clipboard behavior must degrade to a readable solid nav, static diagram or copy fallback rather than break the path.

## 12. Content trust acceptance

| ID | Gate |
| --- | --- |
| M1-TRUST-001 | 100% of reconstructed prompts display `Reconstructed Prompt` before prompt text and actions |
| M1-TRUST-002 | 100% of author prompts link to exact source record and display source language |
| M1-TRUST-003 | 0 reconstructed prompts use `exact`, `original` or equivalent author-attribution language unless verified |
| M1-TRUST-004 | 100% of metric groups display capture time and omit unavailable values or mark unavailable |
| M1-TRUST-005 | 100% of canonical model labels are governed records; ambiguous aliases appear only as claimed/unverified data |
| M1-TRUST-006 | 100% of external links identify destination and use safe opener behavior where a new tab is used |
| M1-TRUST-007 | Fixture previews do not imply redistribution of the original X media |

## 13. SEO and shareability acceptance

M1:

- Home has a unique title, description and deterministic local canonical value appropriate to the prototype.
- A detail opened through URL state can be restored on reload.
- Content remains available without relying on pointer hover.
- Semantic text exists outside canvas for every message.

M2/M3:

- Every public PromptItem has one canonical locale-aware URL and stable English slug.
- Model, outcome and category indexes only expose approved items.
- Sitemap, canonical, breadcrumb and public projection agree on URL.
- Localized pages declare alternate languages only when the locale is ready or intentionally falls back according to policy.
- Structured data never exposes unreviewed prompts or claims metrics are live.

| ID | Target | Evidence |
| --- | --- | --- |
| M2-SEO-001 | 100% indexable collection routes have one URL-registry decision and one documented primary search intent | registry/schema audit |
| M2-SEO-002 | 0 arbitrary Discover filters, sort permutations, internal searches, empty combinations or preview URLs appear in XML sitemaps | generated sitemap crawl |
| M2-SEO-003 | Every indexed Prompt collection has ≥10 approved deduplicated items, or ≥5 plus a substantial original workflow/tool/tested example | publication-gate test + editorial record |
| M2-SEO-004 | 100% indexed collections expose selection method, `last reviewed`, `data refreshed`, source boundary and useful next-step links | rendered-page crawl |
| M2-SEO-005 | Title, H1, self canonical, breadcrumb, hreflang, sitemap, Open Graph URL and internal links resolve to the same governed URL for 100% indexed pages | HTML/sitemap graph validator |
| M2-SEO-006 | Only current `ready` locale variants enter hreflang and locale sitemaps; fallback/stale variants are excluded | locale-status matrix |
| M2-SEO-007 | Main collection copy, Prompt links and evidence render in the initial HTML response with JavaScript disabled | no-JS crawler |
| M2-SEO-008 | 0 indexed pages use `generator`, live-count or freshness claims unsupported by the verified product/data snapshot | product-fact/editorial audit |
| M2-SEO-009 | Invalid governed routes return 404; retired pages use an approved 301 replacement or 410 decision and never soft-404 to the home page | route-status suite |

## 14. M2 CMS and workflow acceptance

| ID | Target | Evidence |
| --- | --- | --- |
| M2-CMS-001 | 100 reviewed PromptItems complete candidate → capture → enrich → review → export → public path | State/event audit |
| M2-CMS-002 | 100% public items pass attribution, rights, English editorial and prompt-provenance gates | Publish-hook matrix |
| M2-CMS-003 | No editor can approve their own reconstructed prompt or rights case | Access integration tests |
| M2-CMS-004 | English required fields are non-empty for 100% public items | Publish validation + public crawl |
| M2-CMS-005 | Requested locale machine draft appears ≤15 min p95 after English approval; every public locale has revision/provider/reviewer or explicit fallback | Job metrics + audit sample |
| M2-CMS-006 | Replaying 10 ingestion/enrichment/export runs creates 0 duplicate public items | Idempotency integration test |
| M2-CMS-007 | Confirmed source withdrawal produces hold ≤4h and public removal/retraction ≤24h | Quarterly/synthetic rehearsal |
| M2-CMS-008 | 100% operational transitions have correlation, actor, time, reason and revision | 100-record trace audit |
| M2-CMS-009 | Prior PromptItem revision can be restored in staging within 15 min | Recovery rehearsal |

## 14A. M2a-CMS foundation acceptance

These gates cover the currently authorized CMS/PostgreSQL/localization slice only. They do not claim completion of the Git exporter, a 100-item public release, or live source ingestion.

| ID | Target | Evidence |
| --- | --- | --- |
| M2A-CMS-001 | Payload 3.88.0 starts against PostgreSQL from validated environment configuration; liveness and database-aware readiness are distinct | fresh-database smoke test |
| M2A-CMS-002 | An explicit committed migration creates the schema from an empty database and a second migrate run is clean | migration log and status check |
| M2A-CMS-003 | `en` is default/fallback and all eight declared secondary locales are queryable | config/type/API test |
| M2A-CMS-004 | Localized and non-localized fields match Spec 002 §27.3; raw evidence is never returned as translated content | schema and leakage audit |
| M2A-CMS-005 | Every collection has explicit access rules; anonymous users cannot read drafts, versions, reviews, workflow events or raw source evidence | access integration matrix |
| M2A-CMS-006 | Editor self-approval, translator English/provenance writes and unassigned-locale writes are rejected server-side | role/hook integration tests |
| M2A-CMS-007 | Publication fails for every missing English/source/rights/review/provenance gate and makes no partial workflow mutation | publish transaction matrix |
| M2A-CMS-008 | Every successful business transition appends exactly one immutable event with actor, reason, correlation, revision and policy version | transition replay audit |
| M2A-CMS-009 | Ready translations reference the current English revision hash; English change marks every mismatched derived locale stale | revision/stale tests |
| M2A-CMS-010 | A requested non-ready locale returns explicit English fallback metadata and is never labelled translated | Local/REST API locale test |
| M2A-CMS-011 | Translation task idempotency prevents stale task output from overwriting a newer English or reviewed locale revision | deterministic fake-provider replay test |
| M2A-CMS-012 | PromptItems retain at most 30 versions with eight-second autosave; evidence/event collections have versions disabled | config/type test |
| M2A-CMS-013 | Restoring a prior PromptItem creates a new draft/version, records the source version and actor/reason, stales mismatched locales and reopens reviews | PostgreSQL-backed restore test |
| M2A-CMS-014 | Controlled seed is repeatable and cannot reset non-test data without explicit authorization | seed repeatability/safety test |
| M2A-CMS-015 | Unit and PostgreSQL integration suites pass with zero unresolved P0/P1 independent-review findings | CI-equivalent command output and review report |

## 15. M2 scheduling and ingestion acceptance

| ID | Target |
| --- | --- |
| M2-ING-001 | ≥95% six-hour logical discovery windows complete within 45 min of `nextDueAt` over 30 days |
| M2-ING-002 | 100% missed/delayed windows are detected and receive one deterministic catch-up run |
| M2-ING-003 | 100% daily and three-day periods have exactly one terminal result: success, blocked or explicit failure |
| M2-ING-004 | 0 concurrent mutations for the same source/window under overlap simulation |
| M2-ING-005 | 100% 429 responses store/honor retry state; no source exceeds configured request/candidate budget |
| M2-ING-006 | Source uniqueness is 100% on `(source, externalPostID)`; confirmed duplicate PromptItems ≤1% in a monthly 500-item reviewed sample |
| M2-ING-007 | Candidate freshness p90 ≤7h for six-hour hot lane after a successful source window |
| M2-ING-008 | ≥90% active query registry entries succeed per daily rotation; blocked entries state an explicit reason |
| M2-ING-009 | No P0 model has fewer than 20 eligible weekly candidates after week 2 unless scarcity is documented |
| M2-ING-010 | 100% production X source-of-record runs use the authorized X API v2 adapter; Computer Use, browser session and HTML parsing paths produce 0 scheduled source records |
| M2-ING-011 | Startup capability probe verifies authentication, usable search endpoint and plan entitlement without logging a credential; failed probes stop before a query run |
| M2-ING-012 | Recent Search windows never request data older than seven days; every 30/180-day row ends `blocked_capability` unless Full Archive entitlement is proven |
| M2-ING-013 | Query compilation rejects web-only `min_faves:`/`min_retweets:` and emits valid API `min_likes:`/`min_reposts:` equivalents in 100% contract fixtures |
| M2-ING-014 | Every API page requests the required tweet/user/media fields and expansions; absent optional values remain null rather than inferred |
| M2-ING-015 | Every run persists immutable UTC window, query-registry version, redacted request hash, cursor/page ordinal, newest/oldest IDs and exactly one terminal outcome |
| M2-ING-016 | Crash after any of 20 simulated pagination pages resumes from the saved cursor without duplicate SourcePosts or skipped page ledger entries |
| M2-ING-017 | 100% 429s persist limit/remaining/reset facts and honor reset/Retry-After with bounded jitter before any retry |
| M2-ING-018 | Delete/protection/withhold or failed revalidation moves affected public items to hold and creates one targeted removal release within the M2-CMS-007 SLO |
| M2-ING-019 | Secret scan of application logs, traces, run records, CI and error payloads finds 0 X bearer/API secret values across success and failure fixtures |

## 16. M2 GitHub export and release acceptance

| ID | Target |
| --- | --- |
| M2-GIT-001 | 100% changed public files validate against declared schema and forbidden-field rules |
| M2-GIT-002 | Same approved revision/exporter version produces byte-identical projection and no PR diff |
| M2-GIT-003 | Exporter writes only a bot branch/data PR; 0 ingestion pushes directly to protected `main` |
| M2-GIT-004 | Approved export appears in a PR ≤15 min p95 |
| M2-GIT-005 | Merged release SHA reaches frontend/CDN ≤10 min p95 |
| M2-GIT-006 | ≥99.9% sampled frontend responses report a release SHA present in Git; 0 mixed manifest/index release pairs |
| M2-GIT-007 | A Git acknowledgement changes only export audit facts and triggers 0 editorial state transitions |
| M2-GIT-008 | Public repo clone ≤250 MB; normal data PR <2,000 files and <20 MB |
| M2-GIT-009 | 100% workflow Actions are full-SHA pinned; `main` is protected; no long-lived production cloud secret appears in repo/log scan |
| M2-GIT-010 | Rollback to previous release and one-item takedown both pass without full media purge |
| M2-GIT-011 | The existing `ancher-us-site` Worker name matches committed Wrangler configuration; protected `main` publishes production and an owned PR produces a preview version without changing production |
| M2-GIT-012 | `www.ancher.us` permanently redirects to `https://ancher.us`; root canonical, manifest and response release metadata identify the same merged Git SHA |

## 17. M2 public delivery acceptance

| ID | Target |
| --- | --- |
| M2-WEB-001 | Cached gallery/detail TTFB ≤500ms p95 in target region under 2× forecast load |
| M2-WEB-002 | Public API p95 ≤800ms under agreed launch load |
| M2-WEB-003 | Gallery derivative is ≤800px logical width and ≤250KB p95 where rights/source format permit |
| M2-WEB-004 | 100% public media records have alt text, stable dimensions and permission-safe delivery state |
| M2-WEB-005 | Search/filter p95 ≤1s for agreed corpus size and returns release-consistent results |
| M2-WEB-006 | Job terminal success ≥99% excluding explicit provider/source blocks; retries create 0 duplicate public release |

### 17A. Production CMS, PostgreSQL and private-job acceptance

| ID | Target |
| --- | --- |
| M2-OPS-001 | Production Payload boots on a Node-compatible runtime against managed PostgreSQL and passes liveness/readiness independently of the public Worker |
| M2-OPS-002 | Production starts only after committed migrations succeed; destructive schema push is disabled and a failed migration prevents traffic promotion |
| M2-OPS-003 | PostgreSQL automated backups meet RPO ≤24h and a staging restore rehearsal meets RTO ≤4h with revision/audit integrity preserved |
| M2-OPS-004 | CMS Admin and private job endpoints require authentication and edge/application access controls; anonymous public requests expose only the approved public projection |
| M2-OPS-005 | `DATABASE_URI`, `PAYLOAD_SECRET`, X credentials, provider credentials and storage keys exist only in the runtime secret store and never in Git, public Workers bindings or client bundles |
| M2-OPS-006 | Private evidence/media and rights-cleared public derivatives use distinct storage paths/policies; a one-item media takedown does not require rewriting Git history |
| M2-OPS-007 | Readiness detects database/migration failure; job failure, queue age, rate limiting, backup failure and projection drift have actionable alerts |
| M2-OPS-008 | Production smoke, migration status, backup/restore, access matrix and secret scan evidence are attached to the release SHA before M3 approval |

## 18. Open-source governance acceptance

Before public contribution is enabled:

- `LICENSE`, `DATA-LICENSE.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md` and `DATA-POLICY.md` exist and are reviewed.
- Issue forms exist for prompt submission, correction, takedown and new model.
- Submission text makes source, rights and attribution obligations explicit.
- A fork PR cannot access production secrets or execute secret-bearing ingestion code.
- `CODEOWNERS` requires data stewardship for public data and security ownership for workflow changes.
- One complete issue → private candidate → review → data PR → release trace is demonstrated without direct self-publication.

## 19. Test suite design

### 19.1 M1 automated checks

- Schema/content validator for fixtures and enum/reference integrity.
- Browser smoke suite covering desktop and mobile.
- Search/filter/sort and URL-state tests.
- Detail provenance, copy, disabled reconstruction and hand-off tests.
- Keyboard path and reduced-motion emulation.
- Console/network error collection.
- Screenshot captures at 1440×900 and 390×844.
- Accessibility scan when an installed scanner is available; otherwise a documented semantic/keyboard/contrast audit is still required and the automated scan remains a release blocker before public deployment.

### 19.2 M2 automated checks

- Payload access and publish-hook matrix.
- State transition and invalid-transition tests.
- Adapter contract fixtures for success, partial data, rate limit, deletion and malformed input.
- Property/replay tests for idempotency and deterministic export.
- Schema, referential integrity, forbidden-field and public diff budgets in CI.
- Scheduler delay/drop/overlap simulation.
- Release manifest consistency, rollback and targeted takedown tests.
- Load tests for public delivery and job capacity.

## 20. Manual visual and editorial review

The reviewer records:

1. Tested release ID and viewport/browser.
2. Screenshots for hero, play rail, trending gallery, process step 1/4 and 4/4, category index, detail, mobile and reduced-motion states.
3. Any mismatch against visual tokens or composition.
4. An eight-item provenance audit covering author-provided and reconstructed prompts.
5. A model-alias audit for Seedance/K3 cases.
6. Pass/fail decision with reviewer and date.

## 21. M1 requirement traceability

| Experience requirement | Acceptance coverage |
| --- | --- |
| UX-FR-001–002 | M1-FUNC-001–005 |
| UX-FR-003–006 | M1-FUNC-020–025, M1-TRUST-001–005 |
| UX-FR-007–009 | M1-FUNC-010–017, M1-FUNC-020 |
| UX-FR-010–011 | M1-FUNC-026–028 |
| UX-FR-012–014 | M1-DATA-002–010, M1-FUNC-005 |
| UX-FR-015 | M1-FUNC-040–045, M1-A11Y-010 |
| UX-FR-016–018 | M1-FUNC-001–030, open-source nav/content audit |
| UX-FR-019–024 | M2-SEO-001–009 |

## 22. M1 exit report template

```markdown
# M1 Acceptance Report

- Release ID:
- Date:
- Reviewer:
- Local URL:

## Gate summary

- Content/data: PASS/FAIL — evidence
- Functional: PASS/FAIL — evidence
- Visual: PASS/FAIL — evidence
- Responsive: PASS/FAIL — evidence
- Accessibility: PASS/FAIL/BLOCKED — evidence
- Performance: PASS/FAIL/BLOCKED — evidence
- Trust/provenance: PASS/FAIL — evidence

## Known limitations

- Fixture-only behaviors:
- Production-only blockers:

## Decision

APPROVE M1 / REVISE M1
```

## 23. Done definition

M1 is done only when every required M1 gate is passed or the specification explicitly labels it as a production-only M2/M3 requirement. A blocked M1 gate requires an explicit user decision; visual inspection alone, “looks close,” or a successful page load is not sufficient.
