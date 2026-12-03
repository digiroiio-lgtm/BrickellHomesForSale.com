/* eslint-disable @typescript-eslint/no-require-imports */
// Validates src/data/proximity.json. Empty data (generated_at null) is allowed until the first refresh.
const fs = require('node:fs');
const path = require('node:path');
const data = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/data/proximity.json'), 'utf8'));
const problems = [];
if (!data.generated_at) { console.log('Proximity data not generated yet; lifestyle sections stay hidden.'); process.exit(0); }
const age = (Date.now() - Date.parse(`${data.generated_at}T00:00:00Z`)) / 864e5;
if (age > 45) console.warn(`Warning: proximity data is ${Math.round(age)} days old (refresh monthly).`);
if (!/OpenStreetMap/.test(data.attribution || '')) problems.push('Missing OpenStreetMap attribution');
if (!Array.isArray(data.buckets) || data.buckets.length !== 7) problems.push('Bucket list must hold walk 5/10/15 and drive 5/10/15/20');
// Every reference point in src/lib/area-anchors.ts must have data.
const expected = [...fs.readFileSync(path.join(__dirname, '../src/lib/area-anchors.ts'), 'utf8').matchAll(/z\('([\w-]+)', /g)].map(m => m[1])
  .filter(k => !['mia', 'fll', 'financial-core'].includes(k));
for (const k of expected) {
  const r = data.zones?.[k];
  if (!r) { problems.push(`${k}: missing`); continue; }
  if (typeof r.lat !== 'number' || typeof r.lon !== 'number') problems.push(`${k}: no coordinates`);
  for (const [c, v] of Object.entries(r.cats || {})) {
    if (!Array.isArray(v.n) || v.n.length !== 7) problems.push(`${k}/${c}: bad counts`);
    // Counts in a larger window can never be smaller than in a smaller one.
    if (v.n && (v.n[0] > v.n[1] || v.n[1] > v.n[2] || v.n[3] > v.n[4] || v.n[4] > v.n[5] || v.n[5] > v.n[6])) problems.push(`${k}/${c}: counts not monotonic`);
    for (const [sk, sv] of Object.entries(v.subs || {})) if (!Array.isArray(sv.n) || sv.n.length !== 7) problems.push(`${k}/${c}/${sk}: bad sub counts`);
    for (const n of v.nearest || []) if (!n.source || !n.id || !n.name) problems.push(`${k}/${c}: place without name, source or id`);
  }
}
if (problems.length) { console.error(problems.join('\n')); process.exitCode = 1; } else console.log(`Proximity data OK for ${expected.length} reference points (${data.generated_at}).`);
