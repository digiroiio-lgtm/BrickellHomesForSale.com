// Editorial photo banners for selected neighbourhood pages (rendered only where an entry exists).
// Photos are free-licence (Unsplash / Pexels licences: free commercial use, no attribution required);
// we credit the photographer anyway. Crops live in public/areas/ (2400×900 desktop, 900×1000 mobile).
import type { AreaKey } from './market-segments';

export type AreaBanner = {
  label: string;
  title: string;
  description: string;
  images: { wide: string; mobile: string; alt: string };
  credit: { author: string; source: string; licence: string; url: string };
};

export const areaBanners: Partial<Record<AreaKey, AreaBanner>> = {
  wynwood: {
    label: 'Arts & design districts',
    title: 'Wynwood & Buena Vista',
    description: 'Murals, galleries and Miami’s creative pulse',
    images: { wide: '/areas/wynwood-buena-vista-wide.webp', mobile: '/areas/wynwood-buena-vista-mobile.webp', alt: 'A colourfully painted bakery on a sunny Wynwood street corner, with bicycles and people outside' },
    credit: { author: 'Daniel', source: 'Unsplash', licence: 'Unsplash License', url: 'https://unsplash.com/photos/i4Iypy_YU3k' }
  },
  edgewater: {
    label: 'Bayfront living',
    title: 'Edgewater',
    description: 'Bay-side towers, skyline views and the arts districts next door',
    images: { wide: '/areas/edgewater-wide.webp', mobile: '/areas/edgewater-mobile.webp', alt: 'Residential towers along Biscayne Bay under a blue sky, seen across the water' },
    credit: { author: 'Following NYC', source: 'Pexels', licence: 'Pexels License', url: 'https://www.pexels.com/photo/sea-shore-in-city-8611579/' }
  }
};
