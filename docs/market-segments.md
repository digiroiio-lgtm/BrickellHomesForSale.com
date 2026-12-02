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
    "hoaMonthly": 950, "features": ["Balcony", "Pool"] }
]
```

   Areas: `bay`, `core`, `river`, `west`, `south`, `key`, `roads` (The Roads). The script rejects identifying fields such as `address`, `building`, `unit`, `mls`, `photos`, `agent`, `url`.
2. Run `node scripts/build-segments.cjs`. It writes only the aggregates to `src/lib/segments.json` and reports how many options were held back in segments with fewer than three.
3. Commit `src/lib/segments.json` and deploy. Re-run at least every 45 days; older segments are hidden automatically at build time.
