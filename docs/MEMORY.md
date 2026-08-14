# MEMORY

Shared working memory for this repository. Update this file whenever project-level state or process changes.

## Current Snapshot (2026-08-15)

- Product stage: M2 local foundation approved; production content and external-service release gates remain open.
- Latest public Worker release: `3455e1bf6f34ff85360f722eb0fd3d221a355b75` on `ancher.us` (Cloudflare deployment `b2e2d598-90e2-418b-9202-c6c735d7b4dc`).
- Public content state: empty reviewed projection; fixture and SEO previews intentionally remain `noindex,follow`.
- Public repository: `https://github.com/ziyetsui/ancher-prompt-library`; protected `main` and required CI are active.
- Active focus: deploy the source-linked X fixture update, Cloudflare Workers Builds Git binding, managed CMS/PostgreSQL, official X API capability probe and first reviewed data release.

## Memory Map

- Team memory: `docs/memory/team.md`
- Project memory: `docs/memory/projects.md`
- Daily logs: `docs/memory/YYYY-MM-DD.md`
- Blocked credentials: `docs/memory/blocked-credentials.md`

## Resume Checklist (Any Agent)

1. Read project-level `AGENTS.md` when present.
2. Read the canonical specs under `specs/`.
3. Read `docs/memory/projects.md`.
4. Read latest `docs/memory/YYYY-MM-DD.md`.
5. Confirm current version and open blockers before implementing.

## Active Risks / Watch Items

- X data access, rate limits, deleted posts, engagement drift and media licensing can prevent full-fidelity ingestion.
- Model names in user language may be aliases or future/unverified versions; use current primary-source evidence.
- Reverse-engineered prompts are hypotheses and require provenance, confidence and human review.
- Payload CMS feasibility is confirmed for the specified field localization, versions/drafts, RBAC, media and job queues; live providers and credentials remain deferred to M2.

## Latest Changes

- Read the YouMind reference page through the user's open Chrome tab and enumerated public routes without mutating browser state.
- Reviewed six screenshots, the 12:56 screen recording, meeting transcript and Luxury Serif visual specification.
- Completed three parallel Terra research tracks plus a GitHub-first follow-up.
- Completed and validated the three canonical specs before code.
- Built the M1 Luxury Serif prototype, fixed all independent-review P0/P1/P2 findings and recorded quantitative evidence in `specs/delivery/m1-acceptance-report.md`.
- Implemented Payload/PostgreSQL, X API scheduling/persistence, revision-bound review, deterministic public export and released-only SEO materialization.
- Passed 43 default CMS tests, 7 real-PostgreSQL integration tests, the production build, open-source boundary tests and Wrangler dry-run.
- Published a safe fixture release to the existing `ancher-us-site` Worker; no fixture is indexable before reviewed data exists.
- Added ten lazily hydrated, source-linked official X embeds for the `noindex` homepage fixture after the authorized Twitter241 preflight returned a monthly-quota HTTP 429; the production official-X ingestion boundary remains unchanged.
