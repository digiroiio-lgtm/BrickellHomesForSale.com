/* eslint-disable @typescript-eslint/no-require-imports */
// Responsive versions of the home hero and neighbourhood banners (public/home, public/areas).
// For each source file (the current 2400px desktop or 900px mobile WebP, kept unchanged as the largest fallback) it
// writes smaller widths in AVIF and WebP and keeps a version only if it passes the quality check: SSIM ≥ MIN_SSIM
// against the source resized to the same width, so the only change is encoding, not visible detail. The lowest
// passing quality is used; an AVIF is dropped if it is not smaller than the WebP at that width. Never upscales.
// Writes src/data/banner-images.json, which the components read to build srcset.
// The home hero sits under a 55–95% dark overlay (see .hh::before), so it uses a looser bar (HERO), a 720px mobile
// width (412px phones at 1.75x) and slower, smaller AVIF encoding; it is the page's LCP image.
// Run: node scripts/build-banner-images.cjs [--only=/home/]   (idempotent; sources are never modified)
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');

const root = path.resolve(__dirname, '..');
const MIN_SSIM = 0.98;
const WIDE = [1200, 1600, 2400];
const MOBILE = [600, 900];
const AVIF_Q = [45, 55, 65, 75];
const WEBP_Q = [75, 82, 88, 92];
const HERO = { minSsim: 0.95, mobile: [480, 720, 900], avifQ: [40, 45, 50, 55, 65], effort: 6 };
const isHero = rel => rel.startsWith('/home/hero-');
const only = (process.argv.find(a => a.startsWith('--only=')) || '').slice(7);

// Mean SSIM on luminance over 8×8 blocks (standard constants for 8-bit data).
async function gray(buf, w) {
  const { data, info } = await sharp(buf).resize({ width: w }).greyscale().raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
}
function ssim(a, b) {
  const C1 = (0.01 * 255) ** 2, C2 = (0.03 * 255) ** 2;
  let sum = 0, n = 0;
  for (let y = 0; y + 8 <= a.h; y += 8) for (let x = 0; x + 8 <= a.w; x += 8) {
    let ma = 0, mb = 0;
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const k = (y + j) * a.w + x + i; ma += a.data[k]; mb += b.data[k]; }
    ma /= 64; mb /= 64;
    let va = 0, vb = 0, cov = 0;
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const k = (y + j) * a.w + x + i; const da = a.data[k] - ma, db = b.data[k] - mb; va += da * da; vb += db * db; cov += da * db; }
    va /= 63; vb /= 63; cov /= 63;
    sum += ((2 * ma * mb + C1) * (2 * cov + C2)) / ((ma * ma + mb * mb + C1) * (va + vb + C2)); n++;
  }
  return sum / n;
}

async function best(src, w, fmt, hero = false) {
  const ref = await sharp(src).resize({ width: w }).png().toBuffer();
  const refG = await gray(ref, w);
  const qs = fmt === 'avif' ? (hero ? HERO.avifQ : AVIF_Q) : WEBP_Q;
  for (const q of qs) {
    const out = await sharp(src).resize({ width: w })[fmt]({ quality: q, effort: hero ? HERO.effort : 4 }).toBuffer();
    const s = ssim(refG, await gray(out, w));
    if (s >= (hero ? HERO.minSsim : MIN_SSIM)) return { buf: out, q, s };
  }
  return null;
}

(async () => {
  const sources = [
    ...fs.readdirSync(path.join(root, 'public/areas')).filter(f => /-(wide|mobile)\.webp$/.test(f)).map(f => `/areas/${f}`),
    '/home/hero-wide.webp', '/home/hero-mobile.webp'
  ];
  const existing = JSON.parse(fs.readFileSync(path.join(root, 'src/data/banner-images.json'), 'utf8'));
  const manifest = only ? Object.fromEntries(Object.entries(existing).filter(([k]) => !k.startsWith(only))) : {};
  let before = 0, after = 0;
  const one = async rel => {
    const file = path.join(root, 'public', rel);
    const src = fs.readFileSync(file);
    const { width } = await sharp(src).metadata();
    const widths = (/-wide\.webp$/.test(rel) ? WIDE : isHero(rel) ? HERO.mobile : MOBILE).filter(w => w <= width);
    const entry = { width, avif: [], webp: [] };
    const base = rel.replace(/\.webp$/, '');
    const log = [];
    for (const w of widths) {
      const webp = w === width ? { buf: src, q: 'source', s: 1 } : await best(src, w, 'webp', isHero(rel));
      if (webp) {
        if (w !== width) fs.writeFileSync(path.join(root, 'public', `${base}-${w}.webp`), webp.buf);
        entry.webp.push(w);
      }
      // A full-size 2400px AVIF never beat the source WebP at this quality bar in testing, so it is not tried.
      const avif = /-wide\.webp$/.test(rel) && w === width ? null : await best(src, w, 'avif', isHero(rel));
      const webpSize = webp ? webp.buf.length : src.length;
      if (avif && avif.buf.length < webpSize) {
        fs.writeFileSync(path.join(root, 'public', `${base}-${w}.avif`), avif.buf);
        entry.avif.push(w);
      } else {
        fs.rmSync(path.join(root, 'public', `${base}-${w}.avif`), { force: true });
      }
      log.push(`${w}: webp ${webp ? Math.round(webp.buf.length / 1024) + 'KB q' + webp.q : '—'}, avif ${avif && avif.buf.length < webpSize ? Math.round(avif.buf.length / 1024) + 'KB q' + avif.q + ' ssim ' + avif.s.toFixed(3) : 'not used'}`);
      if (w === widths[widths.length - 1]) { before += src.length; after += Math.min(src.length, avif && avif.buf.length < webpSize ? avif.buf.length : webpSize); }
    }
    manifest[rel] = entry;
    console.log(`${rel} (${Math.round(src.length / 1024)}KB) → ${log.join(' · ')}`);
  };
  // Two files at a time (each encode is already multi-threaded).
  const queue = sources.filter(r => !only || r.startsWith(only));
  await Promise.all([0, 1].map(async () => { while (queue.length) await one(queue.shift()); }));
  const sorted = Object.fromEntries(Object.keys(manifest).sort().map(k => [k, manifest[k]]));
  fs.writeFileSync(path.join(root, 'src/data/banner-images.json'), JSON.stringify(sorted, null, 2) + '\n');
  console.log(`Largest-size total: ${Math.round(before / 1024)}KB → ${Math.round(after / 1024)}KB. Wrote src/data/banner-images.json.`);
})();
