'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from '@/components/SmartLink';
import { profilePath, profileScore } from '@/lib/profiles';
import { needTags, tagBySlug, tagPath, tagsFor } from '@/lib/tags';
import { criteriaToFormBudget, criteriaToQuery, matcherNeeds, matchNote, matchProfile, queryToCriteria, scoreLegend } from '@/lib/match';
import { TagChip } from './TagChip';
import { event } from './Analytics';
import { InquiryForm } from './InquiryForm';
import { SaveButton } from './SaveButton';
import { BrowseMenus } from './BrowseMenus';
import { groupAreas } from '@/lib/area-regions';
import { NeedPicker } from './NeedPicker';
import { NearMissList } from './NearMissList';
import { nearMisses } from '@/lib/near-miss';
import { areas, isBrickellArea, budgetLabel, budgetSteps, floorBands, layout, notice, priceRange, sqftRange } from '@/lib/market-segments';
import { marketExamples, profileTypes, purposes, snapshotDate, type MarketExample } from '@/lib/market-examples';
import { CTA } from '@/lib/cta';

type Filters = { min: string; max: string; beds: string; purpose: string; area: string };
const empty: Filters = { min: 'any', max: 'any', beds: 'any', purpose: 'any', area: 'any' };

function fits(x: MarketExample, f: Filters) {
  if (f.min !== 'any' && x.priceMax <= Number(f.min)) return false;
  if (f.max !== 'any' && x.priceMin >= Number(f.max)) return false;
  if (f.beds !== 'any' && (f.beds === '3' ? x.beds < 3 : x.beds !== Number(f.beds))) return false;
  if (f.purpose !== 'any' && !x.bestFor.includes(f.purpose as MarketExample['bestFor'][number])) return false;
  if (f.area === 'brickell' && !isBrickellArea(x.area)) return false;
  if (f.area === 'nearby' && isBrickellArea(x.area)) return false;
  if (!['any', 'brickell', 'nearby'].includes(f.area) && x.area !== f.area) return false;
  return true;
}
const bracket = (x: MarketExample): [string, string] => {
  const below = [...budgetSteps].reverse().find(n => n <= x.priceMin);
  const above = budgetSteps.find(n => n >= x.priceMax);
  return [below ? String(below) : 'any', above ? String(above) : 'any'];
};
const snapshotLabel = new Date(`${snapshotDate}T00:00:00Z`).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });

// Buyer-intent capture: the buyer picks the profile closest to their need and the form is prefilled from it.
// Profiles shown per step; every profile is also linked from its neighbourhood and need pages.
const PAGE = 24;

