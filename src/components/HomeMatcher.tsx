'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { event } from './Analytics';
import { bedsLabel, budgetLabel, budgetSteps, floorBands, homeTypes, listingPath, priceRange, purposes, type MaskedListing } from '@/lib/masked-listings';

type Filters = { min: string; max: string; type: string; beds: string; floor: string; purpose: string };
const empty: Filters = { min: 'any', max: 'any', type: 'any', beds: 'any', floor: 'any', purpose: 'any' };

// A listing matches when its price range overlaps the buyer's budget range and every chosen need fits.
function matches(l: MaskedListing, f: Filters) {
  if (f.min !== 'any' && l.priceMax < Number(f.min)) return false;
  if (f.max !== 'any' && l.priceMin > Number(f.max)) return false;
  if (f.type !== 'any' && l.type !== f.type) return false;
  if (f.beds !== 'any' && (f.beds === '3' ? l.beds < 3 : l.beds !== Number(f.beds))) return false;
  if (f.floor !== 'any' && l.floorBand !== f.floor) return false;
  if (f.purpose !== 'any' && !l.bestFor.includes(f.purpose as MaskedListing['bestFor'][number])) return false;
  return true;
}

export function HomeMatcher({ listings }: { listings: MaskedListing[] }) {
  const [f, setF] = useState<Filters>(empty);
  const results = useMemo(() => listings.filter(l => matches(l, f)), [listings, f]);
  const set = (key: keyof Filters) => (e: React.ChangeEvent<HTMLSelectElement>) => {
    const next = { ...f, [key]: e.target.value };
    setF(next);
    event('home_match_filter', { filter: key, value: e.target.value });
  };
  return <div className="hm">
    <form className="hm-filters" aria-label="Match homes to your needs" onSubmit={e => e.preventDefault()}>
      <label>Budget from<select value={f.min} onChange={set('min')}><option value="any">No minimum</option>{budgetSteps.slice(0, -1).map(n => <option key={n} value={n}>{budgetLabel(n)}</option>)}</select></label>
      <label>Budget up to<select value={f.max} onChange={set('max')}>{budgetSteps.slice(1).map(n => <option key={n} value={n}>{budgetLabel(n)}</option>)}<option value="any">No maximum</option></select></label>
      <label>Home type<select value={f.type} onChange={set('type')}><option value="any">Any type</option>{Object.entries(homeTypes).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      <label>Bedrooms<select value={f.beds} onChange={set('beds')}><option value="any">Any</option><option value="0">Studio</option><option value="1">1</option><option value="2">2</option><option value="3">3+</option></select></label>
      <label>Floor<select value={f.floor} onChange={set('floor')}><option value="any">Any floor</option>{Object.entries(floorBands).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      <label>Purpose<select value={f.purpose} onChange={set('purpose')}><option value="any">Any purpose</option>{Object.entries(purposes).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
    </form>
    <p className="hm-count" aria-live="polite">{results.length} of {listings.length} masked homes match your needs.</p>
    {results.length ? <ul className="hm-grid">{results.map(l => <li key={l.code}>
      <Link href={listingPath(l)} className="hm-card">
        <span className="hm-code">{l.code} · {homeTypes[l.type]}</span>
        <strong>{l.headline}</strong>
        <b className="hm-price">{priceRange(l)}</b>
        <span className="hm-facts">{bedsLabel(l.beds)} · {l.baths} Bath{l.baths > 1 ? 's' : ''} · {l.sqftMin.toLocaleString('en-US')}–{l.sqftMax.toLocaleString('en-US')} sqft · {floorBands[l.floorBand]}</span>
        <span className="hm-cta">See profile &amp; request this home ↗</span>
      </Link>
    </li>)}</ul> : <div className="hm-empty"><strong>No masked home fits this exact brief yet.</strong><p>Send your brief anyway: the broker partner also matches homes that are not published here.</p><a className="button" href="#inquiry">Send my brief ↗</a></div>}
  </div>;
}
