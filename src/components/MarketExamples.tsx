'use client';

import { useMemo, useState } from 'react';
import { event } from './Analytics';
import { InquiryForm } from './InquiryForm';
import { areas, bedsLabel, budgetLabel, budgetSteps, floorBands, homeTypes, priceRange, purposes } from '@/lib/masked-listings';
import { marketExamples, snapshotDate } from '@/lib/market-examples';
import { isBrickell, tagDefs, tagGroups, tagsFor, type TagKey } from '@/lib/example-tags';

type Filters = { min: string; max: string; beds: string; purpose: string; tag: string; where: string };
const empty: Filters = { min: 'any', max: 'any', beds: 'any', purpose: 'any', tag: 'any', where: 'any' };
const tagged = marketExamples.map(x => ({ ...x, tagList: tagsFor(x) }));
type Tagged = (typeof tagged)[number];
const formType: Record<string, string> = { studio: 'studio', condo: 'condo', 'luxury-condo': 'luxury residence', penthouse: 'penthouse', 'branded-residence': 'branded residence', 'new-construction': 'new construction', townhouse: 'townhouse', 'single-family': 'single-family home' };

function fits(x: Tagged, f: Filters) {
  if (f.tag !== 'any' && !x.tagList.includes(f.tag as TagKey)) return false;
  if (f.where === 'brickell' && !isBrickell(x.area)) return false;
  if (f.where === 'nearby' && isBrickell(x.area)) return false;
  if (f.where !== 'any' && f.where !== 'brickell' && f.where !== 'nearby' && x.area !== f.where) return false;
  if (f.min !== 'any' && x.priceMax < Number(f.min)) return false;
  if (f.max !== 'any' && x.priceMin > Number(f.max)) return false;
  if (f.beds !== 'any' && (f.beds === '3' ? x.beds < 3 : x.beds !== Number(f.beds))) return false;
  if (f.purpose !== 'any' && !x.bestFor.includes(f.purpose as Tagged['bestFor'][number])) return false;
  return true;
}
const bracket = (x: Tagged): [string, string] => {
  const below = [...budgetSteps].reverse().find(n => n <= x.priceMin);
  const above = budgetSteps.find(n => n >= x.priceMax);
  return [below ? String(below) : 'any', above ? String(above) : 'any'];
};
const snapshotLabel = new Date(`${snapshotDate}T00:00:00Z`).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });

