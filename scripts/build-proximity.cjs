/* eslint-disable @typescript-eslint/no-require-imports */
// Builds src/data/proximity.json: for each public reference point ("zone", src/lib/area-anchors.ts), counts of
// places per category and subcategory within 5/10/15 min walk and 5/10/15/20 min drive, the nearest named
// places with road-network times, and drive/walk times to the airports and the Brickell financial core.
//
// Inputs (prepared by .github/workflows/proximity-refresh.yml):
//   --osm <file.geojson>   POIs exported from an OpenStreetMap extract (osmium export)
//   OSRM_FOOT, OSRM_CAR     base URLs of OSRM servers (foot and car profiles) built from the same extract
// County layers are fetched live from Miami-Dade County Open Data (ArcGIS REST).
// Usage: node scripts/build-proximity.cjs --osm pois.geojson [--out src/data/proximity.json] [--print-osmium-filters]
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const originalResolve = Module._resolveFilename;
Module._resolveFilename = function (name, ...args) {
  if (name.startsWith('@/')) name = path.join(root, 'src', name.slice(2));
  return originalResolve.call(this, name, ...args);
};
require.extensions['.ts'] = (module, filename) => {
  const source = fs.readFileSync(filename, 'utf8');
  module._compile(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true } }).outputText, filename);
};
const { poiCategories, countyLayers, walkBuckets, driveBuckets, proximityAttribution } = require('../src/lib/poi-taxonomy.ts');
const { areaZones, destinations } = require('../src/lib/area-anchors.ts');

const arg = name => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : undefined; };
const UA = 'BrickellHomesForSale-proximity-build/1.0 (+https://brickellhomesforsale.com)';
const sleep = ms => new Promise(r => setTimeout(r, ms));

// ---- Selector parsing: 'nwr["k"="v"]["k2"~"re"]["k3"!="v"]' -> {types, conds}
function parseSelector(sel) {
  const m = sel.match(/^(node|way|nwr)/);
  const types = m[1] === 'nwr' ? ['node', 'way', 'relation'] : [m[1]];
  const conds = [...sel.matchAll(/\["([^"]+)"(=|~|!=)"([^"]*)"\]/g)].map(([, k, op, v]) => ({ k, op, v, re: op === '~' ? new RegExp(v) : null }));
  return { types, conds };
}
const matches = (props, type, { types, conds }) => types.includes(type) && conds.every(c => {
  const val = props[c.k];
  if (c.op === '=') return val === c.v;
  if (c.op === '!=') return val !== c.v;
  return val !== undefined && c.re.test(val);
});

if (process.argv.includes('--print-osmium-filters')) {
  // Broad key filters for `osmium tags-filter`; exact matching happens below.
  const keys = new Set();
  for (const c of poiCategories) for (const s of c.subs) for (const sel of s.osm ?? []) {
    const { types, conds } = parseSelector(sel);
    const first = conds[0];
    const t = types.length > 1 ? 'nwr' : types[0][0];
    keys.add(first.op === '=' ? `${t}/${first.k}=${first.v}` : `${t}/${first.k}`);
  }
  console.log([...keys].join(' '));
  process.exit(0);
}

