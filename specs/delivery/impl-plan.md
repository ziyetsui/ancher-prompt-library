---
title: Ancher Prompt Library — Implementation Plan
status: active
updated: 2026-08-14
milestone: M2a-OS / M2a-Export / M2b / SEO
---

# M1 Implementation Plan

## Approach

Build a dependency-light static prototype in `prototype/` using semantic HTML, CSS custom properties, JavaScript modules and validated fixture records. This makes the interaction model reviewable immediately without prematurely locking in the production Payload/Next.js stack.

## Work breakdown

| ID | Task | Output | Spec references | Verification | Status |
| --- | --- | --- | --- | --- | --- |
| M1-T01 | Create semantic shell and token system | `prototype/index.html`, `prototype/styles.css` | Spec 001 §§7–9, 14–15; Spec 003 §§7–9 | DOM/stylesheet audit at five viewports | completed |
| M1-T02 | Create governed fixture data | `prototype/data.js` | Spec 001 §§8, 11–12; Spec 002 §§10–13; M1-DATA-001..012 | Runtime integrity assertions and fixture audit | completed |
| M1-T03 | Implement editorial home choreography | Hero, measured Opportunity rail, Trending, Outcomes, Models, four-mode Process, Category index | Spec 001 §9; M1-FUNC-001..045 | Scroll and reduced-motion tests | completed |
| M1-T04 | Implement discover state | Search, model/outcome/medium filters, sort, clear, empty state, URL persistence | Spec 001 §10; M1-FUNC-010..017 | Deterministic scripted interactions | completed |
| M1-T05 | Implement detail and hand-off | Dialog, provenance blocks, metrics, related items, copy, guarded demo generation | Spec 001 §11; M1-FUNC-020..030 | Keyboard, reload and low-confidence tests | completed |
| M1-T06 | Harden responsive/accessibility/performance | Mobile nav, focus, live regions, reduced motion, bounded canvas DPR/work | Spec 001 §§14–16; Spec 003 §§8–11 | Accessibility scan, overflow and asset checks | completed; Safari automation requires a local setting |
| M1-T07 | Independent review and remediation | Review notes, accepted fixes, documented deviations | Entire three-spec set | Independent Terra review followed by re-test | completed |
| M1-T08 | Produce acceptance evidence and handoff | `specs/delivery/m1-acceptance-report.md`, updated memory/decision logs | Spec 003 §26 | Every required M1 ID recorded as pass/fail/blocked | completed |
| M1-T09 | Replace Gallery placeholders with source-linked X cases | 10 lazily hydrated official X embeds, original links, widget refusal/error fallback, exact CSP | Spec 001 §§10.2, 11.1, 15–16; Spec 002 §§6.3.3, 17 | oEmbed eligibility preflight, desktop/mobile visual QA, all-host hydration audit, CSP and failure-state tests | completed; Twitter241 API refresh blocked by monthly quota |

## Prototype file contract

```text
prototype/
├── index.html        semantic page and accessible dialog shell
├── styles.css        tokens, layout, animation and responsive states
├── data.js           governed fixture records and editorial collections
├── app.js            rendering, URL state, motion, canvas and interactions
└── README.md         local run instructions and fixture limitations
```

## Implementation constraints

- One requestAnimationFrame-throttled scroll synchronizer writes root custom properties.
- The horizontal rail distance is measured from `scrollWidth - clientWidth` at sync time and after resize.
- Process mode changes only when the derived index changes; the diagram is redrawn per mode.
- Canvas pixel ratio is capped at 2 and pauses when the document is hidden.
- Search and filters use one normalized predicate pipeline and deduplicate by item ID.
- URL query state contains search, sort, facets and open item ID.
- Dialog close restores focus to the opening control and leaves gallery state intact.
- Low-confidence/unreviewed reconstructions cannot be copied or sent to the hand-off demo.
- External source links use safe opener behavior and visible destination language.
- Third-party results use labelled, drawn source-linked previews by default. A reviewed public X fixture may use X's official `widgets.createTweet` display with `dnt`, a visible original link and the drawn preview as its refusal/error fallback; it is not an API-ingested or rights-cleared derivative.

## Test matrix

| Surface | Desktop | Tablet | Mobile | Keyboard | Reduced motion |
| --- | --- | --- | --- | --- | --- |
| Hero/nav | required | required | required | required | required |
| Opportunity rail | required | required | stacked fallback | controls reachable | static fallback |
| Discover | required | required | required | full flow | unaffected |
| Prompt detail | required | required | single column | open/copy/demo/close | unaffected |
| Process | pinned | simplified | normal flow | content readable | static four steps |

## Definition of done

M1 is done only when Spec 003's required M1 gates have evidence, the independent review has no unresolved critical/serious defect, and the interface clearly states that fixtures, captured metrics and generation are demonstrations rather than live services.

