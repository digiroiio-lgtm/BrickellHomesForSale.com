'use client';
import { useId, useState } from 'react';
import { event } from './Analytics';
import type { ToolBeds, ToolCell, ToolCompare } from '@/lib/origin/buying-power';

// Origin Buying Power tool. The buyer picks where they buy from, a budget, bedrooms and (optionally) a purpose;
// the result comes from a build-time table of typical Miami profiles. "Send me options" reloads the page with the
// choices in the URL, and the inquiry form reads them as its defaults. The buyer still reviews every field.
type Props = {
  table: Record<string, ToolCell>; compare: Record<string, ToolCompare>;
  budgets: number[]; beds: readonly { key: ToolBeds; label: string }[];
  markets: { key: string; name: string }[]; origin?: string;
  heading: string; text: string; label: string;
};
const OBJECTIVES: [string, string][] = [['relocation', 'Relocating to Miami'], ['second-home', 'Second home'], ['investment', 'Investment'], ['primary-residence', 'Primary residence']];
const money = (n: number) => n >= 1e6 ? `$${+(n / 1e6).toFixed(2)}M` : `$${Math.round(n / 1000)}K`;
const num = (n: number) => n.toLocaleString('en-US');

export function OriginBuyingPower({ table, compare, budgets, beds: bedOptions, markets, origin: initialOrigin = '', heading, text, label }: Props) {
  const id = useId();
  const [origin, setOrigin] = useState(initialOrigin);
  const [budget, setBudget] = useState(1_000_000);
  const [beds, setBeds] = useState<ToolBeds>('2');
  const [objective, setObjective] = useState('');
  const c = table[`${budget}|${beds}`];
  const cmp = budget === 1_000_000 ? compare[origin] : undefined, cmpSqft = cmp?.rows[beds];
  const bedsLabel = beds === 'studio' ? 'studio' : beds === '3' ? '3+ bed home' : `${beds}-bed home`;
  const q = new URLSearchParams({ min: String(Math.round(budget * 0.8)), max: String(budget), beds });
  if (origin) q.set('origin', origin);
  if (objective) q.set('objective', objective);
  const href = `?${q.toString()}#inquiry`;
  return <section className="buying-power" id="buying-power" aria-labelledby={`${id}-h`}>
    <span className="eyebrow">BRICKELL BUYER INTELLIGENCE</span>
    <h2 id={`${id}-h`}>{heading}</h2>
    <p>{text}</p>
    <div className="bp-grid">
      <label>Where are you buying from?<select value={origin} onChange={e => setOrigin(e.target.value)}><option value="">Somewhere else</option>{markets.map(m => <option key={m.key} value={m.key}>{m.name}</option>)}</select></label>
      <label>Your budget<select value={budget} onChange={e => setBudget(Number(e.target.value))}>{budgets.map(b => <option key={b} value={b}>{money(b)}</option>)}</select></label>
      <fieldset><legend>Bedrooms</legend><div className="bp-chips">{bedOptions.map(b => <label key={b.key}><input type="radio" name={`${id}-beds`} value={b.key} checked={beds === b.key} onChange={() => setBeds(b.key)} /><span>{b.label}</span></label>)}</div></fieldset>
      <fieldset><legend>Your purpose (optional)</legend><div className="bp-chips">{OBJECTIVES.map(([v, l]) => <label key={v}><input type="radio" name={`${id}-obj`} value={v} checked={objective === v} onChange={() => setObjective(v)} /><span>{l}</span></label>)}</div></fieldset>
    </div>
    <div className="bp-result" aria-live="polite">
      {c && c.n ? <>
        <p className="bp-big"><b>{c.n}</b> typical Miami {c.n === 1 ? 'profile' : 'profiles'} for a {bedsLabel} at about {money(budget)}</p>
        <p>Across {c.areas} {c.areas === 1 ? 'area' : 'areas'}{c.brickell ? `, ${c.brickell} in Brickell` : ''}. Interior: typically {num(c.sqftLo)}–{num(c.sqftHi)} sq ft. Most profiles: {c.topAreas.join(', ')}.</p>
        {cmp && cmpSqft ? <p className="micro">For comparison: in {cmp.label}, the median {beds === '3' ? '3+ bed' : `${beds}-bed`} listing at {cmp.band} had about {num(cmpSqft)} sq ft (Zillow active listings, {new Date(`${cmp.asOf}T00:00:00Z`).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })}). Different measures: listings there, banded profiles here.</p> : null}
        <ul className="bp-examples">{c.examples.map(x => <li key={x.href}><a href={x.href}>{x.label} ↗︎</a></li>)}</ul>
      </> : <p>No typical profile matches a {bedsLabel} at about {money(budget)}. Try another budget or bedroom count.</p>}
      <p className="micro">Typical banded profiles, not homes for sale. Prices and availability change; we confirm current options when you ask.</p>
    </div>
    <a className="button" href={href} onClick={() => event('origin_tool_submit', { origin: origin || 'none', budget, beds, objective: objective || 'none' })}>{label} <span aria-hidden="true">↗︎</span></a>
  </section>;
}