export function MarketExamples({ segmentsLive }: { segmentsLive: boolean }) {
  const [f, setF] = useState<Filters>(empty);
  const [picked, setPicked] = useState<MarketExample | null>(null);
  const [needs, setNeeds] = useState<string[]>([]);
  const [work, setWork] = useState<string | undefined>();
  const [formKey, setFormKey] = useState('brief');
  const [shown, setShown] = useState(PAGE);
  // Arriving from the homepage matcher: apply needs and budget from the URL, then honour #matches / #inquiry.
  useEffect(() => {
    const c = queryToCriteria(window.location.search);
    if (!c.needs.length && !c.min && !c.max) return;
    const [min, max] = criteriaToFormBudget(c, budgetSteps);
    setNeeds(c.needs);
    setWork(c.work);
    setF(prev => ({ ...prev, min, max, area: c.where === 'brickell' ? 'brickell' : prev.area }));
    setFormKey(`url-${c.needs.join(',')}-${min}-${max}`);
    const hash = window.location.hash.slice(1);
    if (hash) setTimeout(() => document.getElementById(hash)?.scrollIntoView({ block: 'start' }), 60);
  }, []);
  const ranking = needs.length > 0 || f.min !== 'any' || f.max !== 'any';
  const q = criteriaToQuery({ needs, work, min: f.min === 'any' ? undefined : Number(f.min), max: f.max === 'any' ? undefined : Number(f.max), where: f.area === 'brickell' ? 'brickell' : 'any' });
  const results = useMemo(() => {
    const list = marketExamples.filter(x => fits(x, f)).map(x => ({ x, m: matchProfile(x, { needs, work, min: f.min === 'any' ? undefined : Number(f.min), max: f.max === 'any' ? undefined : Number(f.max) }) }));
    return ranking ? list.sort((a, b) => b.m.score - a.m.score || a.x.priceMin - b.x.priceMin) : list;
  }, [f, needs, work, ranking]);
  useEffect(() => { setShown(PAGE); }, [f, needs]);
  const needList = useMemo(() => matcherNeeds(needTags()), []);
  // Near misses respect the bedroom, purpose and area filters too: only profiles the filters would otherwise show.
  const misses = useMemo(() => {
    const top = new Set(results.slice(0, 3).map(r => r.x.code));
    return nearMisses({ needs, work, min: f.min === 'any' ? undefined : Number(f.min), max: f.max === 'any' ? undefined : Number(f.max) }, 6)
      .filter(m => fits(m.x, { ...f, min: 'any', max: 'any' }) && !top.has(m.x.code)).slice(0, 2);
  }, [needs, work, f, results]);
  const toggleNeed = (slug: string) => {
    const on = !needs.includes(slug);
    setNeeds(on ? [...needs, slug] : needs.filter(n => n !== slug));
    event('need_select', { need: slug, selected: String(on), from: 'homes' });
  };
  const set = (key: keyof Filters) => (e: React.ChangeEvent<HTMLSelectElement>) => { setF({ ...f, [key]: e.target.value }); event('market_example_filter', { filter: key, value: e.target.value }); };
  const pick = (x: MarketExample) => {
    setPicked(x);
    event('market_example_select', { code: x.code, price_range: priceRange(x) });
    requestAnimationFrame(() => document.getElementById('inquiry')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };
  const [min, max] = picked ? bracket(picked) : [undefined, undefined];

  return <>
    <section className="wrap section hm-section" aria-labelledby="mx-title">
      <span className="eyebrow">WHAT YOUR BUDGET BUYS · {snapshotLabel.toUpperCase()}</span>
      <h2 id="mx-title" className="lm-h">{segmentsLive ? 'Not sure yet? Start from a typical profile' : 'Pick the profile closest to what you need'}</h2>
      <p className="lm-lead">{marketExamples.length} typical home profiles in Brickell and nearby Miami neighbourhoods by budget, from studios to penthouses and single-family homes. They describe what a budget usually buys, not a specific home. Choose the one that fits and we prefill your needs, then send you the options that match.</p>
      <BrowseMenus />
      <div className="np-inline"><b>Your needs:</b> <NeedPicker needs={needList} selected={needs} onToggle={toggleNeed} onClear={() => setNeeds([])} work={work} onWork={setWork} from="homes" /></div>
      <form className="hm-filters mx-filters" aria-label="Filter profiles by budget and need" onSubmit={e => e.preventDefault()}>
        <label>Budget from<select value={f.min} onChange={set('min')}><option value="any">No minimum</option>{budgetSteps.map(n => <option key={n} value={n}>{budgetLabel(n)}</option>)}</select></label>
        <label>Budget up to<select value={f.max} onChange={set('max')}>{budgetSteps.slice(1).map(n => <option key={n} value={n}>{budgetLabel(n)}</option>)}<option value="any">No maximum</option></select></label>
        <label>Bedrooms<select value={f.beds} onChange={set('beds')}><option value="any">Any</option><option value="0">Studio</option><option value="1">1</option><option value="2">2</option><option value="3">3+</option></select></label>
        <label>Where<select value={f.area} onChange={set('area')}><option value="any">Brickell + nearby Miami</option><option value="brickell">Brickell only</option><option value="nearby">Nearby Miami only</option>{groupAreas((Object.keys(areas) as (keyof typeof areas)[]).filter(k => marketExamples.some(x => x.area === k))).map(g => <optgroup key={g.label} label={g.label}>{g.areas.map(k => <option key={k} value={k}>{areas[k].label}</option>)}</optgroup>)}</select></label>
        <label>Purpose<select value={f.purpose} onChange={set('purpose')}><option value="any">Any purpose</option>{Object.entries(purposes).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      </form>
      <p className="hm-count" id="matches" aria-live="polite">{results.length} of {marketExamples.length} profiles fit your budget{ranking ? ', ranked by match for your needs' : ''}.</p>
      {ranking && <p className="nm-note">{matchNote} {scoreLegend}</p>}
      <NearMissList items={misses} query={q} from="homes" />
      {results.length ? <><ul className="hm-grid">{results.slice(0, shown).map(({ x, m }) => { const s = profileScore(x); return <li key={x.code}>
        <div className={`hm-card mx-card${picked?.code === x.code ? ' is-picked' : ''}`}>
          <span className="hm-code">{x.code} · {profileTypes[x.type].label} · {areas[x.area].label}</span>
          <strong><Link href={`${profilePath(x)}${ranking ? q : ''}`} rel={ranking && q ? 'nofollow' : undefined} className="pf-title-link">{x.headline}</Link></strong>
          <b className="hm-price">{priceRange(x)}</b>
          <span className="hm-facts">{layout(x)} · {floorBands[x.floorBand].label} · {sqftRange(x)}</span>
          <span className="badge-row">{ranking && <span className="match-badge" title={m.reasons.join(' · ')}>Your match {m.score}%</span>}<span className="pf-badge" title="Profile Score: relative to the other profiles on this site">Profile Score {s.overall}/100 · {s.label}</span></span>
          {ranking && <span className="hm-facts nm-reasons">{m.reasons.join(' · ')}</span>}
          {(() => { const ts = tagsFor(x); const lead = [...ts.filter(t => needs.includes(t.slug)), ...ts.filter(t => !needs.includes(t.slug))].slice(0, 3); return <span className="tag-row">{lead.map(t => <TagChip key={t.slug} slug={t.slug} label={t.label} href={tagPath(t)} from="homes" />)}{ts.length > 3 && <span className="tag-more">+{ts.length - 3} more</span>}</span>; })()}
          <span className="hm-facts">{x.fitsWho}</span>
          <span className="pf-actions"><Link className="hm-cta" href={`${profilePath(x)}${ranking ? q : ''}`} rel={ranking && q ? 'nofollow' : undefined}>See full profile &amp; score ↗︎</Link><button type="button" className="hm-cta pf-pick" onClick={() => pick(x)} aria-pressed={picked?.code === x.code}>{picked?.code === x.code ? 'Selected: complete below ↓' : CTA.similar}</button><SaveButton code={x.code} from="homes" /></span>
        </div>
      </li>; })}</ul>{results.length > shown && <p className="hm-more"><button type="button" className="button" onClick={() => { setShown(shown + PAGE); event('market_example_more', { shown: String(shown + PAGE) }); }}>Show {Math.min(PAGE, results.length - shown)} more of {results.length - shown} ↓</button></p>}</> : <div className="hm-empty"><strong>No profile fits this exact brief.</strong><p>Send your needs anyway. Matching continues as new options become available.</p><a className="button" href="#inquiry">{CTA.agent}</a></div>}
      <p className="micro">Typical profiles banded from the public Miami market in {snapshotLabel}; not a specific home and not an offer. {notice}</p>
    </section>
    <InquiryForm
      key={picked?.code ?? formKey}
      intent={picked ? `market-example-${picked.code.toLowerCase()}` : needs.length ? 'need-matcher' : 'matched-homes'}
      matchTags={picked ? tagsFor(picked).map(t => t.slug) : needs}
      segmentCode={picked?.code ?? ''}
      budgetMin={min ?? (f.min === 'any' && f.max === 'any' ? undefined : f.min)}
      budgetMax={max ?? (f.min === 'any' && f.max === 'any' ? undefined : f.max)}
      propertyType={picked ? profileTypes[picked.type].form : ''}
      beds={picked ? (picked.beds === 0 ? 'studio' : picked.beds >= 4 ? '4-plus' : String(picked.beds)) : ''}
      floor={picked ? (picked.floorBand === 'various' ? 'any' : picked.floorBand) : ''}
      objective={picked?.bestFor[0] ?? ''}
      building={picked ? areas[picked.area].label : ''}
      message={picked ? `I want options like profile ${picked.code} (${priceRange(picked)}, ${layout(picked)}, ${floorBands[picked.floorBand].label}).` : needs.length ? `My needs: ${needs.map(n => tagBySlug(n)?.need).filter(Boolean).join('; ')}.` : ''}
      heading={picked ? `Options like ${picked.code}: confirm your needs.` : needs.length ? 'Send me these matches.' : 'Tell us what you need.'}
      description={picked ? 'We prefilled your needs from the profile you picked. Adjust anything, add timing and payment, and we send you the options that match.' : 'Home type, floor, area, purpose and budget range. We match your needs with available options and introduce qualified buyers to a licensed Florida real estate professional.'}
      submitLabel={CTA.agent}
    />
  </>;
}
