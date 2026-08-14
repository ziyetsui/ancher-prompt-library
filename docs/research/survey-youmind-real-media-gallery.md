# Survey: YouMind real-media Gallery and prompt-detail reference

Status: Done · Owner: Codex research · Date: 2026-08-15 · Sources: public YouMind pages/HTML plus supplied 2026-08-14 screen captures

## Question

How does YouMind present real image/video evidence on its home Gallery, cards, packs, and prompt details—and which parts can Ancher safely adopt without representing third-party media, social metrics, model claims, or reconstructed prompts as its own?

## Decision

Adopt **media-first evidence within a source-aware card/detail contract**, not YouMind's media redistribution. Ancher should preserve the current drawn `Source-linked preview` treatment until an asset passes an explicit public-media decision. When it does, render the actual asset in its intrinsic ratio, keep ordered multi-media, and place immutable source, metric-snapshot, model-claim, and prompt-provenance data adjacent to it.

Do not force every source into the prototype's current `4 / 3` frame, silently treat a video poster as an image result, or copy YouMind-hosted/X-hosted media merely because it is visible on a public page.

## Evidence and limits

This is a point-in-time public-web and local-reference survey conducted on 2026-08-15. It does not infer YouMind's private ingestion, licensing, moderation, analytics, or authenticated behaviour.

