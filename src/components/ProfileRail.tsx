'use client';

import Link from '@/components/SmartLink';
import { useCallback, useEffect, useRef, useState } from 'react';

export type RailItem = { href: string; code: string; meta: string; headline: string; price: string; priceMin: number; facts: string; score: number; label: string };
export const TOP_SCORE = 80;

// Horizontal, score-sorted profile cards. All cards and links render in the HTML; the arrows only scroll.
export function ProfileRail({ items, ariaLabel, showSort = true }: { items: RailItem[]; ariaLabel: string; showSort?: boolean }) {
  const sorted = [...items].sort((a, b) => b.score - a.score || a.priceMin - b.priceMin);
  const track = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false, fits: false });
  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4, fits: el.scrollWidth <= el.clientWidth + 4 });
  }, []);
  useEffect(() => {
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [update]);
  const go = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector('li');
    const step = card ? card.getBoundingClientRect().width + 16 : el.clientWidth * 0.8;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: dir * step, behavior: reduce ? 'auto' : 'smooth' });
  };
  return <div className="pr-rail" role="region" aria-label={ariaLabel}>
    {showSort && <p className="pr-sort"><span>Sorted by: Profile Score ↓</span></p>}
    <div className="pr-frame">
      {!edge.fits && <button type="button" className="pr-arrow pr-prev" onClick={() => go(-1)} disabled={edge.start} aria-label="Previous profiles">‹</button>}
      <ul className="pr-track" ref={track} onScroll={update}>
        {sorted.map(x => <li key={x.code}><Link className={`hm-card pr-card${x.score >= TOP_SCORE ? ' is-top' : ''}`} href={x.href}>
          <span className="pr-head"><span className="hm-code">{x.meta}</span>{x.score >= TOP_SCORE && <span className="pr-top">80+ high score</span>}</span>
          <strong>{x.headline}</strong>
          <b className="hm-price">{x.price}</b>
          <span className="hm-facts">{x.facts}</span>
          <span className="pf-badge">Profile Score {x.score}/100 · {x.label}</span>
          <span className="hm-cta">See full profile ↗︎</span>
        </Link></li>)}
      </ul>
      {!edge.fits && <button type="button" className="pr-arrow pr-next" onClick={() => go(1)} disabled={edge.end} aria-label="Next profiles">›</button>}
    </div>
  </div>;
}
