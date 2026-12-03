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
      { source: '/homes/bhm-160-4-bed-luxury-condo-brickell-financial-core/', destination: '/homes/bhm-160-4-bed-new-construction-condo-brickell-financial-core/', permanent: true }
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
