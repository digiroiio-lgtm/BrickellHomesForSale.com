// Buyer attribution kept in the visitor's own browser and sent only with an inquiry they submit.
// - first_touch (localStorage): the first page and campaign this browser arrived with.
// - last_touch (sessionStorage): the entry page and campaign of the current visit.
// - origin (sessionStorage): where the buyer is buying from, from an Origin Hub page or an ?origin= link.
// Each touch is "landing path|utm_source|utm_medium|utm_campaign|YYYY-MM-DD".
import { origins } from './origins';

export const utmKeys = ['utm_source','utm_medium','utm_campaign','utm_term','utm_content'] as const;
export const isOrigin = (v: string | null | undefined): v is string => !!v && origins.includes(v);
const touch = (p: URLSearchParams) => [window.location.pathname, p.get('utm_source') ?? '', p.get('utm_medium') ?? '', p.get('utm_campaign') ?? '', new Date().toISOString().slice(0, 10)]
  .map(v => v.replace(/[|<>]/g, '').slice(0, 80)).join('|');
const safe = (f: () => void) => { try { f(); } catch { /* storage blocked: attribution is optional */ } };

/** Record this page view. Idempotent; call on every page and before reading attribution. */
export function recordVisit(pageOrigin = '') {
  const p = new URLSearchParams(window.location.search);
  safe(() => { if (!localStorage.getItem('first_touch')) localStorage.setItem('first_touch', touch(p)); });
  safe(() => {
    // A new campaign link starts a new last touch even within the same visit.
    if (!sessionStorage.getItem('last_touch') || p.get('utm_source')) sessionStorage.setItem('last_touch', touch(p));
    for (const k of utmKeys) { const v = p.get(k); if (v) sessionStorage.setItem(k, v.slice(0, 200)); }
    const o = isOrigin(p.get('origin')) ? p.get('origin')! : pageOrigin;
    if (isOrigin(o) && o !== sessionStorage.getItem('origin')) { sessionStorage.setItem('origin', o); sessionStorage.setItem('origin_page', window.location.pathname.slice(0, 200)); }
  });
}
export function readAttribution() {
  const get = (s: () => Storage, k: string) => { try { return s().getItem(k) ?? ''; } catch { return ''; } };
  return {
    origin: get(() => sessionStorage, 'origin'), originPage: get(() => sessionStorage, 'origin_page'),
    first: get(() => localStorage, 'first_touch'), last: get(() => sessionStorage, 'last_touch'),
    utm: Object.fromEntries(utmKeys.map(k => [k, get(() => sessionStorage, k)])) as Record<string, string>
  };
}
