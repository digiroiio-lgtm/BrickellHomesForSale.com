# Anonymized market segments (`/homes/`)

The site does not list or advertise specific properties. `/homes/` shows **market segments**: aggregates of at least three comparable active options. A qualified buyer is introduced to a licensed Florida real estate professional, who presents specific homes one-to-one under their own name and license.

## Masking standard

| Field | Shown on the site | Rule |
|---|---|---|
| Address / building / unit | Area only, e.g. "Brickell – Bay side" | No building name, street or unit number |
| Floor | Low (1–10), Mid (11–25), High (26+); Ground level / house | Three tower bands; houses use `floor: 0` |
| Beds / baths | e.g. 2+2 | Shown as is |
| Size | 200 sqft bands, e.g. 1,000–1,200 sqft | No exact size |
| Price | Band of at least $100K ($100K under $1M, $250K to $2M, $500K to $5M, $1M above) | No exact price |
| Price change | "Flexible pricing available" | No dates or amounts |
| Time on market | "Room to negotiate" when any option has `daysOnMarket` ≥ 90 | No day counts |
| New option | "New this month" from the month of the newest `listedOn`, only while that month is current | Month only, no date |
| Move-in ready | "Move-in ready" when any option has `moveInReady: true` | — |
| Parking | "Parking included" when any option has `parking: true` | Spaces confirmed one-to-one |
| Pets | "Pet-friendly" when any option has `petsAllowed: true` | Limits confirmed in building rules |
| Rental rules | "Flexible rental rules" when any option has `minLeaseMonths` ≤ 1 | Confirm in association documents |
| Photos, MLS number, agent | Never | — |
| Publication | Segment needs **3+ active options** checked within 45 days | Never points to one home |

Words to avoid in matching copy: "for sale", "listing". Use "match", "market segment", "available options". Segment code format: `BHK-<AREA>-<BEDS>B<BATHS>-<LOW|MID|HIGH|GRD>-<price band start in $K>`, e.g. `BHK-BAY-2B2-LOW-400`.

## Updating segments

**This repository is public. Never commit unit-level data.**

1. Save the units to `data/units.private.json` (gitignored). Use only these fields:

```json
[
  { "area": "bay", "beds": 2, "baths": 2, "sqft": 1085, "floor": 2, "price": 449000,
    "status": "active", "verifiedOn": "2026-11-28", "priceReduced": true,
    "daysOnMarket": 120, "listedOn": "2026-08-04", "moveInReady": true,
    "parking": true, "petsAllowed": true, "minLeaseMonths": 12,
    "hoaMonthly": 950, "features": ["Balcony", "Pool"] }
]
```

   Areas: `bay`, `core`, `river`, `west`, `south`, `key`, `roads` (The Roads), `edgewater`, `wynwood`, `ues`, `grove`, `gables`, `beach`, `sunny`. Signal fields (`priceReduced`, `daysOnMarket`, `listedOn`, `moveInReady`, `parking`, `petsAllowed`, `minLeaseMonths`) are optional; the site only shows that *at least one option* in a 3+ segment has the signal. The script rejects identifying fields such as `address`, `building`, `unit`, `mls`, `photos`, `agent`, `url`.
2. Run `node scripts/build-segments.cjs`. It writes only the aggregates to `src/lib/segments.json` and reports how many options were held back in segments with fewer than three.
3. Commit `src/lib/segments.json` and deploy. Re-run at least every 45 days; older segments are hidden automatically at build time.

## Typical profiles (`src/lib/market-examples.ts`): source and checks

Every profile band comes from **active Zillow for-sale listings** (pending, under contract and contingent excluded), reduced in memory to area-level bands. Raw rows stay outside the repository.

- A band needs **3+ active listings** of the same area, home kind and bedroom count inside its price band. Its sqft band is the 25th–75th percentile of those listings rounded to 200; baths is their median.
- Neighbourhood names are not reliable Zillow regions (some return the whole city, Edgewater returned none), so listings are filtered by distance to the area's reference points (`src/lib/area-anchors.ts`): 1.0 km for Brickell sub-areas, 1.6 km elsewhere. City areas (Coral Gables, Miami Beach, Sunny Isles, Aventura, Key Biscayne) use the city region.
- Two profiles may not share area, type, beds, price band and sqft band; floor band alone is not verifiable, so it does not make a profile distinct.
- `npm run check:seo` rejects bands no home could have (under 300 sqft per bedroom, more than two baths per bedroom plus one, sqft bands under 200 wide, under $120 or over $6,000 per sqft).

**4 December 2026 audit.** BHM-01–179 predate the Zillow workflow and had no recorded source. All 177 were re-checked against live listings: 67 matched, 49 had their sqft and/or baths corrected, 46 were re-banded to the nearest price range with 3+ listings, and 15 were retired with a permanent redirect (5 with no matching listings, 10 exact duplicates once corrected). Headlines that described size or price the data no longer supports ("large", "spacious", "house-sized", "guest bath", "under $X") were reworded.

**5 December 2026 additions (BHM-338–388).** 51 studio and 1-bedroom condo profiles were added from 3,133 active Zillow listings in 21 areas, to close the 1-bedroom gap (Brickell Bay side, Coral Gables and Key Biscayne had none). Each band has 3+ listings with a known size and does not overlap an existing profile. Venetian Islands and Fisher Island returned too few 1-bedroom listings to band; Key Biscayne, Surfside and The Roads stay at two 1-bedroom profiles for the same reason, and Hollywood Beach at two because its listings fall inside the existing profiles.

## Save & compare (`/compare/`)

Visitors can save up to three profiles and compare them side by side. The saved codes are kept only in the visitor's browser (`localStorage`, key `bh-shortlist`) and are never sent to the server; the comparison URL carries only profile codes (`?codes=BHM-12,BHM-340`) and the match query. `/compare/` is noindex and not in the sitemap, and is reached with a button, not a server-rendered link. Its location rows come from `src/data/compare-facts.json` (drive times, flood and evacuation zones and the Car-Free Index at public reference points); rebuild it after a proximity or flood refresh with `node scripts/build-compare-data.cjs`.

## Matcher needs and the work ZIP
- Need chips use short labels (`need` in `src/lib/tags.ts`) under five headings (`src/lib/need-groups.ts`). Budget is set with the price slider only; the four budget tags stay as tag pages but are not offered in the matcher, and an old `?needs=under-1m` link is read as a price range (`budgetNeeds` in `src/lib/match.ts`).
- "Close to work" asks for an optional work ZIP (`?work=33131`). The match then scores that need by straight-line miles from the profile's public reference point (its zone, or the nearest point of its area) to the Census internal point of the ZIP: full credit within 2 miles, falling to none at 10; the need counts as met within 4 miles. It is never a commute time and never uses a home's location.
- ZIP points: `src/data/work-zips.json` (Miami-Dade and Broward, US Census TIGER/Line 2010 ZCTA internal points), rebuilt with `node scripts/build-work-zips.cjs <fl_florida_zip_codes_geo.min.json>`. The ZIP is kept in the URL only and is not sent with analytics events.
