/* eslint-disable @typescript-eslint/no-require-imports */
// Writes src/data/lifestyle-profiles.json: for every home profile, the Lifestyle & Proximity scores above 80
// (categories and wellness cards), keyed by profile code. Small enough to ship with the client-side matcher,
// so tags and the NeedMatcher never import the large proximity.json.
// Run after scripts/build-proximity.cjs: node scripts/build-lifestyle-profiles.cjs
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
const { profileScores, proximity } = require('../src/lib/lifestyle/data.ts');
const { marketExamples } = require('../src/lib/market-examples.ts');

const scores = {};
for (const x of marketExamples) {
  // Keep only what tags use (Healthy Living and theme scores) so the client file stays small.
  const s = Object.fromEntries(Object.entries(profileScores(x.area, x.zone) ?? {}).filter(([k]) => k === 'healthy-living' || k.startsWith('theme:')));
  if (Object.keys(s).length) scores[x.code] = s;
}
const out = { generated_at: proximity.generated_at, threshold: 80, scores };
const file = path.join(root, 'src/data/lifestyle-profiles.json');
fs.writeFileSync(file, JSON.stringify(out) + '\n');
console.log(`Wrote ${path.relative(root, file)}: ${Object.keys(scores).length} profiles with scores above 80.`);
