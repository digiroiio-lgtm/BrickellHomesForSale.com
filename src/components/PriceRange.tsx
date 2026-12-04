'use client';

import { useEffect, useMemo, useState } from 'react';
import type { MarketExample } from '@/lib/market-examples';

// Homepage-only price control: a histogram of the typical profiles, a dual-thumb slider and
// synced min/max inputs, with a list-price / monthly-payment switch (monthly ≈ 0.86% of price).
// The range is always kept in price, so matching, URLs and the form work as before.

export const PRICE_STEPS = [
  100_000, 150_000, 200_000, 250_000, 300_000, 350_000, 400_000, 450_000, 500_000, 550_000, 600_000, 650_000, 700_000, 750_000, 800_000, 850_000, 900_000, 950_000,
  1_000_000, 1_100_000, 1_250_000, 1_500_000, 1_750_000, 2_000_000, 2_250_000, 2_500_000, 2_750_000, 3_000_000, 3_500_000, 4_000_000, 4_500_000, 5_000_000,
  6_000_000, 7_000_000, 8_000_000, 9_000_000, 10_000_000, 12_500_000, 15_000_000, 20_000_000
];
const LAST = PRICE_STEPS.length - 1;
const MONTHLY_RATE = 0.0086;
type Mode = 'price' | 'monthly';

// Brand gradient on the budget control: teal below $1M, then teal → violet (~$2M) → magenta (~$5M) → turquoise ($20M).
// Precomputed once per step (about 40 short strings); no images, no work on render.
const TEAL = [0x17, 0x6e, 0x6b], VIOLET = [0x7b, 0x2f, 0xf7], MAGENTA = [0xc1, 0x3f, 0xd8], TURQ = [0x16, 0xc6, 0xc9];
const at = (p: number) => PRICE_STEPS.indexOf(p);
const STOPS: [number, number[]][] = [[at(1_000_000), TEAL], [at(2_000_000), VIOLET], [at(5_000_000), MAGENTA], [LAST, TURQ]];
const mix = (a: number[], b: number[], t: number) => `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * t)).join(',')})`;
const TONES = PRICE_STEPS.map((_, i) => {
  if (i <= STOPS[0][0]) return mix(TEAL, TEAL, 0);
  const s = STOPS.findIndex(([j]) => i <= j);
  const [j0, c0] = STOPS[s - 1], [j1, c1] = STOPS[s];
  return mix(c0, c1, (i - j0) / (j1 - j0));
});
const pctOf = (i: number) => +((i / LAST) * 100).toFixed(2);
const FILL = `linear-gradient(90deg,${TONES[0]} 0 ${pctOf(STOPS[0][0])}%,${STOPS.slice(1).map(([j, c]) => `${mix(c, c, 0)} ${pctOf(j)}%`).join(',')})`;

const toMonthly = (price: number) => Math.round((price * MONTHLY_RATE) / 50) * 50;
const fmt = (price: number, mode: Mode) => mode === 'price' ? `$${price.toLocaleString('en-US')}` : `$${toMonthly(price).toLocaleString('en-US')}/mo`;
const tick = (price: number, mode: Mode) => {
  const v = mode === 'price' ? price : toMonthly(price);
  return v >= 1_000_000 ? `$${+(v / 1_000_000).toFixed(1)}M` : v >= 1000 ? `$${+(v / 1000).toFixed(1)}K` : `$${v}`;
};
const nearest = (price: number) => PRICE_STEPS.reduce((best, s, i) => Math.abs(s - price) < Math.abs(PRICE_STEPS[best] - price) ? i : best, 0);
const parse = (text: string, mode: Mode) => {
  const t = text.trim().toLowerCase().replace(/[$,\s]|\/mo/g, '');
  if (!t) return undefined;
  const m = t.match(/^([\d.]+)(k|m)?$/);
  if (!m) return NaN;
  const n = parseFloat(m[1]) * (m[2] === 'm' ? 1e6 : m[2] === 'k' ? 1e3 : 1);
  return mode === 'price' ? n : n / MONTHLY_RATE;
};

export type PriceRangeValue = { min?: number; max?: number };