---

# M2a-CMS Implementation Plan

## Bound scope

This phase delivers the private editorial authority requested for the next build: Payload CMS 3.88.0, PostgreSQL persistence, multilingual field management, translation readiness, and document version recovery. It does not implement X acquisition, recurring ingestion, Git projection/export, a public data PR, or production generator calls. Those remain M2b and M2a-Export work.

```text
┌──────────────────────────────┐
│ Payload Admin / Local API    │
│ auth · drafts · localization │
└──────────────┬───────────────┘
               │ validated mutations
               ▼
┌──────────────────────────────┐        ┌─────────────────────────────┐
│ Domain services and hooks    │───────►│ Append-only workflow events │
│ RBAC · publish gate · locale │        │ actor · reason · revision   │
└──────────────┬───────────────┘        └─────────────────────────────┘
               │ transaction
               ▼
┌──────────────────────────────┐
│ PostgreSQL                   │
│ content · versions · reviews │
│ translation readiness        │
└──────────────────────────────┘

Failure: invalid mutation → typed validation/access error → no partial write.
Restore: prior version → new draft/version → stale derived locales → review reopened.
```

## Work breakdown

| ID | Task | Output | Spec references | Verification | Status |
| --- | --- | --- | --- | --- | --- |
| M2A-CMS-T01 | Bootstrap application and database | `apps/cms`, pinned Payload/Next packages, PostgreSQL Compose, validated environment, health endpoints | Spec 002 §§14, 27.1–27.3 | install, typecheck, empty-database boot | completed |
| M2A-CMS-T02 | Configure localization | English default plus eight supported locales; explicit fallback metadata | Spec 002 §§13, 27.4 | locale contract/unit tests | completed |
| M2A-CMS-T03 | Implement content collections | Users, Models, TaxonomyTerms, SourcePosts, MediaAssets, PromptItems, ReviewCases, WorkflowEvents | Spec 002 §§11, 27.3 | generated types, schema/invariant tests | completed |
| M2A-CMS-T04 | Implement RBAC and evidence protection | role, collection, document and field-level access rules | Spec 002 §§15, 27.5 | access matrix tests | completed |
| M2A-CMS-T05 | Implement workflow and publish gate | legal transitions, review decisions, public-read predicate, append-only audit | Spec 002 §§8, 14, 27.6 | publish/transition matrix | completed |
| M2A-CMS-T06 | Implement translation management | translation states, English revision hash, stale propagation, provider-neutral machine-draft task contract | Spec 002 §§13, 27.4, 27.7 | locale/revision/task tests | completed |
| M2A-CMS-T07 | Implement drafts, versions and restore | version caps, autosave, restore-as-new-draft service and audit event | Spec 002 §§14, 27.8 | version recovery integration test | completed |
| M2A-CMS-T08 | Add migrations and controlled fixtures | explicit migration path and idempotent review-safe seed | Spec 002 §27.9 | fresh DB migrate + repeat seed | completed |
| M2A-CMS-T09 | Verify and review | unit/integration gates, README/runbook, acceptance evidence, independent Terra review | Spec 003 §14A | green quality suite and zero unresolved P0/P1 | completed |

## Implementation contract

- Payload packages are pinned exactly to 3.88.0; Next.js uses a version within `@payloadcms/next`'s declared peer range.
- PostgreSQL is accessed through `@payloadcms/db-postgres`; an MCP is optional for later hosted operations and is never an application dependency.
- Migrations are explicit and reviewable. Production must not rely on development schema push.
- English is the canonical editorial locale. Original source evidence is never localized or overwritten.
- `translationStatus` is the workflow authority; beta localized `_status` is not used as a publication gate.
- A translation marked ready must reference the current approved English revision hash. English edits stale every mismatched derived locale.
- Payload `_status` controls draft/published storage; `workflowState` controls business eligibility. Anonymous reads require both plus the review and source/rights gates.
- Restore creates a new draft/version, never deletes history, always writes a restore event, and reopens affected review gates.
- No external translation credential is required for schema and manual editorial operation. Provider-backed machine drafts use a provider-neutral task boundary and fail closed when configuration is absent.

## Exit criteria

M2a-CMS is complete only when Spec 003 §14A passes against a real PostgreSQL database, the Admin/API can manage localized drafts and recover a previous PromptItem version, invalid publication and self-approval attempts leave no partial mutations, migrations and seed are reproducible, and an independent review has no unresolved P0/P1 finding. Completion of this phase must not be described as completion of M2a-Export or M2b ingestion.

---

# M2a-OS Implementation Plan

