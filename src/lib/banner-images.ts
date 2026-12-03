// srcset helpers for the home hero and neighbourhood banners. Widths and formats come from
// src/data/banner-images.json, written by scripts/build-banner-images.cjs (only versions that passed its SSIM
// quality check are listed). The source file itself is always the largest WebP.
import manifest from '@/data/banner-images.json';

type Entry = { width: number; avif: number[]; webp: number[] };
const entries = manifest as Record<string, Entry>;

export function bannerSrcSet(src: string, format: 'avif' | 'webp'): string | undefined {
  const e = entries[src];
  if (!e) return format === 'webp' ? src : undefined;
  const base = src.replace(/\.webp$/, '');
  const widths = e[format];
  if (!widths.length) return undefined;
  return widths.map(w => `${format === 'webp' && w === e.width ? src : `${base}-${w}.${format}`} ${w}w`).join(', ');
}
