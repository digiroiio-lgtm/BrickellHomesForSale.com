/* eslint-disable @typescript-eslint/no-require-imports */
// Tests for the Lifestyle & Proximity scoring (src/lib/lifestyle). Run: node --test scripts/check-lifestyle.cjs
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const assert = require('node:assert/strict');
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
  module._compile(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true, resolveJsonModule: true } }).outputText, filename);
};
const score = require('../src/lib/lifestyle/score.ts');
const { lifestyleCategories, featuredCards, categoryById, wellnessCards } = require('../src/lib/lifestyle/categories.ts');
const { lifestyleImages } = require('../src/lib/lifestyle/images.ts');
const { lifestyleGraph } = require('../src/lib/lifestyle/schema.ts');

// ---- Fixture (test-only, not shown anywhere): two reference points with different access.
const C = (n, subs = {}, nearest = [], m = [null, null]) => ({ n, m, subs, nearest });
const S = (n, m, near) => ({ n, m, ...(near ? { near } : {}) });
const near = (name, sub, walkMin, driveMin) => ({ name, sub, walkMin, driveMin, source: 'OpenStreetMap', id: `osm:n-${name}` });
const dense = {
  area: 'core', name: 'Dense point', lat: 25.76, lon: -80.19,
  cats: {
    dining: C([30, 72, 140, 60, 300, 700, 1200], { restaurant: S([22, 55, 110, 50, 250, 600, 1000], [2, 1], near('Fixture Bistro', 'restaurant', 2, 1)), cafe: S([6, 14, 25, 8, 40, 80, 150], [3, 1], near('Fixture Cafe', 'cafe', 3, 1)), bakery: S([2, 3, 5, 2, 10, 20, 50], [4, 1]) , 'fast-food': S([2, 3, 5, 2, 10, 20, 50], [4, 1]) }, [near('Fixture Bistro', 'restaurant', 2, 1)], [2, 1]),
    transit: C([12, 30, 60, 20, 90, 200, 400], { bus: S([10, 25, 50, 15, 80, 180, 350], [1, 1]), metromover: S([2, 5, 10, 5, 10, 20, 50], [3, 1]) }, [near('Fixture Station', 'metromover', 3, 1)], [1, 1]),
    groceries: C([3, 8, 14, 5, 30, 60, 120], { supermarket: S([1, 3, 5, 2, 10, 20, 40], [4, 2]), grocery: S([2, 5, 9, 3, 20, 40, 80], [3, 1]) }, [], [3, 1]),
    health: C([5, 12, 20, 8, 60, 120, 200], { pharmacy: S([1, 2, 4, 2, 8, 15, 30], [5, 2]) }, [], [5, 2]),
    parks: C([2, 4, 6, 3, 10, 20, 40], { park: S([2, 4, 6, 3, 10, 20, 40], [4, 1]) }, [], [4, 1]),
    banks: C([4, 8, 12, 4, 20, 40, 80], { atm: S([4, 8, 12, 4, 20, 40, 80], [2, 1]) }, [], [2, 1])
  },
  to: { mia: { walkMin: null, driveMin: 18, km: 12 }, fll: { walkMin: null, driveMin: 40, km: 45 }, financialCore: { walkMin: 2, driveMin: 1, km: 0.2 } }
};
const sparse = {
  area: 'core', name: 'Sparse point', lat: 25.7, lon: -80.16,
  cats: {
    dining: C([0, 1, 2, 1, 8, 20, 40], { restaurant: S([0, 1, 2, 1, 8, 20, 40], [9, 3]) }, [], [9, 3]),
    transit: C([1, 2, 3, 2, 6, 10, 20], { bus: S([1, 2, 3, 2, 6, 10, 20], [4, 1]) }, [], [4, 1])
  },
  to: { mia: { walkMin: null, driveMin: 30, km: 25 }, fll: { walkMin: null, driveMin: 55, km: 60 }, financialCore: { walkMin: null, driveMin: 22, km: 14 } }
};

test('classification boundaries', () => {
  const cases = [[100, 'Exceptional'], [95, 'Exceptional'], [94, 'Excellent'], [90, 'Excellent'], [89, 'Great'], [85, 'Great'], [84, 'Strong'], [81, 'Strong'], [80, 'Good'], [70, 'Good'], [69, 'Moderate'], [50, 'Moderate'], [49, 'Limited']];
  for (const [s, label] of cases) assert.equal(score.classify(s), label, `score ${s}`);
});