// Buyer-intent capture: the buyer picks the example closest to their need and the brief form is prefilled from it.
export function MarketExamples() {
  const [f, setF] = useState<Filters>(empty);
  const [picked, setPicked] = useState<Tagged | null>(null);
  const results = useMemo(() => tagged.filter(x => fits(x, f)), [f]);
  const nearbyAreas = useMemo(() => [...new Set(tagged.filter(x => !isBrickell(x.area)).map(x => x.area))], []);
  const set = (key: keyof Filters) => (e: React.ChangeEvent<HTMLSelectElement>) => { setF({ ...f, [key]: e.target.value }); event('market_example_filter', { filter: key, value: e.target.value }); };
  const pick = (x: Tagged) => {
    setPicked(x);
    event('market_example_select', { code: x.code, price_range: priceRange(x), area: x.area, tags: x.tagList.join(',') });
    requestAnimationFrame(() => document.getElementById('inquiry')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };
  const [min, max] = picked ? bracket(picked) : [undefined, undefined];

  return <>
    <section className="wrap section hm-section" aria-labelledby="mx-title">
      <span className="eyebrow">WHAT YOUR BUDGET BUYS · MARKET SNAPSHOT {snapshotLabel.toUpperCase()}</span>
      <h2 id="mx-title" className="lm-h">Pick the home closest to what you need</h2>
      <p className="lm-lead">{marketExamples.length} masked examples from Brickell and nearby Miami neighborhoods, from studios and pre-construction to penthouses and family houses, weighted toward what Miami buyers bought most in Q3 2026. Each is banded: no address, building, unit or photos. Choose the one that fits and we prefill your brief, then match you with real homes in that range.</p>
      <form className="hm-filters mx-filters" aria-label="Filter examples by budget and need" onSubmit={e => e.preventDefault()}>
        <label>Budget from<select value={f.min} onChange={set('min')}><option value="any">No minimum</option>{budgetSteps.slice(0, -1).map(n => <option key={n} value={n}>{budgetLabel(n)}</option>)}</select></label>
        <label>Budget up to<select value={f.max} onChange={set('max')}>{budgetSteps.slice(1).map(n => <option key={n} value={n}>{budgetLabel(n)}</option>)}<option value="any">No maximum</option></select></label>
        <label>Bedrooms<select value={f.beds} onChange={set('beds')}><option value="any">Any</option><option value="0">Studio</option><option value="1">1</option><option value="2">2</option><option value="3">3+</option></select></label>
        <label>Purpose<select value={f.purpose} onChange={set('purpose')}><option value="any">Any purpose</option>{Object.entries(purposes).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label>Where<select value={f.where} onChange={set('where')}><option value="any">Brickell + nearby Miami</option><option value="brickell">Brickell only</option><option value="nearby">Nearby Miami only</option>{nearbyAreas.map(a => <option key={a} value={a}>{areas[a]}</option>)}</select></label>
        <label>Lifestyle &amp; goal<select value={f.tag} onChange={set('tag')}><option value="any">Any</option>{Object.entries(tagGroups).map(([g, gl]) => <optgroup key={g} label={gl}>{(Object.entries(tagDefs) as [TagKey, (typeof tagDefs)[TagKey]][]).filter(([k, d]) => d.group === g && tagged.some(x => x.tagList.includes(k))).map(([k, d]) => <option key={k} value={k}>{d.label}</option>)}</optgroup>)}</select></label>
      </form>
      <p className="hm-count" aria-live="polite">{results.length} of {marketExamples.length} examples fit your budget and needs.{f.tag !== 'any' && <> <b>{tagDefs[f.tag as TagKey].label}:</b> {tagDefs[f.tag as TagKey].blurb}</>}</p>
      {results.length ? <ul className="hm-grid">{results.map(x => <li key={x.code}>
        <button type="button" className={`hm-card mx-card${picked?.code === x.code ? ' is-picked' : ''}`} onClick={() => pick(x)} aria-pressed={picked?.code === x.code}>
          <span className="hm-code">{x.code} · {homeTypes[x.type]} · {areas[x.area]}</span>
          <strong>{x.headline}</strong>
          <b className="hm-price">{priceRange(x)}</b>
          <span className="hm-facts">{bedsLabel(x.beds)} · {x.baths} Bath{x.baths > 1 ? 's' : ''} · {x.sqftMin.toLocaleString('en-US')}–{x.sqftMax.toLocaleString('en-US')} sqft · {floorBands[x.floorBand]}</span>
          <span className="hm-facts">{x.fitsWho}</span>
          <span className="mx-tags">{x.tagList.slice(0, 5).map(t => <i key={t} className={tagDefs[t].group === 'timing' ? 'is-timing' : undefined} title={tagDefs[t].blurb}>{tagDefs[t].label}</i>)}</span>
          <span className="hm-cta">{picked?.code === x.code ? 'Selected: complete your brief below ↓' : 'Find me homes like this ↗'}</span>
        </button>
      </li>)}</ul> : <div className="hm-empty"><strong>No example fits this exact brief.</strong><p>Send your brief anyway: matching covers homes that never appear on this site.</p><a className="button" href="#inquiry">Send my brief ↗</a></div>}
      <p className="micro">Market examples only, banded from homes seen on the public Miami market in {snapshotLabel}. Tags describe the neighborhood, home type and buyer fit, not verified building facts; market-timing tags reflect public signals at the snapshot date and switch off after 45 days. They are not listings, not offers and are not sold through this site; price, size and availability of any specific home are confirmed only after your brief is matched by a licensed Florida real estate professional.</p>
    </section>
    <InquiryForm
      key={picked?.code ?? 'brief'}
      intent={picked ? `market-example-${picked.code.toLowerCase()}` : 'matched-homes'}
      listingCode={picked?.code ?? ''}
      budgetMin={min}
      budgetMax={max}
      propertyType={picked ? formType[picked.type] ?? '' : ''}
      beds={picked ? (picked.beds === 0 ? 'studio' : picked.beds >= 4 ? '4-plus' : String(picked.beds)) : ''}
      floor={picked ? (picked.floorBand === 'various' ? 'any' : picked.floorBand) : ''}
      objective={picked?.bestFor[0] ?? ''}
      building={picked ? areas[picked.area] : ''}
      message={picked ? `I want a home like example ${picked.code} (${priceRange(picked)}, ${bedsLabel(picked.beds)}, ${floorBands[picked.floorBand]}, ${areas[picked.area]}). Priorities: ${picked.tagList.map(t => tagDefs[t].label).join(', ')}.` : ''}
      heading={picked ? `Homes like ${picked.code}: confirm your brief.` : 'Not seeing the exact home? Send your brief.'}
      description={picked ? 'We prefilled your brief from the example you picked. Adjust anything, add timing and payment, and we match you with real homes in this range.' : 'Tell us the home type, floor, area, purpose and budget range. We match your brief with homes on and off the public market.'}
      submitLabel={picked ? 'Find me homes like this' : 'Send my brief'}
    />
  </>;
}