export function PriceRange({ profiles, value, onChange, onCommit }: { profiles: MarketExample[]; value: PriceRangeValue; onChange: (v: PriceRangeValue) => void; onCommit?: (v: PriceRangeValue & { mode: Mode }) => void }) {
  const [mode, setMode] = useState<Mode>('price');
  const lo = value.min ? nearest(value.min) : 0;
  const hi = value.max ? nearest(value.max) : LAST;
  // Histogram: one bar per slider step, each profile counted at its band midpoint.
  const bars = useMemo(() => {
    const counts = PRICE_STEPS.slice(0, LAST).map(() => 0);
    for (const x of profiles) {
      const mid = (x.priceMin + x.priceMax) / 2;
      let k = PRICE_STEPS.findIndex((s, i) => i < LAST && mid >= s && mid < PRICE_STEPS[i + 1]);
      if (k < 0) k = mid < PRICE_STEPS[0] ? 0 : LAST - 1;
      counts[k]++;
    }
    return counts;
  }, [profiles]);
  const peak = Math.max(...bars, 1);
  const set = (i: number, j: number) => onChange({ min: i <= 0 ? undefined : PRICE_STEPS[i], max: j >= LAST ? undefined : PRICE_STEPS[j] });

  const [minText, setMinText] = useState('');
  const [maxText, setMaxText] = useState('');
  const sync = (i: number, j: number) => { setMinText(i > 0 ? fmt(PRICE_STEPS[i], mode) : ''); setMaxText(j < LAST ? fmt(PRICE_STEPS[j], mode) : ''); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => sync(lo, hi), [lo, hi, mode]);
  const applyText = (which: 'min' | 'max') => {
    const v = parse(which === 'min' ? minText : maxText, mode);
    if (Number.isNaN(v)) { sync(lo, hi); return; }
    let i = lo, j = hi;
    if (which === 'min') i = v === undefined ? 0 : Math.min(nearest(v), hi - 1);
    else j = v === undefined ? LAST : Math.max(nearest(v), lo + 1);
    set(i, j);
    sync(i, j); // re-format even when the snapped range did not change
    onCommit?.({ min: i <= 0 ? undefined : PRICE_STEPS[i], max: j >= LAST ? undefined : PRICE_STEPS[j], mode });
  };
  const commit = () => onCommit?.({ ...value, mode });
  const pct = (i: number) => (i / LAST) * 100;

  return <div className="prr">
    <div className="prr-tabs" role="tablist" aria-label="Budget type">
      {(['price', 'monthly'] as Mode[]).map(m => <button key={m} type="button" role="tab" aria-selected={mode === m} className="prr-tab" onClick={() => setMode(m)}>{m === 'price' ? 'List price' : 'Monthly payment'}</button>)}
    </div>
    <div className="prr-hist" aria-hidden="true">
      {bars.map((c, k) => <span key={k} className={k >= lo && k < hi ? 'in' : ''} style={{ height: `${c ? 8 + (c / peak) * 92 : 3}%`, ...(k >= lo && k < hi && k >= STOPS[0][0] ? { background: TONES[k] } : {}) }} />)}
    </div>
    <div className="prr-slider">
      <div className="prr-track" />
      <div className="prr-fill" style={{ background: FILL, clipPath: `inset(0 ${100 - pct(hi)}% 0 ${pct(lo)}%)` }} />
      <input type="range" style={{ '--c': TONES[lo] } as React.CSSProperties} min={0} max={LAST} step={1} value={lo} aria-label={mode === 'price' ? 'Minimum price' : 'Minimum monthly payment'} aria-valuetext={lo > 0 ? fmt(PRICE_STEPS[lo], mode) : 'No minimum'}
        onChange={e => set(Math.min(+e.target.value, hi - 1), hi)} onPointerUp={commit} onKeyUp={commit} />
      <input type="range" style={{ '--c': TONES[hi] } as React.CSSProperties} min={0} max={LAST} step={1} value={hi} aria-label={mode === 'price' ? 'Maximum price' : 'Maximum monthly payment'} aria-valuetext={hi < LAST ? fmt(PRICE_STEPS[hi], mode) : 'No maximum'}
        onChange={e => set(lo, Math.max(+e.target.value, lo + 1))} onPointerUp={commit} onKeyUp={commit} />
    </div>
    <div className="prr-ends"><span>{tick(PRICE_STEPS[0], mode)}</span><span>{tick(PRICE_STEPS[LAST], mode)}+</span></div>
    <div className="prr-inputs">
      <label><span>Minimum</span><input inputMode="decimal" value={minText} placeholder="No min" onChange={e => setMinText(e.target.value)} onBlur={() => applyText('min')} onKeyDown={e => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }} /></label>
      <span className="prr-dash" aria-hidden="true">–</span>
      <label><span>Maximum</span><input inputMode="decimal" value={maxText} placeholder="No max" onChange={e => setMaxText(e.target.value)} onBlur={() => applyText('max')} onKeyDown={e => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }} /></label>
    </div>
  </div>;
}
