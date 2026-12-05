'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from '@/components/SmartLink';
import { event } from './Analytics';
import { LineIcon } from './LineIcon';
import { areas, budgetLabel, budgetSteps, floorBands, layout, priceRange, segmentPath, segmentSignals, signalDefs, sqftRange, type Segment, type SignalSlug } from '@/lib/market-segments';
import { CTA } from '@/lib/cta';

type Filters = { min: string; max: string; area: string; beds: string; floor: string; signal: string };
const empty: Filters = { min: 'any', max: 'any', area: 'any', beds: 'any', floor: 'any', signal: 'any' };

// A segment matches when its price band overlaps the buyer's budget range and every chosen need fits.
function matches(s: Segment, f: Filters) {
  if (f.min !== 'any' && s.priceMax <= Number(f.min)) return false;
  if (f.max !== 'any' && s.priceMin >= Number(f.max)) return false;
  if (f.area !== 'any' && s.area !== f.area) return false;
  if (f.beds !== 'any' && (f.beds === '3' ? s.beds < 3 : s.beds !== Number(f.beds))) return false;
  if (f.floor !== 'any' && s.floorBand !== f.floor) return false;
  if (f.signal !== 'any' && !segmentSignals(s).includes(f.signal as SignalSlug)) return false;
  return true;
}

export function HomeMatcher({ segments }: { segments: Segment[] }) {
  const [f, setF] = useState<Filters>(empty);
  // Arriving from the homepage with ?signal=…: preselect it.
  useEffect(() => {
    const signal = new URLSearchParams(window.location.search).get('signal');
    if (signal && signal in signalDefs) setF(prev => ({ ...prev, signal }));
  }, []);
  const results = useMemo(() => segments.filter(s => matches(s, f)), [segments, f]);
  const options = results.reduce((n, s) => n + s.count, 0);
  const set = (key: keyof Filters) => (e: React.ChangeEvent<HTMLSelectElement>) => {
    setF({ ...f, [key]: e.target.value });
    event('segment_match_filter', { filter: key, value: e.target.value });
  };
  return <div className="hm">
    <form className="hm-filters" aria-label="Match your needs" onSubmit={e => e.preventDefault()}>
      <label>Budget from<select value={f.min} onChange={set('min')}><option value="any">No minimum</option>{budgetSteps.map(n => <option key={n} value={n}>{budgetLabel(n)}</option>)}</select></label>
      <label>Budget up to<select value={f.max} onChange={set('max')}>{budgetSteps.slice(1).map(n => <option key={n} value={n}>{budgetLabel(n)}</option>)}<option value="any">No maximum</option></select></label>
      <label>Area<select value={f.area} onChange={set('area')}><option value="any">All of Brickell</option>{Object.entries(areas).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></label>
      <label>Bedrooms<select value={f.beds} onChange={set('beds')}><option value="any">Any</option><option value="0">Studio</option><option value="1">1</option><option value="2">2</option><option value="3">3+</option></select></label>
      <label>Floor<select value={f.floor} onChange={set('floor')}><option value="any">Any floor</option>{Object.entries(floorBands).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></label>
      <label>Signals<select value={f.signal} onChange={set('signal')}><option value="any">Any</option>{Object.entries(signalDefs).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></label>
    </form>
    <p className="hm-count" id="segments" aria-live="polite">{results.length} market segments · {options} available options match your needs.</p>
    {results.length ? <ul className="hm-grid">{results.map(s => <li key={s.code}>
      <Link href={segmentPath(s)} className="hm-card">
        <span className="hm-code">{s.code}</span>
        <strong>{areas[s.area].label}</strong>
        <span className="hm-facts">{layout(s)} · {floorBands[s.floorBand].label} · {sqftRange(s)}</span>
        <b className="hm-price">{priceRange(s)}</b>
        <span className="hm-count-badge">{s.count} options in this segment</span>
        {segmentSignals(s).length > 0 && <span className="badge-row">{segmentSignals(s).map(k => <span key={k} className="signal-badge" title={signalDefs[k].explain}><LineIcon name={signalDefs[k].icon} size={16} />{signalDefs[k].label}</span>)}</span>}
        <span className="hm-cta">{CTA.agent}</span>
      </Link>
    </li>)}</ul> : <div className="hm-empty"><strong>No market segment fits this exact brief yet.</strong><p>Send your needs anyway. Matching continues as new options become available.</p><a className="button" href="#inquiry">{CTA.agent}</a></div>}
  </div>;
}