| ID | Task | Output | Verification | Status |
| --- | --- | --- | --- | --- |
| M2A-OS-T01 | Add open-source governance | licenses, data policy, contribution/security/code-of-conduct docs, Issue forms, PR template, CODEOWNERS | foundation validator | completed locally |
| M2A-OS-T02 | Add safe public CI | full-SHA Action pinning, read-only fork PR checks, secret/public-boundary scans | workflow static audit | completed locally |
| M2A-OS-T03 | Bind deploy configuration to existing Worker | `wrangler.jsonc`, `ancher-us-site` Static Assets entry, www redirect, release header, 404 handling | config and Worker behavior tests | completed locally |
| M2A-OS-T04 | Create approved public remote | initialize repository under approved owner and push reviewed history | remote URL + secret/history scan | completed — `ziyetsui/ancher-prompt-library` |
| M2A-OS-T05 | Enforce protected release | protected `main`, required checks, CODEOWNERS, owned preview, Workers Builds Git integration | GitHub/Cloudflare policy evidence | GitHub protection/CI completed; Workers Builds Git App pending |
| M2A-OS-T06 | Production deploy/rollback proof | merged SHA on `ancher.us`, www 301, preview version, prior-SHA rollback | Spec 003 M2-GIT-005/006/011/012 | direct Worker release verified; protected-Git SHA deployment proof pending Git App |

The local foundation is implementation-complete but does not count as a public repository or deployment. Remote creation and binding are externally visible release actions and require the approved owner/organization plus Cloudflare GitHub App access.

---

# M2a-Export Implementation Plan

| ID | Task | Output | Verification | Status |
| --- | --- | --- | --- | --- |
| M2A-EXP-T01 | Define public schema and forbidden fields | `packages/content-schema` schemas and validators | schema/private-field tests | completed |
| M2A-EXP-T02 | Implement deterministic exporter | canonical JSON, stable ordering/hashes/indexes, manifest-last | byte-identical replay tests | completed |
| M2A-EXP-T03 | Implement takedown/release resolution | controlled managed-path cleanup, release-SHA resolver | targeted takedown tests | completed |
| M2A-EXP-T04 | Connect Payload approved read model | private CMS adapter maps only public-eligible reviewed records | PostgreSQL export integration test | completed locally |
| M2A-EXP-T05 | Create data-only bot PR | protected integration writes bot branch/PR, never `main` | end-to-end fixture PR rehearsal | remote ready; private exporter credential/bot rehearsal pending |
| M2A-EXP-T06 | Publish first reviewed projection | 100 reviewed items, release manifest and frontend consumption | Spec 003 §16 | pending content/review |

---

# M2b X API Implementation Plan

| ID | Task | Output | Verification | Status |
| --- | --- | --- | --- | --- |
| M2B-X-T01 | Implement API v2 adapter | auth/capability probe, Recent/Archive guards, fields/expansions, valid query compiler | contract tests | completed |
| M2B-X-T02 | Implement durable runner | UTC windows, cursor/page ledger contract, idempotency, 429/reset handling | 20-position crash/resume suite | completed |
| M2B-X-T03 | Implement schedule/removal domain | six-hour/daily/three-day due windows and source-removal events | deterministic scheduler/event tests | completed |
| M2B-X-T04 | Persist operational state in Payload/PostgreSQL | query registry, run/page ledger, locks, SourcePost upsert and migrations | PG integration matrix | completed locally |
| M2B-X-T05 | Wire private jobs | Payload task composition, capability preflight, durable `nextDueAt`, alerts | task/queue integration tests | completed locally; production runner pending host |
| M2B-X-T06 | Exercise authorized API | server secret, plan/endpoint probe, bounded query window and point-in-time evidence | redacted run report | blocked because project `.env` has no token |

Computer Use, a logged-in browser and HTML parsing are prohibited as production source-of-record fallbacks.

---

# SEO Intent-page Implementation Plan

| ID | Task | Output | Verification | Status |
| --- | --- | --- | --- | --- |
| SEO-T01 | Replace old pSEO architecture | Prompt Library site map, families, canonical policy and governed URL registry | architecture/spec consistency scan | completed |
| SEO-T02 | Add search-intent entry points to home | four keyword/outcome collection cards and clearer AI Prompt Library metadata | desktop/mobile render QA | completed |
| SEO-T03 | Generate static collection/model/detail previews | deterministic HTML, metadata, breadcrumb JSON-LD, no-JS content and source links | 21-page generator validation | completed as fixtures |
| SEO-T04 | Enforce index gates | `noindex` incomplete inventory, canonical-only sitemap, real 404 | manifest/route/crawl audit | completed for fixtures |
| SEO-T05 | Consume approved Git projection | released-only materializer; empty/pending data remains noindex and preserves prior release | manifest/SHA integration test | completed locally |
| SEO-T06 | Promote first P0 collections | inventory/editorial/rights gates for AI video, product photography, landing page and TikTok Shop UGC | Spec 003 M2-SEO-001..009 | pending reviewed data |
