---
title: Ancher Prompt Library — Key Decisions
updated: 2026-08-15
---

# Key Decisions

| ID | Decision | Rationale | Consequence |
| --- | --- | --- | --- |
| KD-001 | Lead home discovery with creator outcomes, then models and media | The user is looking for useful production and monetization patterns, not only a model directory | Five primary outcomes anchor home, taxonomy and filtering |
| KD-002 | Adapt YouMind's result → provenance → prompt → generate → related loop without copying its brand | The loop is useful and verified; the opportunity-first IA is differentiated | Detail pages preserve the loop while home composition and visual language remain Ancher-specific |
| KD-003 | Use the supplied Luxury Serif system for M1 | It gives a coherent editorial identity and explicit motion rules | Near-black/paper stages, serif display, ice marks, hairlines, zero radii and drawn decorative imagery are binding |
| KD-004 | Treat `Seedance 2.5` and `K3` as unverified claims until official canonicalization | Research verified Seedance 2.0; `K3` is ambiguous and may refer to Kling 3.0 | Aliases may be collected, but cannot become verified public model cards automatically |
| KD-005 | Preserve original prompt and source language while making reviewed English the public default | The corpus is global and English comparison is a product goal | English is required for publication; original and derivation metadata remain inspectable |
| KD-006 | Separate author-provided, thread-provided, translated and reconstructed prompts | A useful reconstruction is still inference | Provenance labels, confidence, evidence basis and reviewer state are required before actions |
| KD-007 | Payload/PostgreSQL is private operational authority | Editorial review, rights, source evidence, retries and localization need database semantics | Git is an approved public projection and release log, not the editorial source of truth |
| KD-008 | Export approved public data through deterministic, data-only GitHub PRs | This makes open-source changes reviewable and reproducible | Only protected merge SHAs publish; Git never reverse-publishes into Payload |
| KD-009 | Use 6-hour, daily and durable three-day job lanes | Hot discovery, enrichment and integrity have different costs and urgency | PostgreSQL logical windows and `nextDueAt` recover delayed or missed cron wakes |
| KD-010 | Build M1 as a dependency-light static prototype | The first decision needed is experience and data-contract validation, not framework lock-in | `prototype/` uses HTML/CSS/JS fixtures; Payload/Next.js starts in M2a |
| KD-011 | Use drawn, source-linked preview art for M1 | Source attribution can be tested without redistributing third-party media | Every preview is labelled as a prototype rendering and links to its evidence source |
| KD-012 | Treat repository publication as a gated release action, not a silent side effect | The working directory is not currently a repository; creating a public remote exposes code and public data and requires owner authority | The open-source/deployment plan is binding, but initialization, remote creation and push occur only in the dedicated release milestone after repository-owner and Cloudflare access are available |
| KD-013 | Split M2a into CMS, open-source delivery and export slices | The database-backed editorial system, public repository/edge delivery and public projection have different operational risks | CMS completion can be verified without implying the repository, deployment, exporter, data PR or release loop is finished |
| KD-014 | Keep PostgreSQL access native to Payload; treat database MCP as optional operations tooling | Application migrations, tests and open-source development must not depend on an assistant connector | Local Docker and any standard managed PostgreSQL use the same `DATABASE_URI`; Cloudflare remains the public edge |
| KD-015 | Use `translationStatus` plus an English revision hash as locale workflow authority | Payload localization fallback is useful but can hide missing/stale translations, and localized draft status is not the business gate | Every ready translation is traceable to an approved English revision; stale or fallback content is explicit |
| KD-016 | Use protected GitHub `main` as the only public release gate and Cloudflare as the public delivery edge | A reviewed public projection needs a reproducible SHA, while the public website needs fast global delivery and previewable changes | A data-only PR merge to protected `main` deploys `ancher.us`; every response/manifest reports that SHA, and rollback is a Git SHA rollback rather than a CMS reverse-sync |
| KD-017 | Keep direct X/API execution and all source credentials in the private CMS job runtime | GitHub Actions are public-code automation and must not become the durable host for raw source access or high-value bearer tokens | GitHub may wake an authenticated job and create export PRs, but it never receives `X_BEARER_TOKEN`, `DATABASE_URI`, Payload admin secrets or raw source responses |
| KD-018 | Reuse the existing `ancher-us-site` Cloudflare Worker with Static Assets; isolate Payload behind a private Node-compatible service | Root and `www` are already Worker custom domains, while Payload v3 + PostgreSQL has server/database requirements that must not be assumed compatible with the edge runtime | `ancher.us` is built from approved Git data through Workers Builds; `www` redirects to the root canonical; `cms.ancher.us` stays private. An OpenNext/SSR migration requires an explicit compatibility pass |

## Change policy

Any later implementation that reverses KD-004, KD-006, KD-007, KD-008, KD-016 or KD-017 requires an explicit decision record because those choices protect provenance, publication authority and source credentials. Visual and framework choices may evolve as long as their user-facing acceptance gates continue to pass.
