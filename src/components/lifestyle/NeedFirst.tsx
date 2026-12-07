'use client';
import { useEffect } from 'react';
import { orbitEntries } from '@/lib/lifestyle/orbit';

// Matcher needs (?needs=…) → the measured lifestyle cards that answer them, from the orbit configuration.
const extra: Record<string, string[]> = { 'walkable-financial-core': ['walkability'], 'everyday-essentials': ['walkability'] };
const cardsFor = (need: string) => [...orbitEntries.filter(e => e.tags.includes(need)).map(e => e.card), ...(extra[need] ?? [])];

// When the visitor arrives from the matcher, the cards for the needs they picked move to the front of the profile's
// lifestyle grid and are marked "Your need"; the grid keeps four cards visible. Every card is already in the server
// HTML, so this only changes CSS order and visibility attributes, never the markup.
export function NeedFirst({ target, visible = 4 }: { target: string; visible?: number }) {
  useEffect(() => {
    const needs = (new URLSearchParams(window.location.search).get('needs') ?? '').split(',').filter(Boolean);
    const grid = document.querySelector<HTMLElement>(`#${target} .ls-grid`);
    if (!needs.length || !grid) return;
    const ids = new Set(needs.flatMap(cardsFor));
    const cards = [...grid.querySelectorAll<HTMLElement>('.ls-card[data-card]')];
    const hits = cards.filter(c => ids.has(c.dataset.card ?? ''));
    if (!hits.length) return;
    hits.forEach(c => { c.style.order = '-1'; c.dataset.need = ''; c.removeAttribute('data-extra'); });
    let room = Math.max(visible, hits.length) - hits.length;
    for (const c of cards) {
      if (hits.includes(c)) continue;
      if (room > 0) { c.removeAttribute('data-extra'); room--; } else c.setAttribute('data-extra', '');
    }
    const count = document.querySelector(`#${target} .ls-more summary span`);
    if (count) count.textContent = `(${cards.filter(c => c.hasAttribute('data-extra')).length})`;
  }, [target, visible]);
  return null;
}
