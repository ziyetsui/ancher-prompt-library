---
title: Ancher Prompt Library — M1 Acceptance Report
status: pass-with-one-manual-browser-check
tested: 2026-08-14
release: fixture-2026.08.14-r1
---

# M1 Acceptance Report

## Outcome

The data-driven prototype passes the required Chrome, data, functional, responsive, trust, motion, accessibility and local performance gates exercised below. One manual compatibility check remains: Safari 26.3.1 is installed, but its `Allow Remote Automation` and `Allow JavaScript from Apple Events` settings are disabled, so automated Safari interaction could not be authorized from this task.

This limitation does not affect the Chrome-tested prototype or its files. It is recorded rather than silently counted as a pass.

## Test environment

| Item | Value |
| --- | --- |
| Date/time zone | 2026-08-14 / Asia-Shanghai |
| Local server | Python `http.server` at `http://127.0.0.1:4173` |
| Primary browser | Chrome 151.0.7922.138 / CDP 1.3 |
| Accessibility engine | axe-core 4.10.3, WCAG 2.0 A/AA + 2.1 AA + 2.2 AA tags |
| Prototype release | `fixture-2026.08.14-r1` |
| Source files | `prototype/index.html`, `styles.css`, `data.js`, `app.js` |

## Data gates

| Gate group | Result | Evidence |
| --- | --- | --- |
| Volume | pass | 10 PromptItems, within 8–16 target |
| Outcomes | pass | 5/5 primary outcomes have at least one item |
| Production coverage | pass | 34 distinct production/craft tags; e-commerce, creator, web/front-end and 3D/spatial present |
| Media | pass | Image, Video, Web and 3D present |
| Models | pass | 5 verified governed models plus explicit unknown record |
| Provenance | pass | 10/10 have exact source URL, creator/handle, source language and captured time |
| Prompt provenance | pass | 10/10 declare author-provided, thread-provided or reconstructed; every published reconstruction contains confidence and evidence basis |
| Metrics | pass | Unknown metrics remain null and render as `—`; no synthetic zero exists |
| Alias safety | pass | `Seedance 2.5` and `K3` occur only in claimed/unverified metadata, never a verified canonical model |
| Fixture honesty | pass | Hero, gallery, detail, generation and footer expose fixture/demo status and release ID |

Automated fixture integrity ran with Node after loading `data.js`; result: 10 prompts, 5 outcomes, 5 verified models, 4 required media and zero errors.

## Functional gates

### Home and discovery

- Home rendered Hero, 5 Opportunity Plays, 10 Trending fixtures, 5 Outcomes, 6 model rows, the four-step Process and Category index with no runtime error.
- Opportunity Play selection produced a two-item member set and persisted `?play=tiktok-shop`.
- Search finds title, creator, model, category and prompt-body text. Query `controlled highlights`, present only in prompt text, returned the correct single item.
- Outcome, Model, Medium, Production, Prompt Task, Language and Time facets combine as intersections and persist in the URL.
- Trending and Newest produced different deterministic first items.
- Active chips are individually removable and return focus to the corresponding control; Clear All restores all 10 fixtures.
- A no-match query showed the recovery state, and `Show all prompts` restored the gallery.
- URL reload restored query, all extended facets, sort and an open prompt detail.

### Detail, trust and hand-off

- Detail identity, source link, creator, language, captured time, source availability, 30-day ranking period and metrics matched the selected fixture.
- Detail always exposes three distinct sections: Original Source Prompt, English Normalization and Reconstructed Prompt.
- Missing source prompts say `No author-provided prompt was found in the captured source.`
- Author-linked prompt evidence remains link-only; the full source text is not falsely mirrored.
- A reviewed working prompt copied successfully and announced completion in a live status region.
- The generator demonstration exposed destination, model, payload, source item and release without calling a model or spending credits.
- Low-confidence/unreviewed reconstruction disabled both copy and generation.
- A verified prompt using an unknown model allowed copy but disabled generation with `Generation locked · model unverified`.
- Three related items opened in the same dialog; Escape closed the dialog and restored focus to the original gallery trigger.
- A URL-direct detail close restored focus to its matching card or the Search control instead of `<body>`.

### Motion

- Hero position, scale, alpha and vignette changed as separate root properties.
- Opportunity rail overflow measured 650px at 1440px; midpoint translation was -325px and the final distance aligns the final card with the shell.
- Process intervals produced exactly `01/02/03/04`, cumulative active counts `1/2/3/4`, and four materially different canvas figures.
- Scroll work is coordinated through one requestAnimationFrame loop; canvas DPR is capped at 2 and drawing pauses while hidden.
- Reduced motion converts all pinned stages to document flow, removes continuous transforms and reveals content immediately.

## Responsive gates

