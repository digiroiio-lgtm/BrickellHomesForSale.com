# Lifestyle & Proximity methodology

How the "Neighborhood Intelligence" (area pages) and "Lifestyle & Proximity" (profile pages) cards are built.
Code: `src/lib/lifestyle/` (registry, scoring, data), `scripts/build-proximity.cjs` (data), `scripts/check-lifestyle.cjs` (tests).

## Data

| Input | Source | Refresh |
|---|---|---|
| Places (restaurants, cafés, shops, gyms, bars, transit stops, beaches, marinas, coworking, hotels, vets, supplement and organic stores, juice bars, spas…) | OpenStreetMap (Geofabrik Florida extract, ODbL) | Monthly, `.github/workflows/proximity-refresh.yml` |
| Schools, hospitals, parks, libraries | Miami-Dade County Open Data (ArcGIS REST) | Monthly, same run |
| Walking and driving times | OSRM (foot and car profiles), self-hosted on the same OSM extract | Monthly, same run |
| Reference points | `src/lib/area-anchors.ts`: 1–4 public places per neighbourhood (parks, stations, named bus-stop intersections) with fixed coordinates from OpenStreetMap | When an area is added |
| Profile → reference point | `scripts/assign-zones.mjs`: majority nearest point of matching for-sale listings (same home kind, bedrooms and price band), computed in memory | When profiles are added |

Every count and time is **routed** on the road and path network. A straight-line distance is used only as a prefilter to
limit routing requests (3 km for walking, 18 km for driving) and is never shown or scored. Driving times exclude live traffic.

Stored per reference point (`src/data/proximity.json`): for each category and subcategory, counts within a
5 / 10 / 15-min walk and a 5 / 10 / 15 / 20-min drive, the shortest routed time to any place, and the nearest named places.

## Scores (0–100)

Scores measure **access to places**. They are not quality, safety, demand or price signals, not reviews, and not
`AggregateRating` in structured data.

**Density categories** (dining, coffee, transit, schools, fitness, healthy living, nightlife, shopping, groceries,
waterfront, parks, healthcare, childcare, padel & tennis, pets, arts, coworking, hotels):

```
score = 100 × (0.60 × density + 0.25 × nearest + 0.15 × diversity)
density   = min(1, ln(1 + count in the reference window) / ln(1 + target))
nearest   = walk windows: (20 − minutes to closest) / 17, drive windows: (25 − minutes) / 22, clamped 0–1
diversity = subcategories present in the window / subcategories the taxonomy defines
```

Reference windows and targets live in `src/lib/lifestyle/categories.ts` (for example dining: 10-min walk, target 60;
schools: 15-min walk, target 15). A category with nothing within a 15-min walk **and** nothing within a 20-min drive,
or with no data, has no score and its card is hidden.

**Walkability**: `100 × (0.45 × essentials within 10-min walk / 7 + 0.25 × essentials within 15-min walk / 7 + 0.30 × density)`,
where the 7 essentials are grocery, pharmacy, café, restaurant, transit stop, park, bank or ATM, and density is shops,
groceries and places to eat within a 10-min walk against a target of 150.

**Airport access**: best routed drive to MIA or FLL: `100 × (60 − minutes) / 50`, clamped.
**Business district access**: walk to the Brickell financial core when ≤ 35 min (`(35 − minutes) / 30`), else drive
(`0.85 × (40 − minutes) / 35`), whichever is higher.

**Area-page composite cards** are weighted means of category scores (dining & social = dining 0.75 + nightlife 0.25;
fitness & wellness = fitness 0.6 + healthy living 0.25 + padel & tennis 0.15; and so on in `featuredCards`). If the first (primary) category has no score, the card is hidden.

**Neighbourhood score** = mean over the area's reference points. **Profile score** = the profile's reference point, or
the mean over the area's points when the profile has no zone (the page says which).

