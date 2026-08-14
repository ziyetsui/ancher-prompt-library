# Survey: YouMind Prompt Library Gallery reference site

Status: Done · Owner: Codex research · Date: 2026-08-14 · Sources: public YouMind pages, local meeting record, and local screen captures

## Question

Which information architecture, card fields, detail-page fields, and interaction patterns from YouMind's public Prompt Library should inform Ancher's prompt-gallery prototype, without copying a media-first taxonomy that conflicts with Ancher's proposed creator-income / production-scenario positioning?

## Method and evidence boundary

This is a public-web survey, not a code audit. I reviewed the local reference URL (`references/#1 Free AI Prompt Library — Hot AI Prompts Daily - YouMind.webloc` → `https://youmind.com/prompts`), the meeting transcript, six supplied screen captures, and the public HTML rendered by YouMind on 2026-08-14. No logged-in session, private API, or browser-control / Computer Use capability was available in this task, so hover states, actual copy-button behavior, upload completion, pagination/infinite-scroll mechanics, and authenticated saving are intentionally not asserted as facts.

The prompt counts and engagement figures below are point-in-time observations, not stable product requirements. The supplied recording/captures describe the same surface but contain earlier counts; public-page observations are preferred where they conflict.

### Primary sources

- [Prompt Library home](https://youmind.com/zh-CN/prompts) — home sections, counts, categories, model and media entry points.
- [FIFA 2026 Selfie Pack](https://youmind.com/prompts-pack/fifa-2026-selfie-pack) — pack route and pack/detail composition.
- [Water Obstacle Competition Show](https://youmind.com/video-prompts/water-obstacle-competition-show-9047) — video detail route, source data, and post-detail actions.
- [Minimalist Layered Travel Poster Illustration](https://youmind.com/prompts/minimalist-layered-travel-illustration-31006) — image detail route and metadata.
- [GPT Image 2 hub](https://youmind.com/gpt-image-2-prompts) — model landing/list-card anatomy.
- [Profile / Avatar image category](https://youmind.com/prompts/image/profile-avatar) — category/filter/list behavior.
- [Image to Prompt](https://youmind.com/landing/image-to-prompt) — inverse-prompt tool and its explanation model.
- Local: `references/ziye的视频会议.md`, `references/screenshot-20260814-170616.png` through `references/screenshot-20260814-170716.png`, and `references/luxury-serif.md` (visual treatment reference only; it is unrelated to YouMind's IA).

## Observed information architecture

```text
Public marketing shell
├── Global navigation: Overview · Use cases · Skills · Prompts · Pricing · Download · Blog · Updates
└── /prompts  (library home)
    ├── Hero / weekly-featured prompt ───────────────▶ image prompt detail
    ├── Curated Prompt Packs ────────────────────────▶ /prompts-pack/:packSlug
    │   └── ordered prompt strip ─────────────────────▶ prompt detail / pack member
    ├── Hottest This Week ───────────────────────────▶ individual image/video prompt detail
    ├── Browse by Media
    │   ├── Image ───────────────────────────────────▶ /prompts/image
    │   ├── Video ───────────────────────────────────▶ video collection
    │   └── Webpage ─────────────────────────────────▶ webpage collection
    ├── Browse by Model ─────────────────────────────▶ model hub, e.g. /gpt-image-2-prompts
    ├── Browse by Category
    │   └── [media] × [facet: use case/style/subject] ▶ e.g. /prompts/image/profile-avatar
    └── Tools / conversion paths
        ├── image-to-prompt ─────────────────────────▶ /landing/image-to-prompt
        └── photo-prompt / generation ───────────────▶ YouMind product / sign-in flow

Prompt detail
├── breadcrumb: library → media → model
├── title + result-media gallery + short editorial description
├── exact/reconstructed prompt + copy affordance
├── “Generate [media] with Prompt” CTA
├── source author + outbound original-X link
├── published date, original language, category chips, engagement metrics
├── external share affordance
├── platform CTA (“Go beyond generating …” / Explore YouMind)
├── 3-step usage instructions
└── related prompts from the same model + all-category navigation
```

### Page and route inventory

| Surface | Observed route pattern / example | Purpose and entry behavior |
| --- | --- | --- |
| Library home | [`/prompts`](https://youmind.com/prompts) | Editorial landing page. Uses six discrete modules to give newcomers several discovery paths before they need to search. |
| Prompt pack | [`/prompts-pack/fifa-2026-selfie-pack`](https://youmind.com/prompts-pack/fifa-2026-selfie-pack) | A named, dated editorial collection with a reason for inclusion, ordered members, and pack-level update metadata. |
| Image detail | [`/prompts/minimalist-layered-travel-illustration-31006`](https://youmind.com/prompts/minimalist-layered-travel-illustration-31006) | Canonical image-prompt page; slug plus numeric ID provides a human-readable and unique URL. |
| Video detail | [`/video-prompts/water-obstacle-competition-show-9047`](https://youmind.com/video-prompts/water-obstacle-competition-show-9047) | Separate media-prefixed canonical route; same detail template, with video-specific CTA and category set. |
| Image media hub | [`/prompts/image`](https://youmind.com/prompts/image) | Image-specific landing/index. Adds `Prompt to Image` and `Image to Prompt` bridge links, a comprehensive taxonomy, and feature rails. |
| Model hub | [`/gpt-image-2-prompts`](https://youmind.com/gpt-image-2-prompts) | Model-specific, daily-updated list. Its card-level CTA is `Generate image`; cards expose source, recency, output and a clipped/full-copy prompt. |
| Faceted category list | [`/prompts/image/profile-avatar`](https://youmind.com/prompts/image/profile-avatar) | A single selected taxonomy term. Shows count, recency sort, search field, and three facet groups. |
| Reverse-prompt tool | [`/landing/image-to-prompt`](https://youmind.com/landing/image-to-prompt) | Upload/paste/drag image → generate structured prompt → edit/reuse. It makes the library's reverse-engineering promise explicit. |

## What appears on the home page

The home-page order is deliberate and should be preserved conceptually: editorial confidence first, then curated packs, a recency/heat rail, three structural browse modes, a taxonomy index, and tools. The public page declares “30,000+ prompts · updated daily · 100% free”; at capture time it reported 30,907 image, 8,749 video, and 91 webpage prompts. This is a useful trust cue but must be database-derived in Ancher—never typed into the design.

### Home module anatomy

| Module | Visible fields / interactions | Notes from screenshots and public page |
| --- | --- | --- |
| Hero | count/update/free strapline; `AI Prompt Library` heading; value proposition; one weekly-featured result image, title, status label | The featured card is a direct detail-page link. It gives the abstract library a concrete visual specimen immediately. |
| Curated Prompt Packs | pack title; one-line user outcome; editorial “featured reason”/summary; representative image; prompt count; contributor avatars plus overflow count | Three large cards in capture: FIFA 2026 Selfie, MS Paint Redraw, Travel Photo Edit. Pack is a navigation object, not merely a tag. |
| Hottest This Week | “last seven days” explanatory sentence; title, source handle, model for eight featured prompt cards | Heat is edited into an accessible short rail; raw metrics are on details, not overloaded on the home card. |
| Browse by Media | icon; title; model count; prompt count; arrow | Observed: Image, Video, Webpage. A clear mutually exclusive first filter. |
| Browse by Model | provider/model icon; `HOT` badge where applicable; model name; media type pill; current prompt count; `View prompts →` | Example capture models: GPT Image 2, Nano Banana Pro, Seedream 4.5, GPT Image 1.5, Seedance 2.5, Seedance 2.0, Grok Imagine, Gemini 3 Pro. |
| Browse by Category | two media columns (Image Prompt Index / Video Prompt Index); three numbered facet groups: Use Cases, Styles, Subjects; 3 preview terms + `View more` | This makes a large taxonomy scannable without presenting all chips at once. |
| Search/tools/footer CTAs | claims of AI search filtered by model/time/keyword and sorted by views/bookmarks/reposts; Image-to-Prompt converter; internal product CTA | The source describes capabilities, but no unauthenticated search-results interaction was verified in this survey. |

## Prompt content model inferred from real details

The key reusable choice is **provenance beside utility**. A prompt is presented as both a generator input and a sourced social artifact. This directly matches Ancher's requirement for original X post, source media, reverse-engineered prompt, and an internal generation destination.

| Field group | Field(s) observed | Example / presentation | Ancher implication |
| --- | --- | --- | --- |
| Identity | title; canonical slug/ID; media type; model | `Water Obstacle Competition Show Video Prompt`, Seedance 2.5 | `slug` is SEO-facing; use a stable content ID separately. Model must be a relation, not only text. |
| Result evidence | one or more original/result images; gallery/carousel dots in supplied detail capture | Travel Poster has three image assets; FIFA capture shows a two-dot gallery | Preserve original post media with order, type, rights/source URL, alt text, and cached thumbnail state. |
| Editorial framing | short description / why this works | “comprehensive prompt … multi-camera angles and specific time-axis event instructions” | Add `editorialSummary` and `whyNow`; distinguish human editorial copy from quoted source text. |
| Prompt payload | full prompt; in list cards a truncated version linked as `View full prompt & copy`; templates use argument/default syntax in some examples | Image and video details expose the usable text high on page | Store raw source prompt and Ancher reverse-engineered prompt separately, each with language/provenance/confidence. Do not silently overwrite source text. |
| Generation bridge | `Generate Image with Prompt` / `Generate Video with Prompt`; model-supported-platform instructions | Detail page gives copy → open supporting platform → adapt → generate in three steps | Use one primary internal CTA such as `Generate in Ancher`; preserve a visible copy action and external-model fallback. |
| Creator attribution | avatar, display name/handle, author profile link in some video detail, `View original` X link | `@小宇Chengzi`; `@Saul Goodman`; original is outbound X | `sourcePost` needs platform, post ID/URL, author handle/display/avatar, fetched timestamp, and an explicit original-link button. |
| Language | original language ISO-like display (`ZH`, `EN`) | Chinese video source is visibly translated with a “Before translation” label; English image source shows EN | Do not restrict ingestion by language. Retain original language/text and store each localized translation plus its status separately. |
| Taxonomy | category chips spanning use case, style, and subject | e.g. Social Media Post; Photography; Cinematic / Film Still; Influencer / Model | Taxonomy must be multi-select and typed by facet, not a flat string list. |
| Social proof | likes, views, shares, comments, bookmarks, quotes | Video example: 729 likes, 341.5K views, 632 bookmarks; Image example: 242 likes, 201.0K views, 446 bookmarks | Store a metrics snapshot with `observedAt`, and calculate a transparent configurable rank rather than presenting stale counts as live. |
| Sharing | detail-level Share control plus social icon area in supplied screenshot | Native/social-share UI not verified | Ancher can share its canonical detail URL; do not imply an X repost happened. |
| Related discovery | more from same model; all categories; more packs | Six related Seedance 2.5 prompts and all video categories | Retrieval should prioritize same model + compatible goal before generic chronological items. |

### Detail-page interaction sequence

```text
Discovery card / X-import record
          │ click
          ▼
Canonical prompt detail
  ┌─────────────────────────────────────────────────────────┐
  │ inspect original media → understand title/summary        │
  │        │                                                │
  │        ├── view source X post / author (provenance)      │
  │        ├── copy source or reverse-engineered prompt      │
  │        └── Generate in supported workspace (conversion) │
  └─────────────────────────────────────────────────────────┘
          │
          ├── related model/category prompt
          └── return to pack, model, use-case, or tool index
```

## Card patterns observed

### Collection/list card (model hub or category page)

Observed fields are intentionally economical: media label/output, source creator (`BY @handle`), relative/absolute publication time, result thumbnail(s), `View full prompt & copy` with a prompt excerpt, and `Generate image`. Some records are flagged `Featured`; multi-output posts show multiple images and a “View results from other models” affordance. The Profile / Avatar category additionally includes a count (`4163 prompts` at inspection), `Newest` sort label, search input, and facet switchers.

Recommendation for Ancher gallery cards: reserve the first visual area for source media (not a synthetic thumbnail); show a concise title localized to the viewer plus a source-language badge; give model, medium, production scenario, heat score/metric summary, source handle, and publication time; use one action (`Open`) on the card. Keep `Copy` and `Generate` on the detail view or an intentional quick-action layer to prevent a crowded, low-signal gallery.

### Pack card

YouMind's pack has a stronger editorial thesis than a tag-filter: it names a reusable creative moment, explains the job-to-be-done, previews a result, declares number of prompts, and credits contributors. In the pack detail, members have ordinal positions (`01 / 06`) and a written featured reason; this creates a narrative progression instead of an arbitrary list.

For Ancher, translate packs into **Opportunity Plays**: `TikTok Shop UGC Launch`, `DTC product-page conversion`, `viral 3D explainers`, `creator carousel growth`. Each needs an owner/editorial reason, freshness date, prompt count, estimated outcome/goal, and a small featured gallery—not just a saved search.

## Taxonomy comparison and explicit recommendation

YouMind uses a clean three-axis **media × (use case, style, subject)** system. The meeting record explicitly identifies a product divergence: Ancher should support media and model discovery, but lead with “brought by money” / practical production outcomes: monetization, follower growth, e-commerce, and side projects. The recommended hierarchy is therefore:

```text
Ancher home (one primary question: “what outcome are you trying to produce?”)
├── Browse by Opportunity / Production scenario  [primary]
│   ├── Sell: marketplace/e-commerce, DTC, TikTok Shop, affiliate/UGC
│   ├── Grow: X, TikTok, Instagram, YouTube, newsletter, community
│   ├── Launch: landing page, SaaS/product, waitlist, ads, app-store assets
│   ├── Produce: client creative, brand system, video, education, 3D/assets
│   └── Automate: research, content pipeline, agent/workflow, localization
├── Browse by Model                              [secondary, freshness-led]
├── Browse by Medium                             [secondary: image/video/web/...]
├── Browse by Craft facet                        [filters: visual style/subject/output]
└── Curated Plays + Trending imports             [editorial / time-sensitive]
```

This preserves YouMind's comprehensibility while avoiding the failure mode in the meeting notes: a technically neat media index that does not tell creators how the result advances revenue or distribution.

## Patterns to adopt and patterns to avoid

### Adopt

1. **Two entry layers: edited and exhaustive.** Use a small “Trending now” rail plus curated opportunity packs on the home; reserve full filtering/search for collection pages. This makes a large and fast-changing corpus feel curated.
2. **Canonical, source-backed detail pages.** Put original media, exact source post, normalized display copy, translation provenance, reverse prompt, and internal generation CTA on one URL. These are the units worth indexing, sharing, and localizing.
3. **Typed multi-axis taxonomy.** Keep `medium`, `model`, `useCase/scenario`, `style`, and `subject` independently queryable. One prompt can live in several paths without duplication.
4. **Heat as evidence, not only a badge.** Retain a metric snapshot and timestamp; show why a record is trending. YouMind exposes a useful minimum of likes/views/shares/comments/bookmarks/quotes.
5. **Reverse engineering as a first-class tool.** The Image-to-Prompt page decomposes output into subject, style, lighting, camera, and mood. Apply that transparent anatomy to Ancher's generated/reconstructed prompts, including an “AI-reconstructed” label and editor review state.
6. **Language transparency.** Ingest all languages, localize to the viewer's display language, show the source-language code, and preserve original prompt/text. The video detail's `Before translation` signpost is a good trust pattern.
7. **Pack as editorial object.** Let an opportunity pack have title, thesis, prompt order, selection criteria, update date, and contributors—not merely a query alias.

### Avoid

1. **Making social metrics look live when they are imported snapshots.** Display “captured 2h ago” / “last refreshed” and use a rank explanation. Raw X engagement can change, be unavailable, or be private.
2. **Flattening the original and reconstructed prompt into one text box.** This loses attribution and makes reverse engineering appear to be an author quote. Always label the source, translation, and reconstruction independently.
3. **A media-first home information architecture.** It is excellent for browsing images; it is insufficient for Ancher's “find a way to make/grow/launch” intent. Put scenario/outcome before medium.
4. **Overloading gallery cards with all metrics and CTAs.** Gallery cards should let media and a concise promise win. Put full prompt, granular metrics, share, and generation in detail.
5. **Using model names as an uncontrolled free-text tag.** Models evolve quickly and have aliases/versions. A governed model registry with release/status metadata is necessary for the requested latest-model crawling.
6. **Treating image-to-prompt as ground truth.** It is a hypothesis generator. Store confidence and a review workflow; do not claim the original artist/model used the reverse-engineered wording.

## Explicit Ancher prototype guidance

The parent spec should implement the following reference-informed surfaces, while maintaining the visual direction in `references/luxury-serif.md` independently from YouMind's card aesthetic:

| Prototype surface | Minimum visible content | Reference rationale |
| --- | --- | --- |
| `/` / library home | lead proposition; 1 featured visual; three Opportunity Play cards; Trending rail; Browse by model/medium; compact category index | Reuses YouMind's progressive-disclosure cadence but makes outcome first. |
| `/plays/:slug` | play thesis, goal tags, freshness, ordered prompt-gallery, expected output/CTA | Stronger equivalent of YouMind pack for monetization/creator scenarios. |
| `/prompts/:slug` | original-media gallery; localized title/summary; model/medium/scenario; tabs/sections for original prompt, available translations, reverse-engineered prompt; original X card/link; observed metrics; Generate in Ancher; related prompts | Preserves both usefulness and provenance requested in the brief. |
| `/models/:slug` | model identity/status, supported mediums, latest/trending gallery, filters | Mirrors useful model hub behavior without freezing counts into static copy. |
| `/discover` | search, taxonomy filters, sort by recent/heat/bookmarks, stateful URL filters | Consolidates collection behavior seen in category/model pages. |
| `/tools/image-to-prompt` (later) | input drop zone, extracted structured sections, editable prompt, provenance/warning | The tool gives a transparent origin for reconstructed prompts, but does not need to be faked in the initial visual prototype. |

### Prototype field priority

For a believable first gallery, each seeded prompt needs: `title_original`, `title_localized`, `medium`, `model`, `scenario`, `sourceMedia[1+]`, `sourceAuthor.handle`, `sourcePost.url`, `publishedAt`, `sourceLanguage`, `engagementSnapshot`, `sourcePromptOriginal?`, `translations[]`, `reversePrompt?`, `reversePromptLanguage`, `reversePromptConfidence`, `category facets`, `summary_localized`, and `generationDestination`. This is the smallest set that can faithfully render home, gallery, and detail without placeholder-only behavior while accepting every source language.

## Open questions

1. **Actual public search interaction and URL contract.** The public site claims filters by model/time/keyword and sorts by engagement, but the unauthenticated crawler did not expose actual query parameters. Verify in an interactive browser before copying interaction semantics.
2. **Source-media licensing and storage.** A production implementation needs a policy for embedding/caching X media, removals, attribution, and permission notices; this survey only records that YouMind displays result media and links to the original post.
3. **Payload localization workflow.** Confirm the target Payload version and decide whether `original`, `en`, and generated locales live in localized fields, a translation collection, or both. The UI requirement is clear; the CMS data decision needs a focused technical spike.
4. **Heat score.** Choose transparent weights and decay period after examining accessible X data quality. No scoring formula was visible on YouMind's public pages.

## Headline takeaway

YouMind demonstrates a strong prompt-library conversion loop—**discover a visual result → trust its source and metrics → copy/adapt the prompt → generate → continue via related taxonomy**. Ancher should retain that loop and its provenance fields, but make production opportunity / creator-income scenario the primary entry point, with model, medium, and visual facets as powerful secondary routes.
