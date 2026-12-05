/* eslint-disable @typescript-eslint/no-require-imports */
// Static SEO hygiene check over guide and building metadata. Fails on duplicates and over-long titles.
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
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true } }).outputText, filename);
require.extensions['.tsx'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true, jsx: ts.JsxEmit.ReactJSX } }).outputText, filename);
const { guides } = require('../src/lib/content.ts');
const { buildings } = require('../src/lib/buildings.ts');
const { fullTitle, richDescription, buildingTitle } = require('../src/lib/seo.tsx');
const { marketExamples } = require('../src/lib/market-examples.ts');
const { profileTitle, profileDescription, profilePath } = require('../src/lib/profiles.ts');
const { publishedTags, tagPath } = require('../src/lib/tags.ts');
const { publishedAreas, areaPath, areaTitle, areaDescription } = require('../src/lib/areas.ts');
const problems = [];
const seenTitles = new Map();
const seenDescriptions = new Map();
const check = (label, title, description) => {
  const t = fullTitle(title);
  if (t.length > 60) problems.push(`${label}: title is ${t.length} chars (max 60): ${t}`);
  if (description.length > 160) problems.push(`${label}: description is ${description.length} chars (max 160)`);
  if (description.length < 70) problems.push(`${label}: description is ${description.length} chars (min 70)`);
  if (/current (availability|inventory)/i.test(`${title} ${description}`)) problems.push(`${label}: implies live availability`);
  if (seenTitles.has(t)) problems.push(`${label}: duplicate title with ${seenTitles.get(t)}`);
  if (seenDescriptions.has(description)) problems.push(`${label}: duplicate description with ${seenDescriptions.get(description)}`);
  seenTitles.set(t, label); seenDescriptions.set(description, label);
};
for (const g of guides) check(`/${g.slug}/`, g.title, richDescription(g.description, ['Independent Brickell buyer guide; no MLS listings or prices shown.', 'Independent Brickell buyer guide; no MLS listings.', 'No MLS listings or prices shown.']));
for (const b of buildings) check(`/buildings/${b.slug}/`, buildingTitle(b.name), richDescription(b.summary, ['Source-linked facts and buyer questions; no listings or prices shown.', 'Source-linked facts and buyer questions; no listings.', 'No listings or prices shown.']));
for (const x of marketExamples) check(profilePath(x), profileTitle(x), profileDescription(x));
// Profile data sanity: bands that no real home could have (too small per bedroom, more than two baths per bedroom plus one,
// collapsed bands, implausible price per square foot) point to a typo or unsourced figures.
for (const x of marketExamples) {
  const sqft = (x.sqftMin + x.sqftMax) / 2;
  const ppsf = (x.priceMin + x.priceMax) / 2 / sqft;
  if (x.beds > 0 && sqft / x.beds < 300) problems.push(`${x.code}: ${Math.round(sqft / x.beds)} sqft per bedroom (min 300)`);
  if (x.baths < 1 || x.baths > Math.max(x.beds, 1) * 2 + 1) problems.push(`${x.code}: ${x.baths} baths for ${x.beds} beds`);
  if (x.sqftMax - x.sqftMin < 200) problems.push(`${x.code}: sqft band narrower than 200`);
  if (x.priceMax <= x.priceMin) problems.push(`${x.code}: empty price band`);
  if (ppsf < 120 || ppsf > 6000) problems.push(`${x.code}: $${Math.round(ppsf)}/sqft is implausible`);
}
for (const t of publishedTags()) check(tagPath(t), t.title, t.description);
for (const a of publishedAreas()) check(areaPath(a), areaTitle(a), areaDescription(a));
if (problems.length) { console.error(problems.join('\n')); process.exitCode = 1; } else console.log(`SEO metadata OK for ${guides.length} guides and ${buildings.length} buildings and ${marketExamples.length} profiles and ${publishedTags().length} tag pages and ${publishedAreas().length} area pages.`);
