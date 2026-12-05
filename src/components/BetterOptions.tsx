'use client';
import { useEffect, useState } from 'react';
import Link from '@/components/SmartLink';
import type { Better, Delta } from '@/lib/compare-data';
import { SaveButton } from './SaveButton';
import { event } from './Analytics';

// "Is there something better?": up to four profiles that beat this one on one angle (space, price, area, score).
// Loads the profile list lazily, after the page is interactive.
export function BetterOptions({ code }: { code: string }) {
  const [items, setItems] = useState<(Better & { href: string; title: string; price: string; d: Delta[] })[] | null>(null);
  const [query, setQuery] = useState('');
  useEffect(() => {
    let live = true;
    Promise.all([import('@/lib/compare-data'), import('@/lib/profiles'), import('@/lib/market-segments')]).then(([m, p, s]) => {
      const x = m.byCode(code);
      if (!live || !x) return;
      const c = m.queryToCriteria(window.location.search);
      const q = new URLSearchParams(window.location.search); q.delete('codes');
      setQuery(q.toString() ? `?${q}` : '');
      setItems(m.betterOptions(x, c).map(b => ({ ...b, href: p.profilePath(b.x), title: p.profileTitle(b.x).split(' | ')[0], price: s.priceRange(b.x), d: m.deltas(x, b.x) })));
    });
    return () => { live = false; };
  }, [code]);
  if (!items?.length) return null;
  return <section className="wrap section pf-better" id="better" aria-labelledby="better-heading">
    <span className="eyebrow">IS THERE SOMETHING BETTER?</span>
    <h2 id="better-heading" className="lm-h">Options that beat this one on one thing</h2>
    <p className="pf-better-key"><span className="dl-up">▲ better</span><span className="dl-down">▼ worse</span><span>than this profile</span></p>
    <ul className="pf-better-grid">{items.map(b => <li key={b.angle} className="pf-better-card">
      <span className="hm-code">{b.label}</span>
      <strong><Link href={`${b.href}${query}`} onClick={() => event('better_option_click', { angle: b.angle, from: code, to: b.x.code })}>{b.title}</Link></strong>
      <span className="pf-better-price">{b.price}</span>
      <ul className="dl">{b.d.map(d => <li key={d.text} className={`dl-${d.dir}`}><span aria-hidden="true">{d.dir === 'up' ? '▲' : d.dir === 'down' ? '▼' : '·'}</span>{d.dir !== 'info' && <span className="sr-only">{d.dir === 'up' ? 'Better: ' : 'Worse: '}</span>}{d.text}</li>)}</ul>
      <SaveButton code={b.x.code} from="better-options" />
    </li>)}</ul>
  </section>;
}
