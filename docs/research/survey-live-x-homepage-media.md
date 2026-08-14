# Survey: live X homepage-media candidates via Twitter241 RapidAPI

Status: Blocked · Owner: Product research · Date: 2026-08-15 · Captured: 2026-08-14T17:43:57Z

## Question

Can an authorized API-only collection pass identify 8–12 strong X posts with
returned image/video preview media for an Ancher homepage across AI prompt/model
play, e-commerce, web, 3D, and creator-commerce workflows?

## Decision

No candidate is reported until the authorized provider returns it. The first
authenticated provider request ended with HTTP 429 because the account's monthly
request quota is exhausted, so this survey has **zero verified candidates**. It
does not invent post IDs, authors, media, metrics, or prompt availability from
web search, browser views, or memory.

This is a one-off research path through `twitter241_rapidapi`, an authorized
third-party provider. It is explicitly **not** the official X API v2 and must
not replace or modify the production official-X adapter.

The quota failure does not require the visual prototype to invent media. The
homepage now has a separate, explicitly non-ingestion display lane: ten public
posts found through public index evidence are rendered with X's official widget
and retain a visible original-post link. They are not written to the API
candidate import, are not described as API results, and their media is not
downloaded into Git or Ancher storage.

X documents that an embedded public post can display its uploaded photos and
videos and that protected/deleted content ceases to render in the embed. It also
documents that X for Websites can receive page, IP, browser and cookie data;
the implementation therefore requests `dnt: true`, hydrates embeds lazily and
keeps an outbound-source fallback. See [How to embed a post](https://help.x.com/en/using-x/how-to-embed-a-post)
and [X for Websites ads, information and privacy](https://help.x.com/en/x-for-websites-ads-info-and-privacy).

## Public-embed prototype set

The following sources were independently checked through X's public oEmbed
surface before inclusion. Their visible counters are point-in-time public-index
snapshots captured for the fixture, not official API snapshots. Each count was
manually transcribed from an exact-permalink public search result at the item's
recorded `capturedAt` time; the method is stored per record as
`public_search_index` / `exact_permalink_search` with `apiVerified: false`.
These counts are editorial discovery evidence, not reproducible live metrics.
The display is source-linked and `noindex`; production promotion still requires
the normal Payload rights, editorial, availability and revalidation gates.

| Production lane | Public source |
| --- | --- |
| Seedance prompt collection | [TechHalla: seven Seedance 2.0 prompts](https://x.com/techhalla/status/2040891856309952988) |
| Seedance action video | [Fakhr: train-top action prompt](https://x.com/iamfakhrealam/status/2041485269602631944) |
| Cinematic image prompt | [ÀBDŪLLÂH: giant-moon portrait](https://x.com/itxabdullaa/status/1977703770285867218) |
| Compact-camera image prompt | [Mira: Canon IXUS portrait](https://x.com/xmiiru_/status/2004374891165110415) |
| Kling video case | [Future Stacked: Kling 3.0 example](https://x.com/FutureStacked/status/2023716668527231206) |
| E-commerce/product image | [Kaan: annotated Air Jordan infographic](https://x.com/kaanakz/status/2017678718882476378) |
| Web/front-end workflow | [damien: component-first Lovable design](https://x.com/damienghader/status/2062156647246475290) |
| Text-to-3D/research | [Lianhui Qin: SimWorld](https://x.com/Lianhuiq/status/1995585268121002381) |
| AI-video evaluation | [Artificial Analysis: pseudonymous arena model](https://x.com/ArtificialAnlys/status/2041591989083500933) |
| Creator/video collaboration | [UI/UX Savior: collaborative AI-video board](https://x.com/UiSavior/status/2021227878101159973) |

The implementation uses X's supported `widgets.createTweet` path instead of a
hand-built `/embed/Tweet.html?id=…` URL. Direct iframe construction was rejected
during visual QA because it produced a blank/Not found surface without the
signed widget parameters. Every widget keeps a drawn local failure state and a
separate `Open original` action.

## Provider and capability checked

RapidAPI requires the `X-RapidAPI-Host` and `X-RapidAPI-Key` headers for Hub
requests. [RapidAPI authentication documentation](https://docs.rapidapi.com/v2.0.0/docs/configuring-api-authentication)
documents that contract. The provider's generated consumer contract exposes
`GET /search-v2` for X search with required `query`, `type`, and `count`, plus
an optional `cursor`; its search types include Top, Latest, Videos, Photos, and
People. [Twitter241 endpoint contract](https://pypi.org/project/bach-twitter241/)

The actual capability probe used the provider host
`twitter241.p.rapidapi.com`, endpoint `/search-v2`, `type=Top`, `count=10`, and
the narrow discovery text `"AI image" prompt`. It returned HTTP 429 with the
provider's monthly-quota-exhausted classification. No cursor, request headers,
credential value, or quota-account identifier is recorded in a public file.
The ignored private capture is
[`imports/x-homepage-candidates-private.json`](../../imports/x-homepage-candidates-private.json).

## Intended discovery lanes

Once quota is available, run the following API queries without browser or HTML
fallback, then retain only original posts whose response contains actual
image/video preview media:

| Lane | Provider query | Search type |
| --- | --- | --- |
| AI prompt/model play | `(AI image OR image generation) (prompt OR workflow)` | Photos |
| AI video/model play | `(AI video OR video prompt) (prompt OR workflow)` | Videos |
| E-commerce | `(TikTok Shop OR UGC ad OR product ad) (prompt OR workflow)` | Top |
| Web | `(landing page OR web design OR Framer) (prompt OR breakdown)` | Photos |
| 3D | `(image to 3D OR text to 3D OR 3D model) (prompt OR workflow)` | Top |
| Creator commerce | `(creator commerce OR creator product OR digital product) (prompt OR workflow)` | Top |

The public-safe candidate projection at
[`imports/x-homepage-candidates-public.json`](../../imports/x-homepage-candidates-public.json)
defines the fields required only when the provider actually returns a candidate:
post ID/permalink, author, source-language summary, source timestamp, captured
public metrics, media key/type/URL/preview/dimensions, model/category, and
author-prompt availability. The current list is intentionally empty.

## Rights and embedding caveats

Returned media would be source evidence, not a license. Per the ingestion
specification, source media is `link_only` by default: an API response does not
grant copying, transformation, or redistribution rights. A candidate therefore
cannot be put on the public homepage until editorial and rights review establish
the media-delivery decision; removed, protected, challenged, or unavailable
sources must enter rights hold/withdrawal.

An X permalink or an embeddable public post is attribution, not permission to
host the media. Preserve source order and timestamped metrics privately; public
release must exclude provider credentials, response headers, cursors, raw
responses, and unapproved full-resolution media.

## Re-run condition

Renew or upgrade the authorized Twitter241 RapidAPI quota, run the six lanes,
hydrate the top results, and select 8–12 candidates only after verifying every
required field from the returned provider payload. The production `XApiV2Adapter`
remains the source-of-record implementation for production ingestion and needs a
valid `X_BEARER_TOKEN`; it was not used or changed in this survey.
