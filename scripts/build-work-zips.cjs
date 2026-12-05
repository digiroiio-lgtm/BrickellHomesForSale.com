/* eslint-disable @typescript-eslint/no-require-imports */
// Writes src/data/work-zips.json: the US Census Bureau's internal point for each ZIP Code Tabulation Area (ZCTA)
// in Miami-Dade and Broward, used to measure straight-line distance from a profile's public reference point to a
// buyer's work ZIP. Public-domain Census TIGER/Line 2010 ZCTA attributes (INTPTLAT10/INTPTLON10).
// Usage: node scripts/build-work-zips.cjs <path to fl_florida_zip_codes_geo.min.json>
//   (OpenDataDE/State-zip-code-GeoJSON mirror of the Census TIGER/Line ZCTA file)
const fs = require('node:fs');
const path = require('node:path');
const src = process.argv[2];
if (!src) throw new Error('Pass the path to the Florida ZCTA GeoJSON');
const j = JSON.parse(fs.readFileSync(src, 'utf8'));
// Miami-Dade and Broward bounding box (Homestead to Deerfield Beach, Everglades edge to the coast).
const inBox = (lat, lon) => lat >= 25.2 && lat <= 26.34 && lon >= -80.9 && lon <= -80.0;
const zips = {};
for (const f of j.features) {
  const p = f.properties;
  const lat = +(+p.INTPTLAT10).toFixed(5), lon = +(+p.INTPTLON10).toFixed(5);
  if (inBox(lat, lon)) zips[p.ZCTA5CE10] = [lat, lon];
}
const sorted = Object.fromEntries(Object.entries(zips).sort(([a], [b]) => a.localeCompare(b)));
const out = { source: 'US Census Bureau, TIGER/Line 2010 ZIP Code Tabulation Areas (internal points), via the OpenDataDE/State-zip-code-GeoJSON mirror', area: 'Miami-Dade and Broward counties', zips: sorted };
fs.writeFileSync(path.join(__dirname, '../src/data/work-zips.json'), JSON.stringify(out) + '\n');
console.log(`${Object.keys(sorted).length} ZIPs`);
