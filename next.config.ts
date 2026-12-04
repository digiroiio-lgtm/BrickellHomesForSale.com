import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  trailingSlash: true,
  poweredByHeader: false,
  // CSS inlined into each page: first visit on slow mobile FCP about 1.09 s -> 0.62 s (lab); later pages are about
  // 29 KB heavier and about 70 ms slower with a warm cache. Watch the GA4 web_vitals data (docs/performance.md).
  experimental: { inlineCss: true },
  async redirects() {
    // Retired concept demo (single sample property, conflicted with the masking standard).
    return [
      { source: '/brickell-lifestyle-match/', destination: '/homes/', permanent: true },
      // Thin guides merged into stronger pages (no search impressions as of December 2026).
      { source: '/best-condos-in-brickell/', destination: '/homes/', permanent: true },
      { source: '/buying-a-condo-in-brickell/', destination: '/buying-a-home-in-brickell/', permanent: true },
      { source: '/brickell-condos-2m-plus/', destination: '/luxury-condos/', permanent: true },
      { source: '/condo-reserves/', destination: '/brickell-condo-special-assessments/', permanent: true },
      { source: '/condo-inspections/', destination: '/brickell-condo-buyer-questions/', permanent: true },
      { source: '/condo-documents/', destination: '/brickell-condo-buyer-questions/', permanent: true },
      { source: '/brickell-commute/', destination: '/homes/tags/close-to-work/', permanent: true },
      { source: '/first-time-condo-buyer/', destination: '/homes/tags/first-time-buyer/', permanent: true },
      { source: '/brickell-condo-investment/', destination: '/investment-properties-brickell/', permanent: true },
      // BHM-160 re-classified as pre-construction (December 2026); its slug includes the type.
      { source: '/homes/bhm-160-4-bed-luxury-condo-brickell-financial-core/', destination: '/homes/bhm-160-4-bed-new-construction-condo-brickell-financial-core/', permanent: true },
      // Early profiles retired after the December 2026 Zillow check: no matching live listings, or an exact
      // duplicate of another profile once its bands were corrected.
      { source: '/homes/bhm-21-6-bed-house-south-brickell/', destination: '/homes/areas/south-brickell/', permanent: true },
      { source: '/homes/bhm-22-7-bed-house-south-brickell/', destination: '/homes/areas/south-brickell/', permanent: true },
      { source: '/homes/bhm-23-5-bed-house-south-brickell/', destination: '/homes/bhm-24-5-bed-house-the-roads/', permanent: true },
      { source: '/homes/bhm-26-3-bed-house-the-roads/', destination: '/homes/bhm-25-3-bed-house-the-roads/', permanent: true },
      { source: '/homes/bhm-68-1-bed-condo-brickell-financial-core/', destination: '/homes/bhm-62-1-bed-condo-brickell-financial-core/', permanent: true },
      { source: '/homes/bhm-73-2-bed-condo-brickell-financial-core/', destination: '/homes/bhm-05-2-bed-condo-brickell-financial-core/', permanent: true },
      { source: '/homes/bhm-82-4-bed-condo-brickell-bay-side/', destination: '/homes/areas/brickell-bay-side/', permanent: true },
      { source: '/homes/bhm-87-6-bed-house-coconut-grove/', destination: '/homes/areas/coconut-grove/', permanent: true },
      { source: '/homes/bhm-108-2-bed-condo-edgewater/', destination: '/homes/bhm-39-2-bed-condo-edgewater/', permanent: true },
      { source: '/homes/bhm-135-2-bed-condo-aventura/', destination: '/homes/bhm-90-2-bed-condo-aventura/', permanent: true },
      { source: '/homes/bhm-153-6-bed-luxury-condo-downtown-miami/', destination: '/homes/areas/downtown-miami/', permanent: true },
      { source: '/homes/bhm-165-2-bed-branded-condo-brickell-financial-core/', destination: '/homes/bhm-79-2-bed-branded-condo-brickell-financial-core/', permanent: true },
      { source: '/homes/bhm-170-2-bed-condo-west-brickell/', destination: '/homes/bhm-168-2-bed-condo-west-brickell/', permanent: true },
      { source: '/homes/bhm-171-2-bed-condo-brickell-key/', destination: '/homes/bhm-14-2-bed-condo-brickell-key/', permanent: true },
      { source: '/homes/bhm-174-1-bed-condo-brickell-river-side/', destination: '/homes/bhm-12-1-bed-condo-brickell-river-side/', permanent: true }
    ];
  },
  async headers() {
    // Photos in public/ have no content hash in their names, so they are cached for a week and then refreshed in
    // the background (not "immutable"); Next's own /_next/static files keep their one-year cache.
    const photos = { key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=2592000' };
    return [
      { source: '/areas/:file*', headers: [photos] },
      { source: '/home/:file*', headers: [photos] },
      { source: '/lifestyle/:file*', headers: [photos] },
      { source: '/:path*', headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'X-Frame-Options', value: 'DENY' }
    ] }];
  }
};
export default nextConfig;
