#!/usr/bin/env node
// Looks up the FEMA flood zone and the Miami-Dade hurricane evacuation zone for each public reference point
// in src/lib/area-anchors.ts (parks, plazas, stations), from Miami-Dade County Open Data (ArcGIS).
// Writes src/data/flood-zones.json. These describe public points, never a home or building: a building
// a block away can sit in a different zone, so buyers must check the exact address on the FEMA map.
// Usage: node scripts/flood-zones.cjs
/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require('fs');
const path = require('path');
const ts = require('typescript');
require.extensions['.ts'] = (module, filename) => {
  const source = fs.readFileSync(filename, 'utf8');
  module._compile(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText, filename);
};
const { areaZones } = require('../src/lib/area-anchors.ts');

const BASE = 'https://services.arcgis.com/8Pc9XBTAsYuxx9Ny/ArcGIS/rest/services';
const layers = {
  flood: { service: 'FEMAFloodZone_gdb', fields: 'FZONE,ZONESUBTY', label: 'Miami-Dade County Open Data: FEMA Flood Zone' },
  evac: { service: 'HurricaneEvacZone_gdb', fields: 'ZONEID', label: 'Miami-Dade County Open Data: Hurricane Evacuation Zone' }
};

// Points outside Miami-Dade (Broward) are not in the county layers: fall back to FEMA's National Flood Hazard Layer.
// No Broward evacuation layer is queried, so those points carry no evacuation zone.
const NFHL = 'https://hazards.fema.gov/arcgis/rest/services/public/NFHL/MapServer/28';
const nfhl = { url: NFHL, fields: 'FLD_ZONE,ZONE_SUBTY', label: 'FEMA National Flood Hazard Layer (for points outside Miami-Dade)' };

async function query(layer, lon, lat) {
  const url = `${layer.url ?? `${BASE}/${layer.service}/FeatureServer/0`}/query?geometry=${lon},${lat}&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=${layer.fields}&returnGeometry=false&f=json`;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const j = await res.json();
      if (j.error) throw new Error(j.error.message);
      return (j.features ?? []).map(f => f.attributes);
    } catch (e) {
      if (attempt === 3) throw e;
      await new Promise(r => setTimeout(r, 1000 * (attempt + 1)));
    }
  }
}

(async () => {
  const points = {};
  for (const [area, zones] of Object.entries(areaZones)) {
    for (const z of zones) {
      let flood = await query(layers.flood, z.lon, z.lat);
      const evac = await query(layers.evac, z.lon, z.lat);
      if (!flood.length) flood = (await query(nfhl, z.lon, z.lat)).map(a => ({ FZONE: a.FLD_ZONE, ZONESUBTY: a.ZONE_SUBTY }));
      const f = flood[0];
      const zone = f ? String(f.FZONE).trim() : null;
      const sub = f && f.ZONESUBTY ? String(f.ZONESUBTY).trim() || null : null;
      const e = evac[0] && evac[0].ZONEID != null ? String(evac[0].ZONEID).trim() : null;
      points[z.key] = { area, name: z.name, floodZone: zone, subtype: sub, evacZone: e || null };
      process.stdout.write(`${z.key}: ${zone} ${sub ?? ''} evac ${e ?? '-'}\n`);
    }
  }
  const out = {
    generated_at: new Date().toISOString().slice(0, 10),
    method: 'Point-in-polygon lookup of each public reference point against the county-published FEMA flood zone and hurricane evacuation zone layers.',
    sources: { ...Object.fromEntries(Object.entries(layers).map(([k, v]) => [k, `${v.label} (${BASE}/${v.service}/FeatureServer/0)`])), nfhl: `${nfhl.label} (${NFHL})` },
    points
  };
  fs.writeFileSync(path.join(__dirname, '../src/data/flood-zones.json'), JSON.stringify(out, null, 1) + '\n');
})().catch(e => { console.error(e); process.exit(1); });
