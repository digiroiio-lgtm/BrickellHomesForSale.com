/* eslint-disable @typescript-eslint/no-require-imports */
// Small versions of the area photos used by the home page lifestyle cards (IdentityCards). The cards are about 180px
// wide on phones and 390px on desktop, so a 400px file is enough; the existing 600px file stays as the 2x option.
// Source: the 900px mobile banner (public/areas/<slug>-mobile.webp), never modified. Writes <slug>-card-400.avif/.webp
// and keeps the AVIF only when it is smaller than the WebP.
// Run: node scripts/build-card-images.cjs   (idempotent)
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');

const dir = path.resolve(__dirname, '..', 'public', 'areas');
const slugs = ['brickell-financial-core', 'wynwood-buena-vista', 'miami-beach', 'coconut-grove', 'coral-gables', 'sunny-isles-beach'];

(async () => {
  for (const slug of slugs) {
    const src = path.join(dir, `${slug}-mobile.webp`);
    const img = () => sharp(src).resize({ width: 400 });
    const webp = await img().webp({ quality: 78 }).toBuffer();
    const avif = await img().avif({ quality: 50 }).toBuffer();
    fs.writeFileSync(path.join(dir, `${slug}-card-400.webp`), webp);
    const avifPath = path.join(dir, `${slug}-card-400.avif`);
    if (avif.length < webp.length) fs.writeFileSync(avifPath, avif); else if (fs.existsSync(avifPath)) fs.unlinkSync(avifPath);
    console.log(slug, `webp ${Math.round(webp.length / 1024)}KB`, `avif ${avif.length < webp.length ? Math.round(avif.length / 1024) + 'KB' : 'skipped'}`);
  }
})();
