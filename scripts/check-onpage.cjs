/* eslint-disable @typescript-eslint/no-require-imports */
// On-page SEO / AEO / GEO audit of server-rendered pages. Usage: node scripts/check-onpage.cjs http://localhost:3311
// Complements check-indexing.cjs (status, canonical, robots, H1/title uniqueness) with social cards, hreflang,
// heading order, thin and near-duplicate content, in-body internal links, FAQ coverage, image alt text and
// local image files referenced from src/srcset that are missing from public/.
const fs = require('node:fs');
const path = require('node:path');
const publicDir = path.resolve(__dirname, '..', 'public');
const canonicalOrigin = 'https://brickellhomesforsale.com';
const base = new URL(process.argv[2] || 'http://localhost:3000');

// Pages exempt from the content-depth rules: trust and legal pages are short by design.
const SHORT_OK = new Set(['/about/', '/methodology/', '/editorial-standards/', '/disclosures/', '/privacy/']);
const NO_FAQ_OK = new Set([...SHORT_OK, '/brickell-condo-buyer-questions/']); // that page is itself a question list
const MIN_WORDS = 300;
const MIN_INLINKS = 2;
// Market segments (/homes/bhk-…/) are anonymized aggregates (docs/market-segments.md): they carry no FAQ copy and are
// linked from /homes/ only, and they expire after 45 days, so the FAQ and inlink rules do not apply to them.
const isSegment = route => /^\/homes\/bhk-[a-z0-9-]+\/$/.test(route);
const NEAR_DUP = 0.85; // exact Jaccard similarity of 5-word shingles in <main> (minhash only pre-filters)

const decode = v => v.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'");
const strip = s => s.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
const problems = [];
const missingChecked = new Set();
const fail = m => problems.push(m);

async function get(route) {
  const r = await fetch(new URL(route, base), { signal: AbortSignal.timeout(30000) });
  if (r.status !== 200) throw new Error(`${route}: ${r.status}`);
  return r.text();
}

