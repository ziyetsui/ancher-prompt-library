---
title: Ancher Prompt Library — Improvements Review
updated: 2026-08-14
status: active
---

# Improvements Review

## M0 specification review

### Improvements incorporated

1. Replaced a flat media/model taxonomy with three intersecting axes: Model, Production Category and Money/Creator Outcome, plus Trending.
2. Added model-alias governance so an exciting social label does not silently become a false canonical version.
3. Separated original, translated and reconstructed prompt text, with confidence and reviewer requirements.
4. Added the original media/source gallery and engagement snapshot as first-class evidence rather than burying attribution in metadata.
5. Converted one-time scraping into three durable job lanes with idempotency, deduplication, retry and missed-window recovery.
6. Added Payload collections, localization, drafts/versions, RBAC and review cases instead of treating the CMS as a generic admin panel.
7. Defined a private/public boundary and deterministic Git projection for a future open-source repository.
8. Added quantitative M1/M2/M3 gates so the prototype cannot be mistaken for the live ingestion system.

### Important cautions retained

- “All of X” is not a defensible completeness claim. Coverage is measured against an explicit query matrix and authorized source window.
- Social counts are captured observations with timestamps, not stable facts.
- Public social search may miss replies and region/login-dependent content; thread completeness must be recorded.
- A reverse prompt is a reviewed hypothesis, not proof of the author's original method.
- Media rights, deletion and takedown status remain independent of prompt usefulness.

## M1 review queue

The following items must be assessed after implementation:

- visual fidelity at 1440×900 against the supplied Luxury Serif direction;
- information density and scan order against the supplied YouMind screenshots/video;
- usability at 390×844 and 320×568;
- keyboard/focus behavior through filtering, dialog, copy and demo generation;
- whether fixture and reconstruction labels are impossible to miss;
- whether the ice accent remains rationed;
- whether scroll choreography adds meaning without hiding content;
- whether the static architecture can map cleanly to the Spec 002 public projection.

Findings, accepted fixes and deferred improvements will be appended here after the independent review.

## M1 independent review outcome

The independent Terra review completed two read-only passes. All findings were accepted and fixed:

1. Expanded Search to prompt bodies and evidence basis.
2. Added Production, Prompt Task, Language and Time facets with full URL restoration.
3. Added URL-direct detail focus restoration.
4. Locked generation for unverified model records while preserving safe copy where editorial review allows it.
5. Made Original, English and Reconstructed provenance three permanent, explicit detail sections.
6. Kept a primary Create action visible beside Menu on small screens.
7. Raised mobile body/prompt text to at least 16px.
8. Added a no-`mix-blend-mode` navigation fallback and active-chip focus return.
9. Raised filter chips to 44px and every metadata declaration to at least 10.5px.
10. Added the explicit 30-day heat-ranking window to prompt detail.

Final review state: no unresolved P0/P1/P2 code finding. The only remaining manual verification is Safari compatibility because the installed browser has both supported automation settings disabled.
