/* eslint-disable @typescript-eslint/no-require-imports */
// Writes src/data/compare-facts.json: the area-level location facts the /compare/ page shows, keyed by a profile's
// reference point (zone) or, when it has none, by its area. Drive times, flood and evacuation zones and the
// Car-Free Index are all measured at public reference points, never at a home. Small, so /compare/ can load it lazily.
// Run after scripts/build-proximity.cjs and scripts/flood-zones.cjs: node scripts/build-compare-data.cjs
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
  module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true, resolveJsonModule: true } }).outputText, filename);
};
const { proximity } = require('../src/lib/lifestyle/data.ts');
const { toDest, floodPoints, zoneLabel, floodAsOf, pointsOf } = require('../src/lib/research/area-access.ts');
const { carFreeArea } = require('../src/lib/research/car-free.ts');
const { marketExamples } = require('../src/lib/market-examples.ts');
const flood = require('../src/data/flood-zones.json');

const zones = proximity.zones ?? {};
const uniq = xs => [...new Set(xs.filter(Boolean))];
const facts = {};
for (const x of marketExamples) {
  const zoneHere = x.zone && zones[x.zone] && zones[x.zone].area === x.area ? x.zone : null;
  const key = zoneHere ?? `area:${x.area}`;
  if (facts[key]) continue;
  const cf = carFreeArea(x.area);
  if (zoneHere) {
    const z = zones[zoneHere], f = flood.points[zoneHere];
    const pt = cf?.points.find(p => p.key === zoneHere);
    facts[key] = {
      from: z.name,
      drive: { core: z.to.financialCore?.driveMin ?? null, mia: z.to.mia?.driveMin ?? null, fll: z.to.fll?.driveMin ?? null },
      flood: f?.floodZone ? zoneLabel(f) : null, evac: f?.evacZone ?? null,
      carFree: pt ? pt.index : cf?.index ?? null
    };
  } else {
    const pts = pointsOf(x.area), fp = floodPoints(x.area);
    facts[key] = {
      from: pts.length === 1 ? pts[0].name : `${pts.length} reference points`,
      drive: { core: toDest(x.area, 'financialCore').drive, mia: toDest(x.area, 'mia').drive, fll: toDest(x.area, 'fll').drive },
      flood: uniq(fp.map(zoneLabel)).join(' / ') || null, evac: uniq(fp.map(p => p.evacZone)).join(' / ') || null,
      carFree: cf?.index ?? null
    };
  }
}
const out = { generated_at: proximity.generated_at, flood_as_of: floodAsOf(), facts };
fs.writeFileSync(path.join(root, 'src/data/compare-facts.json'), JSON.stringify(out) + '\n');
console.log(`Wrote src/data/compare-facts.json: ${Object.keys(facts).length} reference keys.`);