| Score | Label |
|---|---|
| 95–100 | Exceptional |
| 90–94 | Excellent |
| 85–89 | Great |
| 81–84 | Strong |
| 70–80 | Good (area pages only) |
| 50–69 | Moderate (area pages only) |
| < 50 | Limited (area pages only) |

Profile pages show only factors scoring **above 80** (categories and Healthy Living sub-cards), highest first. The
section sits right after the quick answer and Your Match, as compact cards: small photo, score and label, and the
filter-aware headline; description and insights open under "Details" (native `<details>`, in the HTML). Four are
visible (4 columns on desktop, 3 on tablets, 2 on phones, 1 below 360px); the rest sit under "Explore all lifestyle
advantages". The reference-point note is under the subtitle. Area pages keep the full cards. The category `priority`
in the registry is a product priority, never shown.

Profile pages also have a quick section nav (Overview, Lifestyle, Score, Costs, Similar, FAQ; sticky on desktop) and,
on phones, a bottom "Send me options like this" bar shown only after the header button has scrolled away and hidden
while the inquiry form or an Orbit detail is open. Analytics: `profile_section_nav_click`, `profile_section_view`
(once per section), `sticky_cta_click`; parameters are the profile code, area and section only.

**Calibration 2026-12-03.** On the first real data, four categories scored 85–100 in every neighbourhood because their
windows were too wide to separate areas. They were narrowed: schools 10-min drive → 15-min walk (target 15), healthcare
10-min drive → 5-min drive (target 15), padel & tennis 10-min drive → 15-min walk (target 10), hotels target 15 → 30.

## Healthy Living

Counts places people use for a health-focused routine, from OpenStreetMap tags:

| Type | OSM tags |
|---|---|
| Supplement and vitamin stores (vitamins, protein, collagen…) | `shop=nutrition_supplements`, `shop=herbalist` |
| Health-food and organic markets | `shop=health_food`, `shop=organic`, organic supermarkets (`organic=only/yes`) |
| Juice, smoothie and açaí bars | `cuisine` contains juice / smoothie / acai |
| Plant-based eateries | `diet:vegan=only`, `diet:vegetarian=only`, vegan or vegetarian cuisine |
| Spa, sauna and massage | `leisure=sauna/spa`, `amenity=spa/public_bath`, `shop=massage` |

Measured in a 15-min walk. Health-food and organic shops moved here from Groceries, so nothing is counted twice.
The card states counts and walk times only: no health, product or "healthiest area" claims. Yoga and Pilates stay
in Fitness; med-spas and IV clinics are not counted (rarely mapped). Supplement shops are unevenly mapped in OSM, so
this score may understate access.

### Lifestyle themes (area pages, tags, homepage)

Twelve themes (`src/lib/lifestyle/themes.ts`): Healthy Living, Sports & Active Life, Dining & Coffee, Nightlife, Work &
Business, Yachting & Waterfront, Shopping & Style, Arts & Culture, Family Life, Pet-Friendly Living, Parks & Outdoors,
Everyday Essentials. Each theme is a set of sub-cards scored exactly like the categories above, from the same data.

- A sub-card is shown only when at least one place is within its reference window at some reference point.
- **Theme score** = mean over all of the theme's sub-cards (a sub-card with no data counts as 0), so hiding weak cards
  never inflates a theme. A theme with fewer than two shown sub-cards is hidden.
- **"Stands out"** = the area's theme score is above the median of that theme across all neighbourhoods on the site.
  It is computed from data, not chosen editorially.
- Themes are ordered by score; the four strongest are open.
- **Lifestyle tags** (`/homes/tags/healthy-living/`, `/homes/tags/dining-and-coffee/` and so on) list home profiles
  whose theme score is above 80 (Healthy Living uses its category score). A tag page is published only with three or
  more profiles; the homepage "Find a home that fits your lifestyle" section shows published lifestyle tags only, and
  the home matcher offers them as needs.