// ---- Geometry helpers
const toRad = d => d * Math.PI / 180;
function km(a, b) {
  const dLat = toRad(b.lat - a.lat), dLon = toRad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
function representativePoint(geom) {
  if (geom.type === 'Point') return { lon: geom.coordinates[0], lat: geom.coordinates[1] };
  const flat = JSON.stringify(geom.coordinates).match(/-?\d+\.\d+,-?\d+\.\d+/g).map(p => p.split(',').map(Number));
  const lon = flat.reduce((s, p) => s + p[0], 0) / flat.length, lat = flat.reduce((s, p) => s + p[1], 0) / flat.length;
  return { lon, lat };
}

// ---- Sources
function loadOsm(file) {
  const gj = JSON.parse(fs.readFileSync(file, 'utf8'));
  const parsed = poiCategories.flatMap(c => c.subs.flatMap(s => (s.osm ?? []).map(sel => ({ cat: c.key, sub: s.key, sel: parseSelector(sel) }))));
  const out = [];
  for (const f of gj.features) {
    const props = f.properties || {};
    const id = String(f.id ?? props['@id'] ?? '');
    const type = id.startsWith('w') || props['@type'] === 'way' ? 'way' : id.startsWith('r') || props['@type'] === 'relation' ? 'relation' : 'node';
    if (Object.keys(props).some(k => /^(disused|abandoned|was|demolished):/.test(k))) continue;
    const hits = parsed.filter(p => matches(props, type, p.sel));
    if (!hits.length || !f.geometry) continue;
    const pt = representativePoint(f.geometry);
    for (const h of hits) out.push({ ...pt, name: props.name || null, cat: h.cat, sub: h.sub, source: 'OpenStreetMap', id: `osm:${id}` });
  }
  return out;
}

async function loadCounty(bbox) {
  const out = [];
  for (const c of poiCategories) for (const s of c.subs) {
    if (!s.county) continue;
    const layer = countyLayers[s.county];
    const q = new URLSearchParams({ where: '1=1', geometry: bbox.join(','), geometryType: 'esriGeometryEnvelope', inSR: '4326', outSR: '4326', outFields: '*', returnGeometry: 'true', f: 'json', resultRecordCount: '2000' });
    const res = await fetch(`${layer.url}/query?${q}`, { headers: { 'user-agent': UA } });
    const data = await res.json();
    if (data.error) throw new Error(`${s.county}: ${data.error.message}`);
    for (const f of data.features) {
      const a = f.attributes;
      if (a.STATUS && !/active|open/i.test(String(a.STATUS))) continue;
      const lat = f.geometry?.y ?? a.LAT, lon = f.geometry?.x ?? a.LON;
      if (typeof lat !== 'number' || typeof lon !== 'number') continue;
      out.push({ lat, lon, name: titleCase(a[layer.name]), cat: c.key, sub: s.key, source: layer.label, id: `county:${s.county}:${a.OBJECTID}` });
    }
  }
  return out;
}
// County names are upper case; keep short acronyms (KLA, UM) and lower-case small words.
const small = new Set(['OF', 'AND', 'THE', 'AT', 'IN', 'ON', 'FOR']);
const titleCase = s => s ? String(s).trim().split(/\s+/).map((w, i) => /^[A-Z]{2,3}$/.test(w) && !small.has(w) ? w : i > 0 && small.has(w) ? w.toLowerCase() : w.charAt(0) + w.slice(1).toLowerCase()).join(' ') : null;

// ---- Routing (OSRM table service, one source -> many destinations)
async function table(base, profile, from, dests) {
  const out = [];
  for (let i = 0; i < dests.length; i += 200) {
    const chunk = dests.slice(i, i + 200);
    const coords = [from, ...chunk].map(p => `${p.lon.toFixed(6)},${p.lat.toFixed(6)}`).join(';');
    const res = await fetch(`${base}/table/v1/${profile}/${coords}?sources=0&annotations=duration,distance`);
    const data = await res.json();
    if (data.code !== 'Ok') throw new Error(`OSRM ${base}: ${data.code} ${data.message || ''}`);
    data.durations[0].slice(1).forEach((d, j) => out.push({ min: d == null ? null : d / 60, km: data.distances[0][j + 1] == null ? null : data.distances[0][j + 1] / 1000 }));
  }
  return out;
}

function dedupe(pois) {
  const seen = [];
  return pois.filter(p => {
    const dup = seen.find(q => q.cat === p.cat && q.sub === p.sub && (q.name ?? '') === (p.name ?? '') && km(p, q) < 0.05);
    if (dup) return false;
    seen.push(p); return true;
  });
}

async function main() {
  const osmFile = arg('--osm');
  if (!osmFile) throw new Error('Provide --osm <pois.geojson>');
  const foot = process.env.OSRM_FOOT, car = process.env.OSRM_CAR;
  if (!foot || !car) throw new Error('Set OSRM_FOOT and OSRM_CAR');
  const all = Object.values(areaZones).flat();
  const pad = 0.2;
  const bbox = [Math.min(...all.map(a => a.lon)) - pad, Math.min(...all.map(a => a.lat)) - pad, Math.max(...all.map(a => a.lon)) + pad, Math.max(...all.map(a => a.lat)) + pad];
  const pois = dedupe([...loadOsm(osmFile), ...(await loadCounty(bbox))]);
  console.log(`POIs: ${pois.length}`);
  const dest = Object.values(destinations);
  // Bucket order in every count array: walk 5/10/15, then drive 5/10/15/20.
  const buckets = [...walkBuckets.map(m => ['walk', m]), ...driveBuckets.map(m => ['drive', m])];
  const round = v => v == null ? null : Math.round(v);

  const zones = {};
  for (const [area, list] of Object.entries(areaZones)) for (const a of list) {
    // Straight-line prefilter only to limit routing requests: 3 km for walking (15 min ≈ 1.25 km), 18 km for driving.
    // Every time below is a routed road-network time, never a straight-line estimate.
    const walkIdx = pois.map((p, i) => i).filter(i => km(a, pois[i]) <= 3);
    const driveIdx = pois.map((p, i) => i).filter(i => km(a, pois[i]) <= 18);
    const w = await table(foot, 'foot', a, walkIdx.map(i => pois[i]));
    const d = await table(car, 'driving', a, driveIdx.map(i => pois[i]));
    const t = new Map();
    walkIdx.forEach((i, j) => { if (w[j].min != null) t.set(i, { ...t.get(i), walk: w[j].min, walkKm: w[j].km }); });
    driveIdx.forEach((i, j) => { if (d[j].min != null) t.set(i, { ...t.get(i), drive: d[j].min, driveKm: d[j].km }); });
    const rows = [...t.entries()].map(([i, v]) => ({ p: pois[i], ...v }));
    const countOf = list => buckets.map(([k, m]) => new Set(list.filter(r => r[k] != null && r[k] <= m).map(r => r.p.id)).size);

    const cats = {};
    for (const c of poiCategories) {
      const inCat = rows.filter(r => r.p.cat === c.key);
      // Rank by walking time when walkable (≤20 min), otherwise after all walkable places by driving time.
      const rank = r => r.walk != null && r.walk <= 20 ? r.walk : 20 + (r.drive ?? 999);
      const place = r => ({ name: r.p.name, sub: r.p.sub, walkMin: r.walk == null || r.walk > 20 ? null : Math.max(1, round(r.walk)), driveMin: r.drive == null ? null : Math.max(1, round(r.drive)), source: r.p.source, id: r.p.id });
      const named = list => list.filter(r => r.p.name && rank(r) <= 45).sort((x, y) => rank(x) - rank(y))
        .filter((r, k, arr) => arr.findIndex(o => o.p.name === r.p.name) === k);
      // Shortest routed time to any place (named or not), used for scoring.
      const fastest = list => {
        const w = list.map(r => r.walk).filter(v => v != null), d = list.map(r => r.drive).filter(v => v != null);
        return [w.length ? Math.max(1, round(Math.min(...w))) : null, d.length ? Math.max(1, round(Math.min(...d))) : null];
      };
      const subs = {};
      for (const s of c.subs) {
        const inSub = inCat.filter(r => r.p.sub === s.key);
        const n = countOf(inSub);
        if (!n.some(Boolean)) continue;
        const near = named(inSub)[0];
        subs[s.key] = { n, m: fastest(inSub), ...(near ? { near: place(near) } : {}) };
      }
      cats[c.key] = { n: countOf(inCat), m: fastest(inCat), subs, nearest: named(inCat).slice(0, 3).map(place) };
    }
    const dw = await table(foot, 'foot', a, dest);
    const dd = await table(car, 'driving', a, dest);
    const to = Object.fromEntries(Object.keys(destinations).map((k, j) => [k, {
      walkMin: dw[j].min != null && dw[j].min <= 30 ? Math.max(1, round(dw[j].min)) : null,
      driveMin: dd[j].min == null ? null : Math.max(1, round(dd[j].min)),
      km: dd[j].km == null ? null : Math.round(dd[j].km * 10) / 10
    }]));
    zones[a.key] = { area, name: a.name, lat: a.lat, lon: a.lon, cats, to };
    console.log(`${a.key}: ${rows.length} places routed`);
  }
  const out = {
    generated_at: new Date().toISOString().slice(0, 10),
    method: 'Road-network travel times from public reference points in each neighbourhood (OSRM foot and car profiles on OpenStreetMap; driving without live traffic).',
    attribution: proximityAttribution,
    sources: { osm: process.env.OSM_EXTRACT || 'Geofabrik Florida extract', county: 'Miami-Dade County Open Data (ArcGIS REST)', routing: 'OSRM' },
    buckets: buckets.map(([k, m]) => `${k}${m}`),
    zones
  };
  const file = arg('--out') || path.join(root, 'src/data/proximity.json');
  fs.writeFileSync(file, JSON.stringify(out) + '\n');
  console.log(`Wrote ${file}: ${Object.keys(zones).length} zones`);
}
main().catch(e => { console.error(e.message); process.exitCode = 1; });
