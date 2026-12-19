# Brickell Homes For Sale

Need-first home matching for Brickell and nearby Miami, built with Next.js 15, React 19 and TypeScript.

**The site does not list or advertise specific properties.** A buyer chooses needs and a budget range, sees scored typical profiles and anonymized market segments, and sends a request. Qualified buyers are introduced to a licensed Florida real estate professional, who shares specific options one-to-one.

## How it works

| Layer | Where | Notes |
|---|---|---|
| Need matcher (homepage hero) | `src/components/NeedMatcher.tsx`, `src/lib/match.ts` | Needs + budget + Brickell/nearby → **your match %** (50% needs, 30% budget fit, 20% Profile Score) |
| Typical profiles (`/homes/<slug>/`) | `src/lib/market-examples.ts`, `src/lib/profiles.ts`, `src/components/ProfilePage.tsx` | Banded from the public market; **Profile Score** compares value, space and outlook across all profiles |
| Need tags (`/homes/tags/<tag>/`) | `src/lib/tags.ts` | Derived from profile data; a page opens at 3+ profiles |
| Neighbourhoods (`/homes/areas/<area>/`) | `src/lib/areas.ts` | Ordered by search popularity; a page opens at 3+ profiles |
| Market segments (`/homes/<BHK-code>/`) | `src/lib/market-segments.ts`, `scripts/build-segments.cjs` | Aggregates of 3+ real homes from a private, gitignored unit file; see [docs/market-segments.md](docs/market-segments.md) |
| Editorial guides and building profiles | `src/lib/content.ts`, `src/lib/buildings.ts` | Top-of-funnel buyer research with primary sources |
| Inquiry | `src/components/InquiryForm.tsx`, `src/app/api/inquiry/route.ts` | Validated server-side and delivered to Formspree; carries budget range, needs (`match_tags`) and profile/segment code |

## Masking standard

No building names on profiles, no street, unit, exact floor, exact size, exact price, photos, MLS numbers or agent names; timing signals (price changes, days on market, new, move-in ready) only at segment level. Unit-level data is never committed: this repository is public. Details: [docs/market-segments.md](docs/market-segments.md).

## Quality gates (CI)

- `npm run lint`, `npm run typecheck`
- `npm run check:seo`: title/description length and uniqueness for guides, buildings, profiles, tags and areas
- `npm run build` runs `scripts/content-revisions.cjs` (editorial `lastmod` fingerprints)
- `npm run check:indexing -- <base-url>`: every sitemap URL returns 200, self-canonical, indexable, ≤2 clicks from home; one H1 per page; unique H1/title/description site-wide; no repeated H2 on a page; meta description 50–160 characters
- `npm run check:onpage -- <base-url>`: every page has Open Graph + Twitter cards (og:url matches the page), hreflang `en` + `x-default` (in HTML and sitemap.xml), `<html lang>`, no heading-level skips, 300+ words in `<main>` (trust pages excepted), FAQPage and BreadcrumbList markup, alt attributes on images, 2+ in-body internal links pointing to it, and no near-duplicate pages (exact 5-word-shingle Jaccard ≥ 0.85). Locales live in `src/lib/i18n.ts`.

## Local use

```bash
npm ci
cp .env.example .env.local
npm run dev
```

## Data refresh

1. Typical profiles: edit `src/lib/market-examples.ts` (banded data only) and update `snapshotDate`.
2. Segments: save units to `data/units.private.json` (never committed), run `node scripts/build-segments.cjs`, commit `src/lib/segments.json`. Segments older than 45 days hide automatically.
3. A monthly reminder (scheduled task) prompts the refresh.

Related docs: [indexing follow-up](docs/indexing-recovery.md), [Nightwatch prompts](docs/nightwatch-prompts.md), [archived transaction-intent plan](docs/transaction-intent-graph.md).