- [YouMind Prompt Library home](https://youmind.com/prompts) currently presents a weekly feature, packs, an eight-item `Hottest This Week` rail, and media/model/category navigation. The rail labels each item with a title, source handle, and model; it does not expose all metrics on the home surface.
- [Image detail: Minimalist Layered Travel Poster](https://youmind.com/prompts/minimalist-layered-travel-illustration-31006) renders three result-image references, full prompt text, author/X destination, English source-language marker, model, categories, and six social counters.
- [Video detail: Water Obstacle Competition Show](https://youmind.com/video-prompts/water-obstacle-competition-show-9047) shows the same identity/provenance/metric stack, explicitly labels the source text `Before translation`, and uses a video-generation CTA.
- [FIFA 2026 Selfie Pack](https://youmind.com/prompts-pack/fifa-2026-selfie-pack) exposes a pack filmstrip, an in-page current prompt, two visual references for that current prompt, author/original link, date, language, categories, and six counters.
- Local captures `references/screenshot-20260814-170616.png` through `references/screenshot-20260814-170716.png` record the desktop presentation. In particular, they show a portrait image centered inside a wider bordered preview, dots for ordered images, author/original-link and metric panels beside the evidence, and the home pack/model/media cards.

The public server-rendered HTML was also inspected on 2026-08-15. It is useful for loading and responsive implementation observations, but it is not a promise of a stable YouMind API or DOM.

## Observed real-media treatment

### Home, packs, and Gallery cards

| Surface | What is displayed | Media behaviour | Information density |
| --- | --- | --- | --- |
| Weekly feature | One large result image, title, `Weekly Featured` status | Local capture shows a portrait `4:5` poster centered in a landscape card rather than cropped to fill it. The card links to the prompt detail. | Title and status only; source/metrics belong downstream. |
| Curated Prompt Pack | Pack title, outcome/summary, prompt count, contributor avatars, representative image and image-position dots | The supplied captures show each pack as a wide card whose inner evidence may be portrait, square, or landscape. The HTML for the current pack uses `object-contain`, not a mandatory crop. | Pack metadata and contributor attribution are compact; a selected member opens a richer detail within the pack. |
| Hottest This Week | Eight compact prompt cards, each with title, creator handle, and model | The live text surface confirms the identity fields. The supplied recording establishes image/video result thumbnails, but not a universal fixed thumbnail ratio. | Deliberately sparse: no full prompt or six-counter grid in the rail. |
| Model/category collection | Result-card media plus title/source/model in collection context | Public pages use heterogeneous source assets; no evidence supports assuming a single image shape. | Model/media/category are browse context, not proof of a verified model claim. |

The important interaction pattern is **a visual result immediately identifies a reusable prompt, while the details carry the proof**. It is not “all social facts on every card.”

### Multi-image and video detail behaviour

```text
Gallery / pack card
    │  one representative asset + count/position affordance
    ▼
Prompt detail
    ├── image: ordered gallery, preserve each intrinsic ratio
    │       example inspected: three image references on one detail
    ├── video: 16:9 controlled player + poster (not an image substitute)
    ├── source/author/language/model/category evidence
    ├── timestamped engagement snapshot
    └── prompt states: original / before translation / usable text / CTA
```

1. **Ordered images are first-class.** The current image detail announces three image instances; the FIFA pack detail announces two. The local pack capture shows pagination dots below the portrait evidence. This supports a stable `position`/`role` array, not a one-thumbnail field.
2. **Aspect ratio is content-derived.** The inspected pack contains real source assets including `900×1125` (`4:5`), `900×900` (`1:1`), `900×1200` (`3:4`), and a notably tall `300×649` image. The viewing frame contains rather than crops them. The image-detail prompt itself requests `4:5`, reinforcing that output ratio is meaningful prompt/result evidence.
3. **Video is a playable medium.** The reviewed Water Obstacle page uses a responsive `aspect-video` (`16:9`) `<video controls>` element with a source-specific X poster and a direct MP4 source. Its visual is not presented as a silent generic image card. This is one observed implementation, not evidence that every YouMind video has the same ratio or delivery policy.
4. **The primary visual gets a different loading priority from secondary media.** In the inspected pack HTML, secondary image and avatar elements use `loading="lazy"` and `decoding="async"`. Images provide responsive candidates/sizes; the primary first image is eligible to load eagerly. The video player uses a poster; no unverified autoplay assertion should be made.

### Provenance, attribution, model, and metrics

YouMind puts this information beside/below the media rather than relying on a watermark:

| Field | Observed on detail | Ancher adoption rule |
| --- | --- | --- |
| Source author | Avatar, `@handle`, and a `View original` outbound action to X | Show creator display name + handle and a clearly labelled source link. Do not make the preview itself the only source link. |
| Publication/language | `Published` date and `Original language` (for example `EN` or `ZH`) | Keep source publication time separate from Ancher capture/revalidation time; retain source language even when English copy is shown. |
| Model | Breadcrumb/model hub and a model name near the prompt | Render `claimed model` unless Ancher's governed model relation is verified. Never promote a source claim to a verified canonical model merely because the page has a model label. |
| Categories | Multiple linked chips | Treat as taxonomy relations; preserve media/model/outcome as separate axes. |
| Social evidence | Likes, views, shares, comments, bookmarks, quotes in six small cells | Render a timestamped snapshot. Use `null`/`—` for unavailable counters, never zero; expose the snapshot time and source. |
| Prompt provenance | Full prompt; video source has a visible `Before translation` signpost | Keep author-original text, approved English normalisation, and reconstruction as distinct labelled sections. A reconstruction needs confidence, evidence basis, method/provider/version, and review state. |

## Current Ancher prototype comparison

The M1 prototype already makes the safety-critical choice correctly: it does **not** pretend that a generated SVG is the third-party result. `prototype/app.js` renders one drawn preview and labels it `Drawn fixture`; it separately gives the user a `View original on {network}` action. It also keeps source language, capture time, availability, heat explanation, metric snapshot note, and original/English/reconstructed prompt blocks distinct.

| Concern | Current prototype | Gap before rights-cleared real media | Recommended change |
| --- | --- | --- | --- |
| Media record | Fixture has `art` and one drawn SVG; it does not carry `sourceMedia[]`. | Cannot express ordered originals, poster vs output, duration, per-item alt text, ratios, or permission decision. | Add a typed ordered media relation; keep `art` only for fixture fallback. |
| Aspect ratio | Gallery and detail preview are both fixed `4 / 3`. | Portrait, square, ultra-tall, and video evidence will be cropped, padded inconsistently, or misrepresented. | Reserve space from stored dimensions; use a bounded contain frame for cards and intrinsic/ratio-preserving viewing on detail. |
| Multi-media | One preview only. | No count, order, gallery state, keyboard navigation, or frame/reference distinction. | Support `media[0]` card representative plus `+N` indicator; expose a labelled ordered gallery on detail. |
| Video | Video fixtures use the same SVG preview as image fixtures. | No poster/play state, duration, captions, or decision whether playback is permitted. | For `allowed` video, use a poster with explicit play control and controls/captions where available; for `link_only`, keep a labelled poster/illustration and an outbound source action. |
| Card metadata | Card shows medium/network label, title, heat, model, primary outcome, source handle and capture date. | Strong progressive disclosure, but no media count/right state; card heat may be mistaken for source popularity. | Add only `N media`, media type/play indicator, and a non-prominent `Source-linked`/`Rights-cleared` state. Keep full metrics in detail. |
| Detail proof | Strong: source link, source language, captured time, availability, claimed/verified model distinction, five counters, and separated prompt provenance. | Missing quotes counter, original published date, revalidation time, per-media attribution/alt/dimensions, and a user-visible rights state. | Preserve the current stack; add the missing facts without collapsing the three prompt states. |
| Loading/mobile | Current Gallery is 3/2/1 columns and the detail becomes one column; fixed SVG dimensions prevent image-layout shift. | Real media needs `width`/`height`, responsive source selection, lazy loading, and a mobile gallery interaction. | Implement responsive images/posters with reserved ratio; mobile gets one visible gallery item with accessible next/previous and count, never a hover-only carousel. |

The exact prototype anchors are `prototype/app.js:241` (sparse Gallery card), `prototype/app.js:470` (detail evidence/provenance), `prototype/styles.css:591` and `:1160` (the two fixed `4 / 3` frames), and `prototype/styles.css:1401`, `:1631`, `:1738` (responsive Gallery/detail states).

## Implementable adoption checklist

### Data and publication gate

- [ ] Model every displayable media item with: stable ID; source-post relation; ordered `position`; `role` (`output`, `reference`, `before`, `after`, `frame`, `poster`, `supplemental`); media type; MIME; width; height; duration; source URL; poster URL; localized alt; source-attribution text; SHA-256/perceptual hash; last source check; moderation state; and public delivery decision.
- [ ] Persist the prompt-level `primaryMediaID` rather than assuming the first array item is the best card visual. Keep the original ordered sequence intact.
- [ ] Split `sourcePublishedAt`, `metricsCapturedAt`, `lastSourceCheckedAt`, and `publicDerivativeCreatedAt`. A UI label saying “captured” must not imply publication date or current engagement.
- [ ] Persist both `claimedModelText` and an optional verified `modelID`; render the former as a claim whenever the latter is absent/unverified.
- [ ] Use the existing `MediaAssets`/`PromptItems` contract in `specs/002-ingestion-cms/spec.md` rather than inventing a UI-only JSON shape. It already requires origin, permissions, dimensions/duration, ordering, moderation, localised alt, delivery decision, ordered gallery, and separate prompt-provenance fields.
- [ ] Fail publication unless each displayed asset has a known ratio/dimensions, non-empty meaningful alt (or explicit decorative reason), rights state, and a source/revalidation record.

### Gallery and card rendering

- [ ] Keep cards concise: representative media; visible media type; title; creator handle; claimed/verified model state; one outcome; heat only if labelled as a scored snapshot; `N media` if more than one; then a single detail action.
- [ ] Render cards with a stable ratio box calculated from stored width/height. For nonstandard portrait/tall output, use `object-fit: contain` against a neutral evidence surface; do not crop a result just to homogenise the grid.
- [ ] Add an explicit video affordance (`Video · 0:30`, play icon with accessible name) only when the record is video. Never imply that a still poster plays if delivery is link-only.
- [ ] Link title/detail action to the internal canonical item. Offer the outbound original source as a separate labelled action in detail; adding it to a card is optional and must not compete with opening the record.
- [ ] Set `width`/`height` or CSS `aspect-ratio` before loading to protect CLS. Generate responsive image candidates and `sizes`; lazy-load offscreen card media, while allowing the LCP hero/first visible card to load eagerly.

### Detail gallery and video

- [ ] Display source evidence before editorial prompt copy on narrow screens. Provide `1 of N`, thumbnails or a labelled list, next/previous buttons, keyboard control, and no essential hover-only UI.
- [ ] Keep every image's intrinsic ratio; full-resolution zoom/download is allowed only if the rights decision permits it. Otherwise do not expose a “download original” affordance.
- [ ] For rights-cleared video, use native/player controls, source-specific poster, duration, transcript/caption track where available, muted/no-autoplay default, `playsinline`, and an explicit fallback source link. Do not prefetch full video for a Gallery card.
- [ ] For `source_embed`/`link_only`, prefer a poster/preview card that opens the source in a new tab or an approved embed. Do not proxy an X video through Ancher storage merely to make the UI feel native.
- [ ] Provide one source block containing creator, source network, original permalink, source publication time, original language, source availability, media rights state, and last revalidation. Keep social counters nearby with “captured at” timestamp and the data-source label.
- [ ] Preserve the existing three prompt states (original evidence, English normalisation, reconstructed prompt); bind any reconstruction to the exact ordered media hashes it used. Copy/generate remains disabled for unapproved/low-confidence reconstruction or unverified model.

### Mobile, performance, and accessibility acceptance

- [ ] At desktop/tablet/mobile, test landscape `16:9`, square `1:1`, portrait `4:5`, tall `300×649`-like, and multi-image/video mix. Verify no crop, no page horizontal scroll, and no DOM-order mismatch.
- [ ] On mobile, use one primary gallery frame rather than an unlabelled horizontal strip; ensure 44px controls, a visible focus ring, and a readable `1 of N` status announced after slide changes.
- [ ] Use `loading="lazy"` and `decoding="async"` for below-fold image/avatars; give the LCP asset appropriately sized eager/high-priority loading. Test slow 3G/Save-Data and verify no full video download before intent.
- [ ] Supply meaningful alt for a result image; use an accessible name such as “Play source video: …” for a poster control; mark decorative generative SVG/background layers `aria-hidden` rather than writing a misleading alt.
- [ ] Test source withdrawal: public media disappears/is replaced by the safe fallback, the original permalink remains as a retraction context if policy allows, CDN variants purge, and no unrelated gallery assets disappear.

## Rights, trust, and safety caveats

1. **Publicly visible is not licensed for Ancher redistribution.** YouMind's use of CMS/X asset URLs, a public poster, or a direct MP4 is evidence of its own delivery decision, not permission for Ancher to download, cache, crop, transform, or rehost the media. The current Ancher policy correctly defaults source media to `link_only`; only a rights review can make a derivative `allowed`.
2. **Preserve source versus derived identity.** A poster is not necessarily an author-approved image; a video thumbnail does not prove a right to play the video; and a generated/drawn fixture must remain visibly labelled. Do not use a source creator's avatar, output, or prompt as Ancher branding/hero art without permission.
3. **Metrics are evidence, not truth at render time.** Store the response timestamp, API/source schema version, and unavailable values as `null`. Do not calculate “live” popularity from a stale snapshot, show a synthetic zero, or rank only on unverified public figures.
4. **Model attribution is a source claim until independently verified.** Keep aliases and creator-described versions separate from the governed model record. A wrong model label can make a prompt unusable and is especially misleading beside a visually persuasive output.
5. **Reconstruction requires stronger disclosure than translation.** It must not visually read as a quoted original prompt. Store confidence, evidence basis, method/provider/version, input media hashes, reviewer, and approval; suppress copy/generation if the review gate fails.
6. **Moderation and takedown are media-specific.** Check sensitive/illegal/impersonation/deepfake risk, creator/subject consent where relevant, platform terms, and source deletion/withholding. A valid request should switch only the affected item to `RIGHTS_HOLD`/`WITHDRAWN`, purge its derivatives, and retain an auditable removal event.

These rules align with the existing ingestion contract: source metrics and ordered media are preserved with dimensions/duration (`specs/002-ingestion-cms/spec.md:263`); media defaults to `link_only` and withdrawal triggers targeted removal (`:272`); and `MediaAssets` includes permissions, hashes, ordering, moderation, alt text, and delivery decision (`:441`). They also preserve the M1 promise that drawn previews are explicitly source-linked rather than redistributed source media (`specs/003-acceptance-quality/spec.md:80`).

## Headline takeaway

YouMind's effective loop is **see a real result → inspect an ordered result gallery → verify author/model/language/metrics → copy or adapt the prompt → return to source/model discovery**. Ancher should adopt that information hierarchy and responsive media discipline, while keeping actual third-party media behind its existing per-asset rights, moderation, provenance, and withdrawal gates.