test('profile pages show only scores above 80; null is hidden', () => {
  assert.equal(score.showOnProfile(80), false);
  assert.equal(score.showOnProfile(81), true);
  assert.equal(score.showOnProfile(null), false);
});

test('missing data gives null (hidden), never a guessed score', () => {
  for (const id of ['nightlife', 'coworking', 'arts', 'hotels', 'padel', 'pets', 'healthy-living']) assert.equal(score.zoneScore(categoryById(id), dense), null, id);
  assert.equal(score.zoneScore(categoryById('dining'), { ...dense, cats: {} }), null);
  assert.equal(score.featuredScore('nightlife-entertainment', [dense]), null, 'primary missing hides the composite');
});

test('scores stay within 0–100 and denser access scores higher', () => {
  for (const c of lifestyleCategories) for (const z of [dense, sparse]) {
    const s = score.zoneScore(c, z);
    if (s != null) assert.ok(s >= 0 && s <= 100, `${c.id} ${s}`);
  }
  for (const id of ['dining', 'transit', 'walkability', 'business', 'airport']) {
    assert.ok(score.zoneScore(categoryById(id), dense) > score.zoneScore(categoryById(id), sparse), id);
  }
});

test('neighbourhood score (mean of points) differs from a single-point profile score', () => {
  const c = categoryById('dining');
  const area = score.meanScore(c, [dense, sparse]);
  assert.notEqual(area, score.meanScore(c, [dense]));
  assert.notEqual(area, score.meanScore(c, [sparse]));
  assert.equal(area, Math.round((score.zoneScore(c, dense) + score.zoneScore(c, sparse)) / 2));
});

test('profile ordering: highest score first', () => {
  const s = lifestyleCategories.map(c => ({ id: c.id, s: score.meanScore(c, [dense]) })).filter(x => score.showOnProfile(x.s)).sort((a, b) => b.s - a.s);
  for (let i = 1; i < s.length; i++) assert.ok(s[i - 1].s >= s[i].s);
});

test('card text uses only numbers present in the data', () => {
  const allowed = new Set(['5', '10', '15', '20', '7', '0', '100']); // bucket minutes, essentials total, scale
  const collect = v => { if (Array.isArray(v)) v.forEach(collect); else if (v && typeof v === 'object') Object.values(v).forEach(collect); else if (typeof v === 'number') allowed.add(String(v)); };
  collect([dense, sparse]);
  for (const zones of [[dense], [sparse], [dense, sparse]]) {
    for (const c of lifestyleCategories) {
      const st = score.categoryStats(c, zones);
      if (!st) continue;
      // Category totals are sums of the fed subcategory counts; walkability reports essentials (0–7).
      for (const z of zones) for (const v of score.inputs(c, z)?.counts ?? []) allowed.add(String(v));
      for (let k = 0; k <= 7; k++) allowed.add(String(k));
      const text = [...Object.values(st.primary), ...st.insights].join(' ');
      for (const n of text.match(/\d+/g) ?? []) assert.ok(allowed.has(n), `${c.id}: "${n}" in "${text}"`);
    }
  }
});

test('straight-line distance is never presented as a time', () => {
  for (const c of lifestyleCategories) {
    const st = score.categoryStats(c, [dense, sparse]);
    if (!st) continue;
    const text = [...Object.values(st.primary), ...st.insights].join(' ');
    assert.doesNotMatch(text, /\b(km|mi|miles|as the crow)\b/i, c.id);
  }
});

