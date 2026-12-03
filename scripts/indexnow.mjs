// Submit new or changed pages to IndexNow (Bing, Yandex, Seznam, Naver…) after a production deploy.
// Reads the live sitemap, compares each <lastmod> with the last successful submission
// (.indexnow/state.json) and posts only the URLs that are new or changed.
// Runs from .github/workflows/indexnow.yml on a successful Vercel production deployment — never during the build.
//
// Usage: node scripts/indexnow.mjs [--dry-run] [--all]
//   --dry-run  list what would be sent, post nothing, keep state unchanged
//   --all      ignore the saved state and send every sitemap URL

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

const HOST = 'brickellhomesforsale.com';
const ORIGIN = `https://${HOST}`;
const KEY = '599932a9be2928e0f43d920934bbe515';
const KEY_LOCATION = `${ORIGIN}/${KEY}.txt`;
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const STATE_FILE = process.env.INDEXNOW_STATE || '.indexnow/state.json';
const MAX_PER_REQUEST = 10_000;

const args = new Set(process.argv.slice(2));
const dryRun = args.has('--dry-run');
const forceAll = args.has('--all');
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function fetchText(url, tries = 5) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, { headers: { 'cache-control': 'no-cache' } });
      if (res.ok) return await res.text();
      throw new Error(`HTTP ${res.status}`);
    } catch (err) {
      if (i >= tries) throw new Error(`${url}: ${err.message}`);
      await sleep(5_000 * i);
    }
  }
}

function parseSitemap(xml) {
  const pages = new Map();
  for (const [, block] of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = block.match(/<loc>\s*([^<\s]+)\s*<\/loc>/)?.[1];
    if (!loc || new URL(loc).host !== HOST) continue;
    pages.set(loc, block.match(/<lastmod>\s*([^<\s]+)\s*<\/lastmod>/)?.[1] ?? '');
  }
  return pages;
}

async function loadState() {
  try { return JSON.parse(await readFile(STATE_FILE, 'utf8')); } catch { return null; }
}

const pages = parseSitemap(await fetchText(`${ORIGIN}/sitemap.xml?indexnow=${Date.now()}`));
if (pages.size === 0) throw new Error('Sitemap has no URLs; refusing to continue.');

const previous = forceAll ? null : await loadState();
const urlList = [...pages].filter(([url, lastmod]) => !previous || previous[url] !== lastmod).map(([url]) => url);
console.log(`Sitemap: ${pages.size} URLs · state: ${previous ? `${Object.keys(previous).length} URLs from last run` : 'none (full submission)'} · to send: ${urlList.length}`);

if (urlList.length === 0) { console.log('IndexNow: nothing to submit.'); process.exit(0); }
if (dryRun) { urlList.forEach(u => console.log(`  ${u}`)); console.log('Dry run: nothing sent, state unchanged.'); process.exit(0); }

// IndexNow verifies the key file on the live host, so make sure it is served before sending.
const served = (await fetchText(KEY_LOCATION)).trim();
if (served !== KEY) throw new Error(`Key file at ${KEY_LOCATION} does not match the key.`);

for (let i = 0; i < urlList.length; i += MAX_PER_REQUEST) {
  const chunk = urlList.slice(i, i + MAX_PER_REQUEST);
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: KEY_LOCATION, urlList: chunk })
  });
  const body = (await res.text()).slice(0, 300);
  console.log(`IndexNow: ${chunk.length} URLs → HTTP ${res.status}${body ? ` ${body}` : ''}`);
  if (res.status !== 200 && res.status !== 202) throw new Error(`IndexNow rejected the submission (HTTP ${res.status}).`);
}

await mkdir(dirname(STATE_FILE), { recursive: true });
await writeFile(STATE_FILE, JSON.stringify(Object.fromEntries(pages), null, 1));
console.log(`State saved: ${pages.size} URLs.`);
