import { bannerSrcSet } from '@/lib/banner-images';

type Props = {
  className: string; alt: string; sizes: string;
  wide: { src: string; width: number; height: number };
  mobile: { src: string; width: number; height: number; media: string };
};

// Art-directed banner photo: mobile crop below the breakpoint, wide crop above, each in AVIF (where smaller) and
// WebP at several widths. Same crops, alt text and dimensions as before; the browser picks the smallest file that
// fills the screen. The first image on the page, so it keeps fetchPriority="high" and is never lazy-loaded.
export function BannerPicture({ className, alt, sizes, wide, mobile }: Props) {
  const src = (s: string, f: 'avif' | 'webp') => bannerSrcSet(s, f);
  return <picture className={className}>
    {src(mobile.src, 'avif') && <source media={mobile.media} type="image/avif" srcSet={src(mobile.src, 'avif')} sizes="100vw" width={mobile.width} height={mobile.height} />}
    <source media={mobile.media} type="image/webp" srcSet={src(mobile.src, 'webp')} sizes="100vw" width={mobile.width} height={mobile.height} />
    {src(wide.src, 'avif') && <source type="image/avif" srcSet={src(wide.src, 'avif')} sizes={sizes} />}
    <img src={wide.src} srcSet={src(wide.src, 'webp')} sizes={sizes} width={wide.width} height={wide.height} alt={alt} fetchPriority="high" decoding="async" />
  </picture>;
}
