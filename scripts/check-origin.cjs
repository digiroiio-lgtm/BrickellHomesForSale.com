/* eslint-disable @typescript-eslint/no-require-imports */
// Origin Hub integrity: every research record is complete and unique, every signal cites a record, every
// percentage on a published page traces to a signal or a cited legal fact, and published pages are not thin.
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
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true } }).outputText, filename);
require.extensions['.tsx'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true, jsx: ts.JsxEmit.ReactJSX } }).outputText, filename);
const { markets, sources, signals, publishedMarkets, marketPath, ORIGIN_HUB_PATH } = require('../src/lib/origin/data.ts');
const { originPages, legalFacts } = require('../src/lib/origin/pages.ts');
const { originArticles, articlePath } = require('../src/lib/origin/articles.ts');
const { buyerSources } = require('../src/lib/site.ts');
const { fullTitle } = require('../src/lib/seo.tsx');

const problems = [];
const bad = msg => problems.push(msg);
const DATE = /^\d{4}(-\d\d(-\d\d)?)?$/;
const KINDS = ['transaction', 'survey', 'search-interest', 'site-traffic', 'migration'];

// Markets
const keys = new Set();
for (const m of markets) {
  if (keys.has(m.key)) bad(`market ${m.key}: duplicate key`); keys.add(m.key);
  if (!/^[a-z0-9-]+$/.test(m.key)) bad(`market ${m.key}: key must be lowercase-hyphen`);
  if (![1, 2, 3].includes(m.tier)) bad(`market ${m.key}: tier must be 1, 2 or 3`);
  if (!['researching', 'published'].includes(m.status)) bad(`market ${m.key}: bad status`);
  if (m.parent && !markets.some(x => x.key === m.parent)) bad(`market ${m.key}: unknown parent ${m.parent}`);
  if (Math.abs(m.lat) > 90 || Math.abs(m.lon) > 180) bad(`market ${m.key}: bad coordinates`);
}
const pages = originPages();
for (const m of publishedMarkets()) if (!pages[m.key]) bad(`market ${m.key}: published without a page`);
for (const k of Object.keys(pages)) if (markets.find(m => m.key === k)?.status !== 'published') bad(`page ${k}: market is not published`);

// Sources: complete, unique, id = first 12 hex of sha256(url)
const urls = new Set();
for (const s of sources) {
  for (const f of ['id', 'url', 'publisher', 'title', 'publishedOn', 'researchedOn', 'coverage', 'dataPeriod', 'kind', 'quote', 'verifiedBy']) if (!s[f]) bad(`source ${s.id ?? s.url}: missing ${f}`);
  if (s.id !== crypto.createHash('sha256').update(s.url).digest('hex').slice(0, 12)) bad(`source ${s.url}: id must be sha256(url)[0:12]`);
  if (urls.has(s.url)) bad(`source ${s.url}: duplicate`); urls.add(s.url);
  if (!/^https:\/\//.test(s.url)) bad(`source ${s.id}: url must be https`);
  if (!DATE.test(s.publishedOn) || !DATE.test(s.researchedOn)) bad(`source ${s.id}: dates must be YYYY, YYYY-MM or YYYY-MM-DD`);
  if (!KINDS.includes(s.kind)) bad(`source ${s.id}: unknown kind ${s.kind}`);
  if (s.quote.split(/\s+/).length > 30) bad(`source ${s.id}: quote over 30 words (summarise, do not copy)`);
}
// Signals
for (const g of signals) {
  const src = sources.find(s => s.id === g.sourceId);
  if (!src) bad(`signal ${g.market}/${g.metric}: unknown source ${g.sourceId}`);
  else if (src.kind !== g.kind) bad(`signal ${g.market}/${g.metric}: kind ${g.kind} differs from its source (${src.kind})`);
  if (!['miami'].includes(g.market) && !keys.has(g.market)) bad(`signal ${g.market}: unknown market`);
  if (typeof g.value !== 'number' || !g.label || !g.period || !DATE.test(g.recordedOn)) bad(`signal ${g.market}/${g.metric}: incomplete`);
}

// Every percentage on a published page traces to a signal value or a cited legal fact.
const allowed = new Set([...signals.filter(g => g.unit === '%').map(g => `${g.value}%`), ...legalFacts.map(f => f.text)]);
for (const f of legalFacts) if (!buyerSources[f.sourceKey]) bad(`legal fact ${f.text}: unknown source key ${f.sourceKey}`);
const percents = (label, value) => { for (const p of JSON.stringify(value).match(/\d+(\.\d+)?%/g) ?? []) if (!allowed.has(p)) bad(`${label}: "${p}" is not backed by a signal or legal fact`); };

// Metadata and thin-content rules
const seen = new Map();
const meta = (label, title, description) => {
  const t = fullTitle(title);
  if (t.length > 60) bad(`${label}: title ${t.length} chars (max 60)`);
  if (description.length < 70 || description.length > 160) bad(`${label}: description ${description.length} chars (70–160)`);
  for (const v of [t, description]) { if (seen.has(v)) bad(`${label}: duplicate of ${seen.get(v)}`); seen.set(v, label); }
};
meta(ORIGIN_HUB_PATH, 'The Origin Hub: Where Miami Home Buyers Come From', 'Where Miami home buyers come from, from sourced market data: New York, Canada, Colombia and other origin markets, with a buyer guide for each.');
for (const [k, d] of Object.entries(pages)) {
  const label = marketPath(k);
  meta(label, d.guide.title, d.guide.description);
  percents(label, d);
  if (d.detail.sections.length < 3) bad(`${label}: thin (fewer than 3 sections)`);
  if (d.faqs.length < 3) bad(`${label}: thin (fewer than 3 FAQs)`);
  if (!(d.guide.sourceKeys ?? []).length) bad(`${label}: no primary sources`);
}
for (const a of originArticles()) {
  const label = articlePath(a);
  if (!['draft', 'review', 'published'].includes(a.status)) bad(`${label}: bad status`);
  if (!keys.has(a.market)) bad(`${label}: unknown market ${a.market}`);
  for (const id of a.sourceIds) if (!sources.some(s => s.id === id)) bad(`${label}: unknown source ${id}`);
  percents(label, a);
  if (a.status !== 'published') continue;
  meta(label, a.title, a.description);
  if (!DATE.test(a.publishedOn)) bad(`${label}: publishedOn missing`);
  if (a.sections.length < 3 || a.faqs.length < 3 || a.sourceIds.length < 2) bad(`${label}: thin (needs 3+ sections, 3+ FAQs, 2+ sources)`);
}
if (problems.length) { console.error(problems.join('\n')); process.exitCode = 1; }
else console.log(`Origin Hub OK: ${markets.length} markets (${publishedMarkets().length} published), ${sources.length} sources, ${signals.length} signals, ${originArticles().length} articles.`);