test('registry: 21 categories with the brief’s priorities, images and credits for each', () => {
  const brief = { dining: 98, walkability: 98, coffee: 97, transit: 97, schools: 96, fitness: 96, nightlife: 95, shopping: 94, groceries: 94, waterfront: 93, parks: 93, business: 92, healthcare: 91, childcare: 90, padel: 89, pets: 88, airport: 87, arts: 86, coworking: 85, hotels: 84, 'healthy-living': 92 };
  assert.equal(lifestyleCategories.length, 21);
  assert.equal(new Set(lifestyleCategories.map(c => c.id)).size, 21);
  for (const c of lifestyleCategories) assert.equal(c.priority, brief[c.id], c.id);
  assert.equal(featuredCards.length, 8);
  for (const key of [...lifestyleCategories.map(c => c.id), ...featuredCards.map(f => f.image), ...wellnessCards.map(c => c.id)]) {
    const img = lifestyleImages[key];
    assert.ok(img && img.alt && img.author && /^https:\/\/unsplash\.com\/photos\//.test(img.url), `credit for ${key}`);
    for (const f of ['480.avif', '480.webp', '720.avif', '720.webp']) {
      const file = path.join(root, 'public/lifestyle', `${key}-${f}`);
      assert.ok(fs.existsSync(file), file);
      assert.ok(fs.statSync(file).size <= 70 * 1024, `${file} over 70 KB`);
    }
  }
});

test('healthy living: own category, icon and photo; makes no health claims', () => {
  const c = categoryById('healthy-living');
  assert.ok(c && c.feeds.some(f => f.cat === 'wellness'));
  assert.match(fs.readFileSync(path.join(root, 'src/components/LineIcon.tsx'), 'utf8'), /\bleaf:/);
  assert.doesNotMatch(`${c.label} ${c.description} ${c.noun}`, /heal(s|ing)|boost|immun|cure|improv|healthiest|best/i);
});

test('wellness group: walk windows, no claims, hidden without walkable places', () => {
  const { wellnessGroup } = require('../src/lib/lifestyle/data.ts');
  for (const c of wellnessCards) {
    assert.equal(c.window, 2, c.id);
    assert.doesNotMatch(`${c.label} ${c.description}`, /heal(s|ing)|boost|immun|cure|improv|healthiest|best/i, c.id);
  }
  assert.equal(wellnessGroup([sparse]).length, 0, 'no wellness data, no cards');
});

test('client-side code never imports the large proximity data', () => {
  for (const f of ['src/lib/tags.ts', 'src/lib/match.ts', 'src/components/NeedMatcher.tsx']) {
    const src = fs.readFileSync(path.join(root, f), 'utf8');
    assert.doesNotMatch(src, /lifestyle\/data|proximity\.json/, f);
  }
  const small = fs.statSync(path.join(root, 'src/data/lifestyle-profiles.json')).size;
  assert.ok(small < 60 * 1024, `lifestyle-profiles.json is ${small} bytes`);
});

test('lifestyle themes: 12 themes, unique ids, walk/drive windows, no claim words, every theme image exists', () => {
  const { lifestyleThemes } = require('../src/lib/lifestyle/themes.ts');
  assert.equal(lifestyleThemes.length, 12);
  assert.equal(new Set(lifestyleThemes.map(t => t.id)).size, 12);
  for (const t of lifestyleThemes) {
    assert.ok(lifestyleImages[t.image], `image for theme ${t.id}`);
    assert.ok(t.cards.length >= 2, t.id);
    assert.equal(new Set(t.cards.map(c => c.id)).size, t.cards.length, `unique card ids in ${t.id}`);
    for (const c of t.cards) {
      assert.ok(c.window >= 0 && c.window <= 6 && c.target > 0 || c.kind !== 'density', c.id);
      assert.doesNotMatch(`${c.label} ${c.description}`, /heal(s|ing)|boost|cure|improv|healthiest|\bbest\b|luxury|premium|safe(st)?\b/i, c.id);
    }
    assert.doesNotMatch(`${t.label} ${t.description}`, /\bbest\b|healthiest|luxury|premium|safe(st)?\b/i, t.id);
  }
});

test('lifestyle themes: a theme with fewer than two reachable cards is hidden; weak cards still count in the score', () => {
  const { themeGroups } = require('../src/lib/lifestyle/data.ts');
  assert.equal(themeGroups([sparse]).length, 0, 'sparse fixture has too little for any theme');
  for (const g of themeGroups([dense])) {
    assert.ok(g.cards.length >= 2);
    assert.ok(g.score >= 0 && g.score <= 100);
    assert.ok(g.score <= Math.max(...g.cards.map(c => c.score)), 'theme score never exceeds its best card');
  }
});

test('lifestyle tags: published only with 3+ profiles and tested from the small precomputed file', () => {
  const tags = require('../src/lib/tags.ts');
  const life = tags.tags.filter(t => t.needOrder >= 25);
  assert.ok(life.length >= 12);
  for (const t of tags.publishedTags()) assert.ok(tags.profilesForTag(t).length >= tags.MIN_TAG_PROFILES, t.slug);
  for (const t of life) {
    assert.ok(t.title.length <= 60 && t.description.length >= 70 && t.description.length <= 160, t.slug);
    assert.doesNotMatch(`${t.title} ${t.h1} ${t.meaning}`, /\bbest\b|healthiest|safe(st)?\b|luxury/i, t.slug);
  }
});

test('structured data has no rating or review markup', () => {
  const cards = [{ id: 'dining', label: 'Dining', score: 90, classification: 'Excellent', stats: { primary: { top: '72 restaurants within a 10-min walk' }, insights: [] } }];
  const json = JSON.stringify(lifestyleGraph('/homes/areas/x/', 'X', [{ key: 'k', name: 'P', lat: 1, lon: 2 }], cards));
  assert.doesNotMatch(json, /AggregateRating|"Review"|ratingValue/);
  assert.match(json, /GeoCoordinates/);
});

test('real data (when generated): profile cards all above 80, featured cards present', () => {
  const { proximity, areaLifestyle, profileLifestyle } = require('../src/lib/lifestyle/data.ts');
  if (!proximity.generated_at) return;
  const { areaZones } = require('../src/lib/area-anchors.ts');
  for (const area of Object.keys(areaZones)) {
    const a = areaLifestyle(area);
    assert.ok(a && a.featured.length >= 4, `${area}: featured cards`);
    const p = profileLifestyle(area);
    for (const c of p?.cards ?? []) assert.ok(c.score > 80, `${area}/${c.id}: ${c.score}`);
  }
  const { marketExamples } = require('../src/lib/market-examples.ts');
  const { zoneByKey } = require('../src/lib/area-anchors.ts');
  for (const x of marketExamples) if (x.zone) assert.equal(zoneByKey(x.zone)?.area, x.area, `${x.code}: zone ${x.zone} not in ${x.area}`);
});

test('lifestyle orbit: every entry maps to a measured card and an icon; no claim words', () => {
  const { orbitEntries, orbitOrder, illustrationFor, illustrationLabels } = require('../src/lib/lifestyle/orbit.ts');
  const { lifestyleThemes } = require('../src/lib/lifestyle/themes.ts');
  const ids = new Set([...lifestyleCategories, ...wellnessCards, ...lifestyleThemes.flatMap(t => t.cards)].map(c => c.id));
  const icons = fs.readFileSync(path.join(root, 'src/components/LineIcon.tsx'), 'utf8');
  for (const e of orbitEntries) {
    assert.ok(ids.has(e.card), `${e.id}: unknown card ${e.card}`);
    assert.match(icons, new RegExp(`\\n  ${e.icon}: `), `${e.id}: missing icon ${e.icon}`);
    assert.doesNotMatch(`${e.label} ${e.short}`, /\bbest\b|luxury|exclusive|private|members|rooftop|michelin|beachfront/i, e.id);
  }
  assert.equal(new Set(orbitEntries.map(e => e.id)).size, orbitEntries.length);
  assert.equal(new Set(orbitOrder('core')).size, orbitOrder('core').length);
  // Illustrations follow the profile type; waterfront only when the profile itself mentions water.
  const base = { priceMin: 600000, headline: 'High-floor 1-bedroom', fitsWho: 'Buyers' };
  assert.equal(illustrationFor({ ...base, type: 'penthouse', floorBand: 'high' }), 'penthouse');
  assert.equal(illustrationFor({ ...base, type: 'townhouse', floorBand: 'low' }), 'townhouse');
  assert.equal(illustrationFor({ ...base, type: 'single-family', floorBand: 'ground' }), 'single-family');
  assert.equal(illustrationFor({ ...base, priceMin: 4000000, type: 'single-family', floorBand: 'ground' }), 'villa');
  assert.equal(illustrationFor({ ...base, type: 'condo', floorBand: 'high' }), 'high-rise');
  assert.equal(illustrationFor({ ...base, headline: 'High-floor 1-bedroom on the Miami River', type: 'condo', floorBand: 'high' }), 'waterfront-condo');
  assert.equal(illustrationFor({ ...base, type: 'condo', floorBand: 'mid' }), 'mid-rise');
  assert.equal(illustrationFor({ ...base, type: 'condo', floorBand: 'low' }), 'boutique');
  for (const v of Object.values(illustrationLabels)) assert.doesNotMatch(v, /view|amenit|pool deck|for sale/i);
});

test('lifestyle orbit (real data): cards above 80, at most 8, no duplicates, matches the profile section rule', () => {
  const { proximity, profileOrbit } = require('../src/lib/lifestyle/data.ts');
  if (!proximity.generated_at) return;
  const { marketExamples } = require('../src/lib/market-examples.ts');
  let shown = 0;
  for (const x of marketExamples) {
    const cards = profileOrbit(x.area, x.zone);
    assert.ok(cards.length <= 8, x.code);
    assert.equal(new Set(cards.map(c => c.entry.id)).size, cards.length, x.code);
    for (const c of cards) assert.ok(c.score > 80, `${x.code}/${c.entry.id}: ${c.score}`);
    if (cards.length >= 3) shown++;
  }
  assert.ok(shown >= marketExamples.length / 2, `orbit shown on ${shown} profiles`);
});

test('profile lifestyle (real data): wellness cards included above 80, no duplicates', () => {
  const { proximity, profileLifestyle } = require('../src/lib/lifestyle/data.ts');
  if (!proximity.generated_at) return;
  const { marketExamples } = require('../src/lib/market-examples.ts');
  const wellIds = new Set(wellnessCards.map(c => c.id));
  let withWellness = 0;
  for (const x of marketExamples) {
    const r = profileLifestyle(x.area, x.zone);
    if (!r) continue;
    assert.equal(new Set(r.cards.map(c => c.id)).size, r.cards.length, x.code);
    for (const c of r.cards) assert.ok(c.score > 80, `${x.code}/${c.id}: ${c.score}`);
    if (r.cards.some(c => wellIds.has(c.id))) withWellness++;
  }
  assert.ok(withWellness > 0, 'no profile shows a wellness card');
});

test('profile page order: score pair and key facts under the H1, orbit, overview, lifestyle, better options, details, similar, FAQ, inquiry', () => {
  const src = fs.readFileSync(path.join(root, 'src/components/ProfilePage.tsx'), 'utf8');
  const at = s => { const i = src.indexOf(s); assert.ok(i > 0, `missing ${s}`); return i; };
  const order = ['<h1>', 'id="profile-score"', 'className="pf-facts"', '<LifestyleOrbit ', 'className="quick-answer"', 'id="lifestyle-proximity"', '<BetterOptions ', 'id="details"', 'id="related"', 'id="faq"', '<InquiryForm '].map(at);
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
  assert.match(src, /variant="profile"/);
  assert.match(src, /cards=\{life\.cards\.slice\(0, 4\)\}/);
});

test('car-free index: recomputed from proximity data, 0–100, every area present, weights sum to 100', () => {
  const cf = require('../src/lib/research/car-free.ts');
  const { areaZones } = require('../src/lib/area-anchors.ts');
  const rows = cf.carFreeAreas();
  assert.equal(cf.weights.needs.share + cf.weights.rail.share, 100);
  assert.equal(rows.length, Object.keys(areaZones).length);
  for (const r of rows) {
    for (const p of r.points) {
      assert.ok(p.index >= 0 && p.index <= 100, `${p.key}: ${p.index}`);
      const rail = p.rail ? Math.max(0, Math.min(1, (cf.weights.rail.zero - p.rail.minutes) / (cf.weights.rail.zero - cf.weights.rail.full))) : 0;
      assert.equal(p.index, Math.round(cf.weights.needs.share * p.needs.length / cf.dailyNeeds.length + cf.weights.rail.share * rail), p.key);
    }
    assert.equal(r.index, Math.round(r.points.reduce((s, p) => s + p.index, 0) / r.points.length), r.area);
  }
  for (let i = 1; i < rows.length; i++) assert.ok(rows[i - 1].index >= rows[i].index, 'ranking is sorted');
});

test('car-free pages: no hard-coded scores, no illustrative data, routed times from reference points', () => {
  const files = ['src/components/CarFreeFindings.tsx', 'src/app/research/miami-car-free-living-index/page.tsx', 'src/lib/research/car-free-guide.ts', 'src/app/research/page.tsx'];
  for (const f of files) {
    const src = fs.readFileSync(path.join(root, f), 'utf8');
    assert.doesNotMatch(src, /illustrative|temsili|representative|mock/i, f);
    assert.doesNotMatch(src, /\b\d{1,3}\s*\/\s*100\b/, `${f}: literal score`);
  }
  const page = fs.readFileSync(path.join(root, 'src/app/research/miami-car-free-living-index/page.tsx'), 'utf8');
  assert.match(page, /reference points/); assert.match(page, /routed/i); assert.match(page, /straight-line distance is never used/);
  assert.doesNotMatch(page, /AggregateRating|ratingValue/);
});
