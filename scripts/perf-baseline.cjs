/* eslint-disable @typescript-eslint/no-require-imports */
// Repeatable lab speed check: Lighthouse on one page per page type, mobile and desktop, N runs each, median.
// Usage: node scripts/perf-baseline.cjs [baseUrl] [--runs=3] [--out=perf-report.json]
//   LIGHTHOUSE_BIN=path/to/lighthouse (default: npx lighthouse), CHROME_PATH=path/to/chrome.
// Byte counts and audits are reliable anywhere; timings depend on the machine's CPU, so compare runs from the same
// machine only and use the real-user Web Vitals in GA4 for actual speed. See docs/performance.md.
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');

const base = (process.argv.find(a => /^https?:\/\//.test(a)) ?? 'http://localhost:3100').replace(/\/$/, '');
const runs = Number((process.argv.find(a => a.startsWith('--runs=')) ?? '--runs=3').split('=')[1]);
const out = (process.argv.find(a => a.startsWith('--out=')) ?? '--out=perf-report.json').split('=')[1];
const pages = {
  home: '/',
  homes: '/homes/',
  area: '/homes/areas/miami-beach/',
  profile: '/homes/bhm-174-1-bed-condo-brickell-river-side/',
  tag: '/homes/tags/first-time-buyer/'
};
const bin = process.env.LIGHTHOUSE_BIN;
const audits = ['render-blocking-resources', 'unused-javascript', 'unused-css-rules', 'modern-image-formats', 'uses-responsive-images', 'legacy-javascript', 'offscreen-images'];
const median = xs => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };

function lighthouse(url, desktop) {
  const args = [url, '--quiet', '--output=json', '--output-path=stdout', '--only-categories=performance', '--chrome-flags=--headless --no-sandbox', ...(desktop ? ['--preset=desktop'] : [])];
  const raw = bin ? execFileSync(bin, args, { maxBuffer: 64 << 20 }) : execFileSync('npx', ['--yes', 'lighthouse', ...args], { maxBuffer: 64 << 20 });
  return JSON.parse(raw.toString());
}

const report = { base, runs, date: new Date().toISOString(), pages: {} };
for (const [type, path] of Object.entries(pages)) {
  for (const device of ['mobile', 'desktop']) {
    const rs = [];
    for (let i = 0; i < runs; i++) {
      try { rs.push(lighthouse(base + path, device === 'desktop')); } catch (e) { console.error(`${type}/${device} run ${i + 1} failed: ${e.message.split('\n')[0]}`); }
    }
    if (!rs.length) continue;
    const a = r => r.audits;
    const num = k => median(rs.map(r => a(r)[k].numericValue ?? 0));
    const last = rs[rs.length - 1];
    const items = a(last)['network-requests'].details.items;
    const row = {
      score: median(rs.map(r => Math.round(r.categories.performance.score * 100))),
      fcpMs: Math.round(num('first-contentful-paint')), lcpMs: Math.round(num('largest-contentful-paint')),
      tbtMs: Math.round(num('total-blocking-time')), cls: Number(num('cumulative-layout-shift').toFixed(3)),
      totalKB: Math.round(num('total-byte-weight') / 1024), requests: items.length,
      imageKB: Math.round(items.filter(x => x.resourceType === 'Image').reduce((s, x) => s + x.transferSize, 0) / 1024),
      scriptKB: Math.round(items.filter(x => x.resourceType === 'Script').reduce((s, x) => s + x.transferSize, 0) / 1024),
      domSize: a(last)['dom-size'].numericValue,
      savingsKB: Object.fromEntries(audits.map(k => [k, Math.round((a(last)[k]?.details?.overallSavingsBytes ?? 0) / 1024)]).filter(([, v]) => v > 0))
    };
    (report.pages[type] ??= {})[device] = row;
    console.log(`${type.padEnd(8)} ${device.padEnd(7)} score ${row.score} · LCP ${row.lcpMs}ms · ${row.totalKB}KB (img ${row.imageKB}, js ${row.scriptKB}) · ${row.requests} req · DOM ${row.domSize}`);
  }
}
fs.writeFileSync(out, JSON.stringify(report, null, 2) + '\n');
console.log(`Wrote ${out}`);
