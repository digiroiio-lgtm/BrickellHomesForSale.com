# Performance

How speed is measured and what has been optimised. Rule: no visible quality loss; every change is measured before and
after.

## Measuring

- **Real users (the number that matters):** `src/components/WebVitals.tsx` sends one GA4 event `web_vitals` per
  metric per page view: `metric_name` (LCP, INP, CLS, FCP, TTFB), `metric_value` (milliseconds; CLS × 1000),
  `metric_rating` (good / needs-improvement / poor), `page_type` (home, homes, area, profile, tag, other). No personal
  data. In GA4: Explore → free form, dimension `metric_name` + `page_type`, metric = average or 75th percentile of
  `metric_value` (register `metric_value` as a custom metric and the others as custom dimensions first).
- **Lab:** `node scripts/perf-baseline.cjs <baseUrl> --runs=3 --out=report.json` runs Lighthouse per page type,
  mobile and desktop, and keeps the median. Bytes, requests and audits are reliable anywhere; timings depend on the
  machine (the cloud container's CPU is slow, so LCP/TBT there are much worse than real devices). Compare runs from the
  same machine only.

## Baseline, live site, 2026-12-03 (lab, one run; timings from the slow container)

| Page | Device | Total | Images | JS | Requests | DOM |
|---|---|---|---|---|---|---|
| Home | mobile | 375 KB | 127 KB | 149 KB | 15 | 829 |
| Home | desktop | 782 KB | 511 KB | 158 KB | 24 | 829 |
| /homes/ | desktop | 976 KB | 0 | 162 KB | 69 | 1,119 |
| Area (Miami Beach) | mobile | 348 KB | 52 KB | 159 KB | 20 | 2,511 |
| Area (Miami Beach) | desktop | 413 KB | 106 KB | 160 KB | 22 | 2,511 |
| Profile (BHM-174) | mobile | 436 KB | 57 KB | 162 KB | 32 | 1,537 |
| Tag | desktop | 801 KB | 0 | 164 KB | 51 | 868 |

Findings and the sprint plan:

| # | Finding | Sprint |
|---|---|---|
| 1 | Home hero and area banners: one 2400px WebP for every screen, no AVIF (126 KB wasted on desktop home) | 1 |
| 2 | Photos in `public/` served with `max-age=0` (re-checked on every visit) | 1 |
| 3 | Link prefetching downloads the data of every visible linked page (about 740 KB on `/homes/` desktop) | 2 |
| 4 | All 197 profiles' data (33 KB compressed) loads on every profile page for `YourMatch` | 2 |
| 5 | About 11 KB of old-browser JavaScript | 2 |
| 6 | Large DOM on area pages (2,511 elements) | 3 |
| 7 | One render-blocking global CSS file (16 KB, about 11 KB unused per page) | 3 |

Already good: Brotli on all text, one-year cache on `_next/static`, AVIF/WebP lifestyle photos with lazy loading,
`next/font` with swap, gtag loaded after interaction, CLS 0.

## Sprint 1 — banner photos and caching (done)

- `scripts/build-banner-images.cjs` makes 1200/1600 px desktop and 600 px mobile versions (AVIF and WebP) of the home
  hero and the 18 area banners, from the existing files. A version is kept only if SSIM ≥ 0.98 against the source
  resized to the same width (lowest passing quality); AVIF only where it is smaller. The original files stay as the
  largest size, so no screen gets a lower-resolution image than before (checked with Playwright `currentSrc` at
  390@3x to 1920@1x).
- `src/components/BannerPicture.tsx` renders the `<picture>`; widths come from `src/data/banner-images.json`.
- Photos in `/areas/`, `/home/` and `/lifestyle/` are cached for a week, then refreshed in the background.

| All banners together | Before | After |
|---|---|---|
| Desktop 1440 px | 4,216 KB | 2,728 KB (−35%) |
| Desktop 1024 px | 4,216 KB | 2,073 KB (−51%) |
| Phones | 1,936 KB | 1,789 KB (−8%; the 900 px mobile crops are already small) |

## Sprint 3 — rendering work (done)

Lab, local production build, phone 390 px, CPU slowed 4×, median of 5 (Slow 4G for the CSS test):

| Change | Before | After |
|---|---|---|
| `content-visibility: auto` on Lifestyle themes, FAQ (not on profiles), inquiry form and footer: style + layout time | area 252 ms, profile 267 ms | area 181 ms (−28%), profile 194 ms (−27%) |
| `experimental.inlineCss` (CSS inside each page): first visit, first paint | profile 1,092 ms, tag 1,008 ms | profile 624 ms (−43%), tag 548 ms (−46%) |
| Same, a second page with a warm cache | 312 ms | 384 ms (+72 ms; each page about 29 KB heavier) |

Most visits land from search on one or two pages, so inlining is a net gain; check the GA4 `web_vitals` FCP/LCP by
page type after release and revert `inlineCss` if repeat-page timings get worse overall. Section-nav jumps were
checked: content-visibility is not used above a nav target, so jumps still land 80 px below the top.
