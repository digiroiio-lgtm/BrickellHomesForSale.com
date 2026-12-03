// Back-fills `zone` on typical profiles (src/lib/market-examples.ts).
// Input: a JSON map {area: "<zillow search result file>"} of for-sale searches covering each area (run locally;
// the result files hold unit-level data and are NEVER committed). For each profile, listings with the same
// home kind and bedroom count, priced inside the profile's band, are snapped in memory to the nearest public
// reference point of the profile's area (within 1.5 km); the majority point becomes the profile's zone.
// Only the zone key is written. Profiles with no matching listing keep no zone (area-level fallback).
// Areas with a single reference point get that point directly.
// Usage: node scripts/assign-zones.mjs <map.json> [--write]
import { readFileSync, writeFileSync } from 'node:fs';

const file = 'src/lib/market-examples.ts';
const src = readFileSync(file, 'utf8');
const anchors = readFileSync('src/lib/area-anchors.ts', 'utf8');
const zones = {};
for (const m of anchors.matchAll(/^ {2}(\w+): \[(.*)\],?$/gm)) zones[m[1]] = [...m[2].matchAll(/z\('([\w-]+)', '[^']+', ([\d.]+), (-[\d.]+)\)/g)].map(x => ({ key: x[1], lat: +x[2], lon: +x[3] }));
const map = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const toRad = d => d * Math.PI / 180;
const km = (a, b) => { const h = Math.sin(toRad(b.lat - a.lat) / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(toRad(b.lon - a.lon) / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };
const listings = {};
for (const [area, f] of Object.entries(map)) {
  listings[area] = JSON.parse(readFileSync(f, 'utf8')).results.map(r => r.result).filter(r => r?.geoRegion?.latLong && r.price?.filteredPrice).map(r => ({
    lat: r.geoRegion.latLong.latitude, lon: r.geoRegion.latLong.longitude, beds: r.bedroomCount ?? 0, price: r.price.filteredPrice,
    house: r.homeType === 'singleFamily'
  }));
}
const rows = [...src.matchAll(/\{ code: '(BHM-\d+)', area: '(\w+)', type: '([\w-]+)', beds: (\d+), baths: [\d.]+, priceMin: ([\d_]+), priceMax: ([\d_]+)[^\n]*\}/g)];
const out = {}; const stats = { zone: 0, single: 0, none: 0 };
for (const r of rows) {
  const [, code, area, type, beds, pmin, pmax] = r;
  const zs = zones[area];
  if (!zs?.length) continue;
  if (zs.length === 1) { out[code] = zs[0].key; stats.single++; continue; }
  const lo = +pmin.replace(/_/g, ''), hi = +pmax.replace(/_/g, ''), house = type === 'single-family';
  const near = l => zs.map(z => ({ z, d: km(z, l) })).sort((a, b) => a.d - b.d)[0];
  const hits = (listings[area] ?? []).filter(l => l.house === house && l.beds === +beds && l.price >= lo && l.price <= hi).map(near).filter(n => n.d <= 1.5);
  if (!hits.length) { stats.none++; continue; }
  const votes = {}; for (const h of hits) votes[h.z.key] = (votes[h.z.key] ?? 0) + 1;
  out[code] = Object.entries(votes).sort((a, b) => b[1] - a[1])[0][0]; stats.zone++;
}
console.log(stats, Object.entries(out).map(([c, z]) => `${c}:${z}`).join(' '));
if (process.argv.includes('--write')) {
  let next = src.replace(/, zone: '[\w-]+'/g, '');
  for (const [code, zone] of Object.entries(out)) next = next.replace(new RegExp(`(\\{ code: '${code}',[^\\n]*?)( \\},?\\n)`), (m, a, b) => `${a}, zone: '${zone}'${b}`);
  writeFileSync(file, next);
  console.log('Wrote zone keys.');
}
