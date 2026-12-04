/* eslint-disable @typescript-eslint/no-require-imports */
// The committed manifest binds editorial dates to the text for each page.
// A content edit fails the build until its revision date and fingerprint are reviewed.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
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
const { searchGuide, searchFaqs } = require('../src/lib/search-guide.ts');
const { guides } = require('../src/lib/content.ts');
const { buildings } = require('../src/lib/buildings.ts');
const { propertyTypeContent } = require('../src/lib/property-type-content.ts');
const { buyerGuideContent } = require('../src/lib/buyer-guide-content.ts');
const { residentialDetail, additionalDetails } = require('../src/lib/residential-content.ts');
const { matrices } = require('../src/lib/decision-matrices.ts');
const { trust } = require('../src/lib/trust-content.ts');
const { guideFaqs } = require('../src/lib/guide-faqs.ts');
const carFree = require('../src/lib/research/car-free.ts');
const carFreeGuide = require('../src/lib/research/car-free-guide.ts');
const { dataGuideBySlug } = require('../src/lib/research/data-guides.ts');
const { marketExamples } = require('../src/lib/market-examples.ts');
const { publishedSegments } = require('../src/lib/market-segments.ts');
const { profilePath } = require('../src/lib/profiles.ts');
const { publishedAreas, areaPath, areaInfo, profilesInArea } = require('../src/lib/areas.ts');
const { areaEditorial } = require('../src/lib/area-editorial.ts');
const { areaBanners } = require('../src/lib/area-banners.ts');
const { publishedTags, tagPath, profilesForTag } = require('../src/lib/tags.ts');
const origin = require('../src/lib/origin/data.ts');
const { originPages } = require('../src/lib/origin/pages.ts');
const { publishedArticles, articlePath } = require('../src/lib/origin/articles.ts');
const file = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const proximityData = JSON.parse(file('src/data/proximity.json'));
const { areaZones } = require('../src/lib/area-anchors.ts');
// Lifestyle & Proximity inputs for an area: data date plus the stored values of its reference points.
const reach = a => proximityData.generated_at ? [proximityData.generated_at, (areaZones[a] ?? []).map(z => proximityData.zones?.[z.key] ?? null)] : null;
// Data pages: dated by their own inputs (records + page template), so one changed profile does not move every date.
const manifestPath = path.join(root, 'src/lib/content-revisions.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const sha = value => crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
const pages = Object.fromEntries([
  ['/', sha([fs.readFileSync(path.join(root, 'src/app/page.tsx'), 'utf8'), guides.map(g => [g.slug, g.title]), buildings.map(b => [b.slug, b.name])])],
  ['/buildings/', sha([fs.readFileSync(path.join(root, 'src/app/buildings/page.tsx'), 'utf8'), buildings.map(b => [b.slug, b.name, b.summary])])],
  ['/buyer-guides/', sha([fs.readFileSync(path.join(root, 'src/app/buyer-guides/page.tsx'), 'utf8'), guides.map(g => [g.slug, g.title, g.description])])],
  ...Object.entries(trust).map(([slug, value]) => [`/${slug}/`, sha(value)]),
  ['/privacy/', sha(fs.readFileSync(path.join(root, 'src/app/privacy/page.tsx'), 'utf8'))],
  ['/brickell-condo-buyer-questions/', sha([fs.readFileSync(path.join(root, 'src/app/brickell-condo-buyer-questions/page.tsx'), 'utf8'), fs.readFileSync(path.join(root, 'src/components/BuyerQuestions.tsx'), 'utf8')])],
  // Research pages: dated by their template and the computed index (moves when the monthly proximity data changes).
  ['/value-intelligence/', sha([file('src/app/value-intelligence/page.tsx')])],
  ['/research/', sha([file('src/app/research/page.tsx'), carFree.carFreeAreas().map(r => [r.area, r.index])])],
  ['/research/miami-car-free-living-index/', sha([file('src/app/research/miami-car-free-living-index/page.tsx'), file('src/components/CarFreeFindings.tsx'), carFree.carFreeAreas()])],
  ...guides.map(g => [`/${g.slug}/`, sha([...(g.slug === carFree.CAR_FREE_GUIDE ? [carFreeGuide.carFreeDetail, carFreeGuide.carFreeFaqs, carFree.carFreeAreas(), file('src/components/CarFreeFindings.tsx')] : []), g, propertyTypeContent[g.slug], buyerGuideContent[g.slug], residentialDetail[g.slug], additionalDetails[g.slug], matrices[g.slug], dataGuideBySlug(g.slug) ?? null, ...(g.slug === searchGuide.slug ? [searchFaqs] : []), ...(guideFaqs[g.slug] ? [guideFaqs[g.slug]] : [])])]),
  ['/homes/', sha([marketExamples, publishedSegments(), file('src/app/homes/page.tsx'), file('src/components/MarketExamples.tsx')])],
  ...marketExamples.map(x => [profilePath(x), sha([x, file('src/components/ProfilePage.tsx'), file('src/lib/profiles.ts'), file('src/lib/rent-benchmarks.ts'), reach(x.area), x.zone ?? null])]),
  ...publishedAreas().map(a => [areaPath(a), sha([profilesInArea(a), areaInfo[a], areaEditorial[a], areaBanners[a] ?? null, reach(a), file('src/app/homes/areas/[area]/page.tsx')])]),
  ...publishedTags().map(t => [tagPath(t), sha([t, profilesForTag(t).map(x => x.code), file('src/app/homes/tags/[tag]/page.tsx')])]),
  [origin.ORIGIN_HUB_PATH, sha([file('src/app/origin-hub/page.tsx'), file('src/components/OriginMap.tsx'), file('src/components/OriginBits.tsx'), origin.markets, origin.sources, origin.signals, publishedArticles().map(a => [a.slug, a.title, a.description])])],
  ...origin.publishedMarkets().filter(m => originPages()[m.key]).map(m => [origin.marketPath(m), sha([originPages()[m.key], origin.marketSignals(m.key), m, file('src/app/origin-hub/[market]/page.tsx'), file('src/components/OriginBits.tsx')])]),
  ...publishedArticles().map(a => [articlePath(a), sha([a, file('src/app/origin-hub/insights/[slug]/page.tsx')])]),
  ...buildings.map(b => [`/buildings/${b.slug}/`, sha([b, fs.readFileSync(path.join(root, 'src/app/buildings/[slug]/page.tsx'), 'utf8')])])
]);
let invalid = false;
for (const [url, hash] of Object.entries(pages)) {
  const entry = manifest[url];
  if (!entry || entry.hash !== hash || !/^\d{4}-\d\d-\d\d$/.test(entry.date)) {
    console.error(`Content revision needs review: ${url}`);
    invalid = true;
  }
}
for (const url of Object.keys(manifest)) if (!pages[url]) { console.error(`Stale content revision: ${url}`); invalid = true; }
if (process.argv.includes('--snapshot')) {
  // Only run deliberately after checking which URLs changed and assigning the actual editorial dates.
  const date = process.argv.find(arg => /^--date=\d{4}-\d\d-\d\d$/.test(arg))?.slice(7);
  if (!date) throw new Error('Provide --date=YYYY-MM-DD (actual editorial revision date)');
  const next = Object.fromEntries(Object.entries(pages).map(([url, hash]) => [url, { date: manifest[url]?.hash === hash ? manifest[url].date : date, hash }]));
  fs.writeFileSync(manifestPath, JSON.stringify(next, null, 2) + '\n');
} else if (invalid) process.exitCode = 1;