const K = 64;
const hash = (s, seed) => { let h = 2166136261 ^ seed; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
function shingles(text) {
  const w = text.toLowerCase().split(' '); const set = new Set();
  for (let i = 0; i + 5 <= w.length; i++) set.add(w.slice(i, i + 5).join(' '));
  return set;
}
function signature(set) {
  const sig = new Array(K).fill(4294967295);
  for (const sh of set) for (let k = 0; k < K; k++) { const v = hash(sh, k); if (v < sig[k]) sig[k] = v; }
  return sig;
}
function jaccard(a, b) { let n = 0; for (const x of a) if (b.has(x)) n++; return n / (a.size + b.size - n); }

async function main() {
  const xml = await get('/sitemap.xml');
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => decode(m[1]));
  if (!urls.length) throw new Error('Empty sitemap');
  const blocks = xml.split('<url>').slice(1);
  for (const b of blocks) {
    const loc = decode((b.match(/<loc>([^<]+)<\/loc>/) || [])[1] || '');
    if (!/hreflang="x-default"/.test(b) || !/hreflang="en"/.test(b)) fail(`sitemap: ${loc} lacks hreflang alternates`);
  }
  const pages = {}; const inlinks = {};
  for (const url of urls) {
    const route = url.replace(canonicalOrigin, '');
    const html = await get(route);
    const meta = n => { const m = html.match(new RegExp(`<meta[^>]+(?:property|name)="${n}"[^>]+content="([^"]*)"`)); return m ? decode(m[1]) : null; };
    for (const n of ['og:title', 'og:description', 'og:url', 'og:image', 'og:type', 'og:locale', 'twitter:card', 'twitter:title', 'twitter:description', 'twitter:image']) if (!meta(n)) fail(`${route}: missing ${n}`);
    if (meta('og:url') && meta('og:url') !== url) fail(`${route}: og:url ${meta('og:url')} differs from ${url}`);
    for (const lang of ['en', 'x-default']) {
      const m = html.match(new RegExp(`<link[^>]+rel="alternate"[^>]+hrefLang="${lang}"[^>]+href="([^"]+)"`, 'i'));
      if (!m) fail(`${route}: missing hreflang ${lang}`); else if (decode(m[1]) !== url) fail(`${route}: hreflang ${lang} -> ${m[1]}`);
    }
    if (!/<html[^>]+lang="en"/.test(html)) fail(`${route}: <html lang> missing`);
    const levels = [...html.matchAll(/<h([1-6])[\s>]/g)].map(m => +m[1]);
    for (let i = 1; i < levels.length; i++) if (levels[i] > levels[i - 1] + 1) { fail(`${route}: heading skips h${levels[i - 1]} -> h${levels[i]}`); break; }
    const main = (html.match(/<main[\s\S]*?<\/main>/) || [html])[0];
    const text = strip(main);
    const words = text.split(' ').length;
    if (!SHORT_OK.has(route) && words < MIN_WORDS) fail(`${route}: thin content (${words} words in <main>)`);
    if (!NO_FAQ_OK.has(route) && route !== '/homes/' && !isSegment(route) && !/FAQPage/.test(html)) fail(`${route}: no FAQPage`);
    if (route !== '/' && !/BreadcrumbList/.test(html)) fail(`${route}: no BreadcrumbList`);
    for (const m of main.matchAll(/<img\b[^>]*>/g)) if (!/\balt="/.test(m[0])) { fail(`${route}: <img> without an alt attribute`); break; }
    // Every local image in src or srcset (the whole page, not only <main>) must exist in public/.
    for (const m of html.matchAll(/\b(?:src|srcSet|srcset)="([^"]+)"/g)) for (const part of m[1].split(',')) {
      const url = part.trim().split(/\s+/)[0];
      if (/^\/(?!_next\/)[^?#]+\.(?:avif|webp|png|jpe?g|svg|gif)$/i.test(url) && !missingChecked.has(url)) {
        missingChecked.add(url);
        if (!fs.existsSync(path.join(publicDir, decodeURIComponent(url)))) fail(`${route}: image ${url} is missing from public/`);
      }
    }
    for (const m of main.matchAll(/href="(\/[^"#?]*)"/g)) { const t = m[1].endsWith('/') ? m[1] : `${m[1]}/`; if (t !== route) (inlinks[t] ??= new Set()).add(route); }
    const set = shingles(text); pages[route] = { set, sig: signature(set) };
  }
  for (const url of urls) { const r = url.replace(canonicalOrigin, ''); const n = inlinks[r]?.size ?? 0; if (r !== '/' && !isSegment(r) && n < MIN_INLINKS) fail(`${r}: only ${n} in-body internal link(s) point here`); }
  const routes = Object.keys(pages); const maxSim = { sim: 0, pair: '' };
  for (let i = 0; i < routes.length; i++) for (let j = i + 1; j < routes.length; j++) {
    const a = pages[routes[i]], b = pages[routes[j]];
    let same = 0; for (let k = 0; k < K; k++) if (a.sig[k] === b.sig[k]) same++;
    if (same / K < NEAR_DUP - 0.15) continue; // minhash estimate is far below the bar: skip the exact check
    const sim = jaccard(a.set, b.set);
    if (sim > maxSim.sim) Object.assign(maxSim, { sim, pair: `${routes[i]} ~ ${routes[j]}` });
    if (sim >= NEAR_DUP) fail(`near-duplicate (${sim.toFixed(2)}): ${routes[i]} ~ ${routes[j]}`);
  }
  if (problems.length) { console.error(problems.slice(0, 80).join('\n')); console.error(`On-page audit failed: ${problems.length} problem(s) across ${urls.length} pages.`); process.exit(1); }
  console.log(`On-page audit passed: ${urls.length} pages have OG + Twitter cards, hreflang (en, x-default), ordered headings, ${MIN_WORDS}+ words, ${MIN_INLINKS}+ in-body inlinks, FAQ and breadcrumb markup, alt attributes and no near-duplicates (closest pair ${maxSim.sim.toFixed(2)}: ${maxSim.pair}).`);
}
main().catch(e => { console.error(e.message); process.exit(1); });
