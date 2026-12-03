'use client';

import { useEffect } from 'react';
import { event } from '@/components/Analytics';

// Behaviour for the Lifestyle Orbit, added after render (the module works without it):
// - analytics events (view, card click, details open, link clicks), non-personal parameters only;
// - matcher personalisation: needs chosen in the home matcher (?needs=…) move matching cards to the first slots
//   and mark them, without changing any score;
// - pauses the floating animation while the module is off screen.
export function LifestyleOrbitClient({ rootId, params }: { rootId: string; params: Record<string, string> }) {
  useEffect(() => {
    const root = document.getElementById(rootId);
    if (!root) return;
    const slots = Array.from(root.querySelectorAll<HTMLElement>('.lo-slot'));
    const needs = (new URLSearchParams(window.location.search).get('needs') ?? '').split(',').filter(Boolean);
    if (needs.length) {
      const hit = (el: HTMLElement) => (el.dataset.tags ?? '').split(' ').some(t => needs.includes(t));
      [...slots.filter(hit), ...slots.filter(el => !hit(el))].forEach((el, i) => { el.dataset.slot = String(i); if (hit(el)) el.dataset.match = 'true'; });
    }
    const send = (name: string, extra: Record<string, string>) => event(name, { ...params, ...extra });
    let seen = false;
    const io = new IntersectionObserver(([e]) => {
      root.toggleAttribute('data-paused', !e.isIntersecting);
      if (e.isIntersecting && !seen) { seen = true; send('lifestyle_orbit_view', { interaction_type: 'view', lifestyle_category: slots.map(s => s.dataset.orbit).join(',') }); }
    });
    io.observe(root);
    const onClick = (ev: MouseEvent) => {
      const t = ev.target as HTMLElement;
      const card = t.closest<HTMLElement>('.lo-slot');
      if (card) {
        const cat = card.dataset.orbit ?? '';
        send('lifestyle_orbit_card_click', { lifestyle_category: cat, interaction_type: 'click' });
        send('lifestyle_orbit_category_interest', { lifestyle_category: cat, interaction_type: card.dataset.match ? 'matched' : 'browse' });
        return;
      }
      const link = t.closest<HTMLElement>('[data-lo]');
      const pop = t.closest<HTMLElement>('.lo-pop');
      if (link && pop) {
        const kind = link.dataset.lo;
        send(kind === 'inquiry' ? 'lifestyle_orbit_inquiry_click' : kind === 'neighborhood' ? 'lifestyle_orbit_neighborhood_click' : 'lifestyle_orbit_link_click', { lifestyle_category: pop.dataset.orbit ?? '', interaction_type: kind ?? 'link' });
        if (kind === 'details' || kind === 'inquiry') (pop as HTMLElement & { hidePopover?: () => void }).hidePopover?.();
      }
    };
    const onToggle = (ev: Event) => {
      const e = ev as Event & { newState?: string };
      const pop = ev.target as HTMLElement;
      if (e.newState === 'open') send('lifestyle_orbit_details_open', { lifestyle_category: pop.dataset.orbit ?? '', interaction_type: 'open' });
    };
    const pops = Array.from(root.querySelectorAll<HTMLElement>('.lo-pop'));
    root.addEventListener('click', onClick);
    pops.forEach(p => p.addEventListener('toggle', onToggle));
    return () => { io.disconnect(); root.removeEventListener('click', onClick); pops.forEach(p => p.removeEventListener('toggle', onToggle)); };
  }, [rootId, params]);
  return null;
}