- Profile scores for tags are precomputed by `scripts/build-lifestyle-profiles.cjs` into the small
  `src/data/lifestyle-profiles.json`, so the browser never loads the full proximity data.

Healthy Living sub-cards: Supplements & Vitamins, Organic & Healthy Grocery, Healthy Cafés & Juice Bars, Pilates & Yoga,
Recovery & Spa, Beauty & Self-care. Boutique fitness, meal prep and similar have no reliable open-data tag and are not
shown (see `docs/backlog.md`).

**Calibration 2026-12-03 (themes).** Drive-window sub-cards (marinas, beaches, boat ramps, shopping centres,
museums, theatres, cinemas, gardens) use a 5-min drive, and parks a target of 20 within a 15-min walk; with a 10-min
drive most of Miami qualified, which separated nothing.

## Card text

Every number on a card comes from the stored data. Where an area has several reference points, counts are shown as a
range across them ("24–38 restaurants and eateries within a 10-min walk"). The filter pills (5 / 10 / 15-min walk,
15-min drive) switch between pre-rendered counts; they do not change the URL.

## Fair housing and accuracy rules

- No demographic, income, crime, religious or other characteristics of residents are used or inferred.
- No card says an area is better or worse for a kind of person; scores describe access to places only.
- Schools: counts and travel times only. Not attendance boundaries, quality or eligibility. The card links to
  Miami-Dade County Public Schools for boundaries.
- Nothing is estimated: missing data hides a card.
- OSM coverage is uneven (coworking, padel and small shops are under-mapped), so those scores may understate access.
- Photos are illustrative free-licence Unsplash photos (credited on the page and in `src/lib/lifestyle/images.ts`);
  alt text describes the photo and does not claim it shows a specific local place.

## Limitations

- Measured from public reference points, not from a home's address; profile values are point-level at best.
- No live traffic, transit timetables or opening hours.
- No map in this phase.

## Miami Lifestyle Orbit (profile pages)

An animated module under a profile's headline and price: an original SVG illustration of the profile's property
type with up to eight lifestyle cards around it (`src/components/lifestyle/LifestyleOrbit.tsx`).

- **Cards are the profile's measured cards above 80** (the same rule as the Lifestyle & Proximity section), taken
  from categories, Healthy Living cards and theme sub-cards (`src/lib/lifestyle/orbit.ts`, `profileOrbit` in
  `data.ts`). Ordering per neighbourhood follows a fixed editorial list (`areaOrbitOrder`), then score. The order never
  adds a card: an area's priority card without a score above 80 is not shown.
- **Shown only with three or more cards**; otherwise the module is omitted (no padding with weak data).
- **Details** open in a native popover (no JavaScript needed): the measured counts, nearest named places with route
  times, the reference point ("not this home's address"), sources and data date, plus links to the full section, the
  matching lifestyle tag (only one the profile is listed in), the neighbourhood page and the inquiry form.
- **Personalisation:** when the buyer arrives from the home matcher (`?needs=`), cards that answer a chosen need move
  to the first slots and get a stronger gradient outline. No compatibility percentage is shown.
- **Illustration** follows the profile type and floor band; the waterside variant is used only when the profile's own
  text mentions water. It is captioned "Illustrative property concept · Neighborhood-level lifestyle information."
  Beach access, waterfront proximity, water views and beachfront are different things: the orbit's beach card counts
  public beach access points within a 5-minute drive and never implies a view or beachfront.
- **Analytics** (existing gtag consent path): `lifestyle_orbit_view`, `_card_click`, `_details_open`,
  `_category_interest`, `_neighborhood_click`, `_inquiry_click`, `_link_click` with profile code, neighbourhood,
  property type, price band, category, interaction type and placement. No personal data.
- **Motion:** CSS only (6 px float, 5–7.4 s, staggered; 24 s gradient trail), paused off screen and disabled under
  `prefers-reduced-motion`.
