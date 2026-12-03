# Backlog

Priorities: P0 = next, P1 = soon, P2 = later. Each item says what blocks it.

## P0 — TODO: Google Places API (New) integration

**Goal:** fresher commercial places for Lifestyle & Proximity (restaurants, cafés, bars, wellness and supplement
stores, gyms, Pilates, padel, coworking, attractions, shopping), including business status (open, closed) and new
openings, alongside the existing OpenStreetMap + Miami-Dade County Open Data + OSRM pipeline.

**Status:** waiting for an API key (owner will provide). Do not start manual collection of commercial places; keep the
existing data and pipeline.

**Blocker to resolve first: Google's storage and display rules.** From the Places API policies page
(developers.google.com/maps/documentation/places/web-service/policies, read 2026-12-03):

- Place IDs may be stored indefinitely. Latitude/longitude may be cached for at most 30 consecutive days.
- "Don't pre-fetch, index, store, or redistribute Google Maps Content … or copy and save business names, addresses,
  or user reviews."
- "Don't create content based on Google Maps Content", for example a location index or point-in-polygon analysis
  from Places coordinates.
- Shown Places data needs Google Maps attribution (logo, or the text "Google Maps" with `translate="no"`), visually
  separated from non-Google content.
- Not yet read: the Google Maps Platform Service Specific Terms (Places section). Get these reviewed before building.

Today the site is static: counts and nearest names are computed monthly and stored in `src/data/proximity.json`.
Storing Google names or Google-derived counts that way is likely not allowed. Options to decide on:

| Option | How | Fits the rules? | Cost |
|---|---|---|---|
| A. Verify OSM, store nothing from Google | Use Places to check whether OSM places are still operating; drop closed ones; store only place IDs | Needs the terms review (a filter derived from Google data may count as derived content) | Low |
| B. Live, on request | Area/profile page calls Places server-side at view time (no caching beyond place IDs), shows results with Google attribution in a separate block | Yes, if not cached | Grows with traffic |
| C. Keep OSM for scores, Google only for "nearest open places" links | Scores and counts stay OSM; a small live Google block lists a few nearby places | Yes | Low–medium |

Recommended: **C** (scores stay reproducible and stored legally; Google adds freshness where it shows), pending the
terms review.

**Free-tier budget (pricing page, 2026-12-03):** Nearby Search (New) Pro: 5,000 free requests/month, then about
$32 per 1,000; Enterprise fields (rating, hours, website, phone) 1,000 free/month. Any Nearby Search with
`displayName`, `location`, `types` or `businessStatus` is billed as Pro. Max 20 results per request, radius up to 50 km,
up to 50 types per request. To stay inside 5,000/month:

- Request only Pro fields with an explicit field mask (`places.id,places.displayName,places.types,places.location,places.businessStatus`); never Enterprise fields.
- Query per reference point (41 points) and per theme type group (≈12), not per profile: ≈500 requests per refresh.
- For option B/C, cache responses only as allowed (place IDs) and rate-limit per page; budget alerts in Google Cloud.

**Code readiness (done):**

- Places are tagged with `source` and `id` per POI in `scripts/build-proximity.cjs`; OSM and county loaders feed one
  `dedupe()` list, so a third loader can be added without touching scoring.
- Cards, themes and tags name POI categories/subcategories only (`src/lib/poi-taxonomy.ts`,
  `src/lib/lifestyle/themes.ts`), never a provider.
- Attribution is rendered from `proximity.attribution` and `sources`.

**Work when the key arrives:**

1. Read the Service Specific Terms; pick A, B or C with the owner.
2. Store the key as an environment secret (never in the repo or in client code); restrict it to Places API (New)
   and to the server.
3. Map Google `includedTypes` to our subcategories (e.g. `gym`, `yoga_studio`, `spa`, `vegan_restaurant`,
   `coffee_shop`, `bar`, `night_club`, `marina`, `museum`, `art_gallery`, `shopping_mall`, `coworking_space` where available).
4. Add the loader or live block, Google attribution, tests (no stored Google names; field mask has no Enterprise
   fields; request count per refresh ≤ budget).
5. Update `docs/lifestyle-methodology.md` and `/methodology/`.

## P1 — Lifestyle themes, extra OSM subcategories

Measurable from OSM but not yet in the taxonomy (deferred until the Places decision so we do not build twice):
outdoor fitness stations, golf courses, stadiums, water sports and boat rental, beach volleyball, boxing and martial
arts, dance, Cuban and Latin cuisine, food halls, breweries, conference venues, sailing clubs, furniture and interior
stores, attractions, historic landmarks, botanical gardens, aquariums, farmers' markets, music and language schools,
EV charging, dry cleaning, car wash.

## P2 — Not measurable from open data

Rooftop dining, fine dining, Michelin, specialty coffee, cocktail lounges, private members' clubs, business lounges,
startup hubs, beach clubs, boutique fitness, meal prep, cold plunge, concierge. Only with a verified source per place
(Google Places option B/C, or a curated list with a source URL and checked date). Never estimated.

## P2 — Other

- Map view of reference points and nearest places (deferred by the owner).
- Events and festivals calendar.
