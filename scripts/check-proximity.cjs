/* eslint-disable @typescript-eslint/no-require-imports */
// Validates src/data/proximity.json. Empty data (generated_at null) is allowed until the first refresh.
const fs = require('node:fs');
const path = require('node:path');
const data = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/data/proximity.json'), 'utf8'));
const problems = [];
if (!data.generated_at) { console.log('Proximity data not generated yet; sections stay hidden.'); process.exit(0); }
const age = (Date.now() - Date.parse(`${data.generated_at}T00:00:00Z`)) / 864e5;
if (age > 45) console.warn(`Warning: proximity data is ${Math.round(age)} days old (refresh monthly).`);
if (!/OpenStreetMap/.test(data.attribution || '')) problems.push('Missing OpenStreetMap attribution');
// Every area with an anchor (src/lib/area-anchors.ts) must have data.
const expected = [...fs.readFileSync(path.join(__dirname, '../src/lib/area-anchors.ts'), 'utf8').matchAll(/^  (\w+): \[\{ name/gm)].map(m => m[1]);
for (const a of expected) {
  const r = data.areas[a];
  if (!r) { problems.push(`${a}: missing`); continue; }
  if (!r.anchors?.length) problems.push(`${a}: no anchor`);
  for (const [k, c] of Object.entries(r.categories || {})) for (const n of c.nearest || []) if (!n.source || !n.id || !n.name) problems.push(`${a}/${k}: place without name, source or id`);
}
if (problems.length) { console.error(problems.join('\n')); process.exitCode = 1; } else console.log(`Proximity data OK for ${expected.length} areas (${data.generated_at}).`);
