'use client';
import { useReportWebVitals } from 'next/web-vitals';
import { event } from './Analytics';

// Real-user Core Web Vitals to GA4 (same gtag queue as every other event; no personal data). One event per metric
// per page view: metric name, value (ms; CLS ×1000), Google's rating, and the page type, so speed can be compared
// before and after each performance change. See docs/performance.md.
const pageType = (p: string) =>
  p === '/' ? 'home'
  : /^\/homes\/areas\//.test(p) ? 'area'
  : /^\/homes\/tags\//.test(p) ? 'tag'
  : /^\/homes\/bhm-/.test(p) ? 'profile'
  : p === '/homes/' ? 'homes'
  : 'other';

export function WebVitals() {
  useReportWebVitals(m => {
    if (!['LCP', 'INP', 'CLS', 'FCP', 'TTFB'].includes(m.name)) return;
    event('web_vitals', {
      metric_name: m.name,
      metric_value: Math.round(m.name === 'CLS' ? m.value * 1000 : m.value),
      metric_rating: m.rating,
      metric_id: m.id,
      page_type: pageType(location.pathname),
      non_interaction: 'true'
    });
  });
  return null;
}
