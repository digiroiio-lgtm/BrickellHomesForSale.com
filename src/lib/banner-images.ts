// srcset helpers for the home hero and neighbourhood banners. Widths and formats come from
// src/data/banner-images.json, written by scripts/build-banner-images.cjs (only versions that passed its SSIM
// quality check are listed). The source file itself is always the largest WebP.
import manifest from '@/data/banner-images.json';

type Entry = { width: number; avif: number[]; webp: number[] };
const entries = manifest as Record<string, Entry>;

// Every width in the WebP list is offered in both sets, so the browser never picks a smaller image than before.
// The AVIF set uses the AVIF file where one passed the quality check and the WebP file otherwise (every browser
// that reads AVIF also reads WebP). Returns undefined for AVIF when no width has an AVIF.
export function bannerSrcSet(src: string, format: 'avif' | 'webp'): string | undefined {
  const e = entries[src];
  if (!e) return format === 'webp' ? src : undefined;
  if (format === 'avif' && !e.avif.length) return undefined;
  const base = src.replace(/\.webp$/, '');
  const file = (w: number) => format === 'avif' && e.avif.includes(w) ? `${base}-${w}.avif` : w === e.width ? src : `${base}-${w}.webp`;
  return e.webp.map(w => `${file(w)} ${w}w`).join(', ');
}

// Home page lifestyle cards: a 400px card file (scripts/build-card-images.cjs) plus the smallest mobile banner file
// of 600px or more for 2x screens, read from the manifest so a rebuilt banner set never leaves a broken link.
export function cardSrcSet(slug: string, format: 'avif' | 'webp'): string {
  const src = `/areas/${slug}-mobile.webp`;
  const e = entries[src];
  const w = e ? e.webp.filter(n => n >= 600).sort((a, b) => a - b)[0] ?? e.width : 0;
  if (!e || !w) return `/areas/${slug}-card-400.${format} 400w`;
  const file = format === 'avif' && e.avif.includes(w) ? `/areas/${slug}-mobile-${w}.avif` : w === e.width ? src : `/areas/${slug}-mobile-${w}.webp`;
  return `/areas/${slug}-card-400.${format} 400w, ${file} ${w}w`;
}
