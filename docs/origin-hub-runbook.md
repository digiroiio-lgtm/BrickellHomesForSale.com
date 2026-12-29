# The Origin Hub: research and editorial runbook

The Origin Hub (`/origin-hub/`) tracks where Miami home buyers come from and turns verified research into original buyer guides. It is not a news feed: nothing found by research is published without review.

**This repository is public.** Only public sources and aggregates belong here. The site's own visits, leads and conversion data never enter the repository.

## Data files (`src/data/origin/`)

| File | What it holds | Rules |
|---|---|---|
| `markets.json` | Origin markets: key, name, kind (metro/state/country), country, tier 1–3, coordinates, `status` (`researching` / `published`) | A market is `published` only when it has a page in `src/lib/origin/pages.ts` |
| `sources.json` | One record per research source: url, publisher, title, `publishedOn`, `researchedOn`, coverage, data period, `kind`, a short quote, `verifiedBy` | `id` = first 12 hex of sha256(url) (deduplication). Quote ≤ 30 words, only to prove the figure. |
| `signals.json` | Dated figures taken from sources: market, metric, label, value, unit, period, `sourceId`, `kind`, `recordedOn` | Append only: never edit or delete a past signal, add a new one with a new `recordedOn` |
| `articles/*.json` | Insight articles (`OriginArticle` in `src/lib/origin/articles.ts`) | Render only with `status: "published"` |

`kind` is one of `transaction`, `survey`, `migration`, `search-interest`, `site-traffic`. **Never mix them.** Search interest and listing views are not purchases, and a member survey is not a transaction count.

`node scripts/check-origin.cjs` (part of `npm run check:seo` and CI) enforces:
- complete, unique records;
- signals that match their source's kind;
- every percentage on a published page traces to a signal or to a legal fact in `legalFacts`;
- unique, correctly sized titles and descriptions;
- no thin pages (a market page needs 3+ sections and 3+ FAQs; an article needs 3+ sections, 3+ FAQs and 2+ sources).

## Source priority

1. **Primary:**
   - MIAMI REALTORS, NAR, Florida Realtors
   - Miami-Dade County, US Census (migration flows), IRS SOI migration data
   - Other government and institutional publications
2. **Secondary:**
   - Realtor.com, Redfin and Zillow research
   - Regional business press, relocation and international property research

Prefer the most recent edition. A figure is recorded only after the page itself has been read (a direct fetch with curl or WebFetch), never from a search snippet.

## Original content rules

- Research is evidence, not text to reuse. No copied passages, no sentence-by-sentence rewrites.
- Every article must add something the sources do not:
  - a Miami comparison computed from the site's data;
  - a buyer checklist;
  - what the finding means for a purchase in Brickell or Miami.
- Every figure cites its source record by id and states its period.
- **Do not include:**
  - demographics;
  - nationality-based targeting (markets are about where a buyer lives);
  - tax or legal advice beyond citing the rule and its source;
  - AI-generated or unlicensed images.
- Every page has one H1, a unique title and description, a direct answer near the top, visible FAQs that match the FAQ schema, internal links, and Find My Match calls to action.

## Editorial workflow

Discovered → Source verified → Drafted → SEO/GEO reviewed → Conversion reviewed → **Approved (pull request merged by the owner)** → Published.

- Research runs open **draft pull requests**; nothing is merged automatically.
- An article enters with `status: "review"`. The owner's merge instruction ("merge N") is the approval, and the merge commit sets `status: "published"` and `publishedOn`.
- A new market page needs:
  - at least two independent sources;
  - one comparison or checklist unique to that market.

  Otherwise the market stays `researching` on the hub.

## Scheduled research (Claude scheduled tasks, built-in search)

Search with the built-in WebSearch tool (standard mode). Before a figure is recorded, read the page or PDF directly with curl or WebFetch. New `sources.json` records use `verifiedBy: "web-fetch"`; older records keep `"tavily-extract"` and `"exa-fetch"` as history. Paid research APIs (Tavily, Exa, Firecrawl, OpenSEO) are no longer used: their credits ran out in December 2026.

The environment's network allows these primary hosts for direct reads: www.floridarealtors.org, floridarealtors.org, www.nar.realtor, www.redfin.com, www.irs.gov and www.census.gov. www.miamirealtors.com answers automated reads with 403; do not try to get around it. Note such pages as not readable and skip them.

| Cadence | Task | Output |
|---|---|---|
| Daily | Search primary sources for new publications on buyer origins; extract and verify; add new `sources.json` records (deduplicated by id) and any confirmed `signals.json` rows | A small draft PR only when there is something new; otherwise nothing |
| Weekly | Compare the latest signals by market; flag emerging markets and pages whose sources are older than 12 months; draft 1–2 original articles with `status: "review"` | A draft PR whose body summarises signals, draft topics and stale pages |
| Monthly | Recompute and review Market Opportunity Scores; recommend new market pages; prepare the private conversion report | A draft PR (public data only) and a private report to the owner |

**Usage limits:** at most 20 searches and 20 page reads per run. A failed call is retried once, and failures are listed in the PR body. If the connector or a credential is missing, the run stops and reports it.

## Scores

- **Market Opportunity Score** (on the site): public sources only. Each signal is scaled against the highest value of the same metric, then weighted by kind (transaction 1, survey 0.8, migration 0.7, search interest 0.4) and freshness (≤12 months 1, ≤24 months 0.6, older 0.3). It is shown only with two or more independent sources, with its confidence and the kinds of data it lacks.
- **Brickell Conversion Score** (private, never on the site or in the repo):
  - Visits and engaged sessions by Origin Hub landing page, from GA4.
  - From inquiries:
    - qualified requests by `origin`, `origin_country`, budget band and readiness;
    - `buyer_objective`, including relocation and lifestyle when the buyer chose them;
    - first and last touch.
  - Lead-to-consultation and lead-to-transaction figures are reported as "no data" until they are tracked.
  - The two scores are never combined.

## Inquiry attribution fields

Sent with an inquiry the buyer submits, recorded in the browser only:

| Field | What it holds |
|---|---|
| `origin` | Market key, from an Origin Hub page or an `?origin=<key>` link (kept for the visit) |
| `origin_country` | Country of that market |
| `origin_page` | The page where the origin was set |
| `first_touch` | First landing page and campaign in this browser (`path\|utm_source\|utm_medium\|utm_campaign\|date`) |
| `last_touch` | Landing page and campaign of the current visit, in the same format |
| `utm_*` | The current visit's campaign tags |

## Buying Power tool and market calls to action

- Every market page and the hub carry the Buying Power tool (`src/components/OriginBuyingPower.tsx`).
- The buyer picks four things:
  - where they buy from;
  - a budget;
  - bedrooms;
  - optionally, a purpose.
- The result is a build-time aggregate of the typical profiles (`src/lib/origin/buying-power.ts`):
  - count, areas, interior range and three example profiles;
  - at $1M, the dated Manhattan or Chicago comparison where one exists.
- "Send me options" reloads the page with `?min&max&beds&objective&origin`, and the inquiry form uses those as its defaults. The purpose is never preset: the buyer chooses it.
- Each click is recorded as the GA4 event `origin_tool_submit` (origin, budget, beds, objective).
- Per-market headings and button labels live in `originCopy` (`src/components/OriginBits.tsx`). They are framed by where the buyer lives and what they are weighing, never by nationality. A new market page needs an entry there, otherwise the default copy is used.

Ads and partners can link to any page with `?origin=new-york&utm_source=…` to attribute buyers to a market.
