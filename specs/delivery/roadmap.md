---
title: Ancher Prompt Library — Delivery Roadmap
status: active
updated: 2026-08-15
---

# Delivery Roadmap

## Objective

Deliver a credible, data-driven M1 prototype first, then preserve a direct path to Payload-backed scheduled ingestion and a review-gated open-source release loop. The three canonical specifications remain the source of truth; this file only sequences delivery.

## Milestones

| Milestone | Scope | Exit gate | Status |
| --- | --- | --- | --- |
| M0 — Evidence and specification | Reference audit, current-model research, YouMind route study, Payload/GitHub feasibility, three specifications | All three requirement checklists complete; local links valid; no unresolved clarification | complete |
| M1 — Data-driven prototype | Luxury Serif home, discover/filter state, prompt detail, prompt provenance, copy and safe generator demonstration | Chrome/data/UX gates pass; Safari automation exception is documented with exact enablement step | complete with manual Safari check |
| M2a — CMS/export proof | Payload/Postgres, 100 reviewed items, deterministic public projection, data-only PR, Cloudflare public release, rollback and takedown rehearsal | CMS/export/Cloudflare acceptance suite and immutable Git release trace pass | in progress — CMS/export code and real-PG gates complete; reviewed inventory and protected Git release pending |
| M2a-OS — Open-source delivery foundation | Approved GitHub repository under the selected owner, public monorepo baseline, licences/policies, protected `main`, existing `ancher-us-site` Worker Builds integration and private CMS deployment topology | Production/preview versions, release checks, secret boundary and SHA health probe are verified without publishing raw source data | public repo/protected main and direct Worker release complete; Workers Builds Git App pending |
| M2b — Scheduled ingestion | Authorized source adapter, six-hour hot lane, daily curation, durable three-day integrity pass, operational dashboards | Missed-window recovery, idempotency, quota and freshness SLOs pass | implementation complete locally; live API/host evidence pending |
| M3 — Open production launch | Contribution workflow, legal/security review, generator integration, production locales, SEO and scale hardening | Production launch gates in Spec 003 pass | release gates implemented; content/legal/generator launch pending |

## Delivery sequence

```text
M0 specifications
      |
      v
M1 fixture prototype
      |
      v
M2a private Payload authority -> reviewed public projection -> Git data PR
      |
      v
M2a-OS protected repository -> Cloudflare SHA delivery -> release probe
      |
      v
M2b scheduled collection/enrichment/review queues
      |
      v
M3 community contribution + production generation + locale scale
```

M2a is delivered in three reviewable slices: `M2a-CMS` (Payload/PostgreSQL, localization, translation readiness and versions), `M2a-OS` (open-source repository and Cloudflare delivery foundation), then `M2a-Export` (100 reviewed items, deterministic projection, data PR, release SHA and rollback). A CMS foundation pass does not satisfy the exporter/release/deployment exit gate.

## Fixed architectural decisions

- Payload/PostgreSQL owns private evidence, enrichment, rights and editorial state.
- GitHub contains code, schemas, fixtures and approved public projections; it never receives protected raw source responses or secrets.
- Only an approved, merged data projection can trigger the public frontend release.
- GitHub must not automatically change Payload review or publication state.
- `ancher.us` is delivered from protected `main` through the existing `ancher-us-site` Worker and Workers Static Assets; `www` redirects to the root canonical, and the manifest/responses carry the deployed Git SHA.
- Payload/PostgreSQL and direct X/API jobs remain a private Node-compatible service behind Cloudflare DNS/access controls; source credentials never enter public GitHub release workflows.
- The default public locale is English; original language is retained and every derived translation has provenance.
- A missing source prompt may become a clearly labelled reconstruction, never an alleged original.
- Schedules are wake-ups. Durable `nextDueAt` and logical windows in PostgreSQL determine the real work.

## Default schedule

| Lane | Wake-up | Job |
| --- | --- | --- |
| Hot discovery | `17 */6 * * *` UTC | Query hot model/outcome combinations, snapshot metrics, enqueue candidates |
| Daily curation | `41 2 * * *` UTC | Enrich, translate, deduplicate, recompute heat, prepare review queues |
| Integrity | `23 5 */3 * *` UTC plus durable `nextDueAt` | Revalidate source availability, metrics, model aliases, rights and projection drift |

The three-day job uses elapsed-time eligibility rather than assuming the day-of-month cron is an exact 72-hour timer.

## Dependencies and blockers

| Dependency | Needed for | Current handling |
| --- | --- | --- |
| Authorized X/API or compliant provider access | M2b live collection | M1 uses source-attributed fixtures; credentials remain blocked |
| Translation/reconstruction provider | M2a/M2b automated enrichment | Schema and review states are specified; M1 content is editorial fixture data |
| Media rights policy and takedown owner | Public source media | M1 defaults to drawn previews and may show a `link_only` public post through X's official widget; no third-party media is copied into Git |
| Ancher generator contract | Real generation hand-off | M1 shows payload/destination in a non-destructive demo state |
| GitHub repository and protection rules | M2a public release | Public repo, required CI, linear history and force-push/delete protection are active |
| Cloudflare GitHub App access | M2a-OS public delivery | Still required to bind protected Git SHA deployments and owned previews to the existing Worker |
| Private Node host, managed PostgreSQL and runtime secret store | M2a-OS/M2b | CMS can be locally verified first; production requires backup/restore, private ingress and scheduled-job configuration |

## Scope control

M1 must not claim live crawling, live social counts, production generation or exhaustive X coverage. Any change that introduces those claims moves the work into M2 and requires the matching acceptance gates.
