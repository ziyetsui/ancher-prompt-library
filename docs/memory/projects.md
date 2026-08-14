# Project Memory

## Current Status

- Stage: validated M1 prototype
- Active milestone: M1 review / M2 sequencing decision
- Owner: ziye / Codex root

## Milestone Plan

| Milestone | Scope | Acceptance Signal | Status |
| --- | --- | --- | --- |
| M0 | Research, reference audit and three detailed specs | Three spec checklists pass with no clarification markers | complete |
| M1 | Static data-driven Luxury Serif prototype | Home, filter/gallery and detail flows run locally and satisfy prototype acceptance gates | complete with manual Safari check |
| M2 | Payload CMS and ingestion integration | Scheduled ingestion, editorial review, localization and publication operate against approved schema | deferred |
| M3 | Production hardening and launch | Legal, performance, accessibility, observability and indexing gates pass | deferred |

## Commit Ledger

| Milestone | Commit | Summary | Verified By |
| --- | --- | --- | --- |

## Parallel Tracks

| Track | Owner | Status | Merge Order | Parallelizable |
| --- | --- | --- | --- | --- |
| Current AI models, X prompts and taxonomy | Terra: models_prompts_research | complete | 1 | yes |
| YouMind routes, fields and interaction patterns | Terra: youmind_site_research | complete | 1 | yes |
| Payload CMS localization and workflow feasibility | Terra: payload_architecture_research | complete | 1 | yes |
| Three canonical specs and prototype integration | Codex root | complete | 2 | no |

## Decisions and Deviations

| PRD Section | Original | Implemented | Reason | Impact |
| --- | --- | --- | --- | --- |
| Orchestrator path convention | Expected global `specs/wN/<slug>/` | Use this project's existing top-level `specs/` | Repository already defines local specs as canonical | No product behavior change |
| Speckit compatibility | Expects `.specify/` runtime | Apply its quality model to three explicit specs and checklists | Repository has no `.specify/` installation | Downstream work reads `specs/index.md` directly |

## Validation Summary

- Commands run: reference inventory, media metadata, screenshot/video review, Chrome route enumeration, Node fixture/schema assertions, Chrome CDP interaction suites, five-viewport overflow checks, axe-core WCAG scans, performance observers and independent Terra review.
- Result: all Chrome/data/UX gates pass; Safari automated compatibility is blocked only by the user's disabled Safari developer automation settings.

## Next Actions

1. Review the local prototype and acceptance report.
2. Decide whether to initialize the open-source repository now or begin M2a Payload/export proof first.
3. Enable Safari Remote Automation or JavaScript from Apple Events for the final Safari compatibility check.