| Viewport | Page overflow | Gallery columns | Minimum tested control target | Shell width |
| --- | ---: | ---: | ---: | ---: |
| 1440×900 | 0px | 3 | 44px | 1317.59px |
| 1024×768 | 0px | 2 | 44px | 936.95px |
| 768×1024 | 0px | 2 | 44px | 683.52px |
| 390×844 | 0px | 1 | 44px | 347.09px |
| 320×568 | 0px | 1 | 44px | 284.80px |

At 320px, Wordmark, Create and Menu remain simultaneously available; the detail is a single 320px column with zero internal horizontal overflow. Mobile body/prompt text is at least 16px and metadata is at least 10.5px.

## Accessibility gates

Automated axe scans:

| Surface | Violations | Pass rules | Incomplete/manual rules |
| --- | ---: | ---: | ---: |
| Desktop home | 0 | 31 | 2 |
| Desktop open detail | 0 | 21 | 2 |
| 320px mobile home | 0 | 31 | 2 |

The two incomplete rule families required visual/manual interpretation because of canvas/mixed backgrounds. Manual checks confirmed:

- one H1 and no duplicate IDs;
- no unlabeled button, link or form field;
- drawn preview SVGs have accessible labels and all decorative canvases are hidden;
- native dialog Escape and focus restoration work;
- no status depends only on color;
- inactive process copy remains contrast-compliant rather than using whole-row opacity;
- all tested visible controls meet the 44px product target.

## Performance gates

Measured in Chrome over the local server with cache disabled:

| Metric | Result | Gate |
| --- | ---: | ---: |
| LCP | 172ms | ≤2.5s desktop |
| CLS | 0.00226 | ≤0.05 |
| Long tasks | 0 | no task >100ms |
| Total transferred resources | 101,851 bytes | ≤2.0MB |
| Local transferred resources | 101,006 bytes | informational |
| JavaScript transferred | 69,965 bytes | ≤200KB uncompressed prototype budget |
| Prompt-body search response | 41.7ms | <50ms |
| DOM interactive | 167.2ms | informational |
| Runtime errors | 0 | zero |

## Visual review

Manual screenshots at 1440×900 confirmed:

- near-black serif hero, ice italic clause and 46-line contour field;
- tinted paper horizontal editorial rail with generated instrument-body plates;
- two-row complete discovery filter matrix and a three-column source-linked gallery;
- near-black process stage with cumulative steps and redrawn diagram;
- zero structural radii, hairline rules, hard offset depth and rationed ice accent;
- drawn decorative/source-linked preview art with no unlabelled redistributed third-party media.

## Independent review

An independent Terra reviewer completed two read-only passes. The first found seven P1/P2 issues; all seven were fixed and verified. The second found no P0/P1 and three final P2 issues: a 34px filter-chip override, four 10px metadata declarations and a ranking window without duration. Those were fixed to 44px, 10.5px and an explicit 30-day window, then rechecked locally.

## Remaining manual check

Safari 26.3.1 is installed. Both supported automation paths returned explicit configuration blockers:

- Apple Events: `Allow JavaScript from Apple Events` is disabled.
- SafariDriver: `Allow Remote Automation` is disabled.

Before calling cross-browser M1 fully signed off, enable either Safari setting and repeat home, filter, dialog/copy/close, reduced-motion and 320px overflow checks. No credential or source-access blocker affects the prototype itself.

## 2026-08-15 source-linked X Gallery addendum

The later homepage-media request replaces all ten drawn-only Gallery surfaces with source-linked public X displays while retaining the drawing underneath as the deterministic refusal/error state. It does not change the production ingestion decision: the authorized Twitter241 capability preflight returned HTTP 429 for exhausted monthly quota, no API candidate list was fabricated, and no third-party image/video was copied into Git or Ancher storage.

Evidence:

- all ten selected public post URLs returned an eligible response through X's public oEmbed surface before fixture inclusion;
- X's supported `widgets.createTweet` flow is loaded once, lazily hydrated with `dnt: true`, and paired with a visible `Open original` action;
- a hand-built `/embed/Tweet.html?id=…` experiment rendered blank/Not found and was rejected before release;
- desktop visual QA at 1440px showed real X image/video evidence in a three-column Gallery; the widget is scaled inside the bounded evidence frame so media remains visible rather than leaving a text-only crop;
- mobile visual QA at 390px showed a one-column Gallery, real video/image preview, 0px horizontal overflow and the existing 44px navigation controls;
- ten Gallery widget hosts plus a duplicate detail-dialog host were hydrated in one scripted traversal with zero runtime/network loading errors; source refusal and widget timeout return to the labelled local drawing;
- CSP admits only X's official widget script/frame hosts plus the pre-existing exact origins; media-host allowlists remain restricted to `pbs.twimg.com` and `video.twimg.com` for an eventual rights-approved direct-media record;
- the fixture release is `fixture-2026.08.15-x-embed-r1`, remains `noindex,follow`, and labels its counters as public-index snapshots rather than live or API-derived values.
