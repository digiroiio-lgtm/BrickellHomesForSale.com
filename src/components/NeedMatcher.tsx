'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { event } from './Analytics';
import { budgetOptions, monthlyOptions, criteriaToQuery, matchNote, rankProfiles, scoreLegend, whereOptions, type Criteria, type Where } from '@/lib/match';
import { layout, priceRange } from '@/lib/market-segments';
import { profilePath } from '@/lib/profiles';
import { needTags } from '@/lib/tags';
import { LineIcon } from './LineIcon';
import { liveSignals, signalDefs } from '@/lib/market-segments';

// Need-first matcher: tap needs, pick a budget, get scored matches instantly.
export function NeedMatcher() {
  const needs = useMemo(() => needTags(), []);
  const [selected, setSelected] = useState<string[]>([]);
  const [budget, setBudget] = useState('any');
  const [monthly, setMonthly] = useState('any');
  const [where, setWhere] = useState<Where>('any');
  const [more, setMore] = useState(false);
  const viewed = useRef(false);
  // One active budget: a monthly band (converted to a price range) or a price band.
  const b = monthly !== 'any' ? monthlyOptions.find(o => o.key === monthly)! : budgetOptions.find(o => o.key === budget)!;
  const criteria: Criteria = { needs: selected, min: b.min, max: b.max, where, monthly };
  const started = selected.length > 0 || budget !== 'any' || monthly !== 'any' || where !== 'any';
  const ranked = useMemo(() => rankProfiles({ needs: selected, min: b.min, max: b.max, where }), [selected, b.min, b.max, where]);
  const shown = more ? needs : needs.slice(0, 8);
  // Buying-signal needs appear only when a published segment carries the signal.
  const signals = useMemo(() => liveSignals(), []);
  const strong = ranked.filter(m => m.score >= 70);
  const top = ranked.slice(0, 3);
  const query = criteriaToQuery(criteria);

  useEffect(() => {
    if (started && !viewed.current) { viewed.current = true; event('match_results_view', { needs: selected.join(','), budget }); }
  }, [started, selected, budget]);

  const toggle = (slug: string) => {
    const on = !selected.includes(slug);
    setSelected(on ? [...selected, slug] : selected.filter(s => s !== slug));
    event('need_select', { need: slug, selected: String(on) });
  };

  return <section id="need-matcher" className="nm" aria-labelledby="nm-title">
    <div className="nm-step">
      <span className="nm-num">1</span>
      <h2 id="nm-title">What do you need?</h2>
    </div>
    <div className="nm-needs" role="group" aria-label="Your needs (choose one or more)">
      {shown.map((t, i) => <button key={t.slug} type="button" className={`nm-need${t.slug === 'beach-life' ? ' nm-beach' : t.slug === 'arts-design-districts' ? ' nm-arts' : ''}`} style={{ animationDelay: `${(i % 4) * 0.6}s` }} aria-pressed={selected.includes(t.slug)} onClick={() => toggle(t.slug)}>
        <LineIcon name={t.icon} />{t.need}
      </button>)}
      {more && signals.map(k => <Link key={k} className="nm-need nm-signal" href={`/homes/?signal=${k}#segments`} onClick={() => event('need_select', { need: k, selected: 'true', kind: 'signal' })}><LineIcon name={signalDefs[k].icon} />{signalDefs[k].need}</Link>)}
      {needs.length + signals.length > 8 && <button type="button" className="nm-more" aria-expanded={more} onClick={() => setMore(!more)}>{more ? 'Fewer needs' : `More needs (${needs.length - 8 + signals.length})`}</button>}
    </div>
    <div className="nm-step"><span className="nm-num">2</span><h3>Where and your budget?</h3></div>
    <div className="nm-budgets nm-where" role="radiogroup" aria-label="Where">
      {whereOptions.map(o => <button key={o.key} type="button" role="radio" aria-checked={where === o.key} className="nm-budget" onClick={() => { setWhere(o.key); event('where_select', { where: o.key }); }}>{o.label}</button>)}
    </div>
    <div className="nm-budgets" role="radiogroup" aria-label="Budget range">
      {budgetOptions.map(o => <button key={o.key} type="button" role="radio" aria-checked={budget === o.key && (monthly === 'any' || o.key !== 'any')} className="nm-budget" onClick={() => { setBudget(o.key); setMonthly('any'); event('budget_select', { budget: o.key }); }}>{o.label}</button>)}
    </div>
    <div className="nm-budgets" role="radiogroup" aria-label="Monthly budget">
      {monthlyOptions.map(o => <button key={o.key} type="button" role="radio" aria-checked={monthly === o.key && (budget === 'any' || o.key !== 'any')} className="nm-budget" onClick={() => { setMonthly(o.key); setBudget('any'); event('monthly_budget_select', { monthly: o.key }); }}>{o.label}</button>)}
    </div>
    <div className="nm-step"><span className="nm-num">3</span><h3>{started ? `Your top matches${strong.length ? ` · ${strong.length} strong` : ''}` : 'Your scored matches appear here'}</h3></div>
    <div aria-live="polite">
      {started ? <>
        <ol className="nm-results">{top.map(m => <li key={m.x.code}>
          <Link href={`${profilePath(m.x)}${query}`} className="nm-result">
            <span className="nm-score" style={{ '--s': m.score } as React.CSSProperties} aria-label={`Your match ${m.score} percent`}><b>{m.score}%</b><small>your match</small></span>
            <span className="nm-body"><strong>{m.x.headline}</strong><span>{priceRange(m.x)} · {layout(m.x)}</span><em>{m.reasons.join(' · ')}</em></span>
          </Link>
        </li>)}</ol>
        {where === 'brickell' && selected.length > 0 && top[0] && top[0].needHits < selected.length && <p className="nm-hint">Not every need fits inside Brickell. <button type="button" className="nm-link" onClick={() => { setWhere('any'); event('where_select', { where: 'any', from: 'hint' }); }}>Try Brickell + nearby Miami</button></p>}
        <div className="nm-ctas">
          <Link className="button" href={`/homes/${query}#inquiry`} onClick={() => event('match_cta', { action: 'send', needs: selected.join(','), budget })}>Send me these matches <span aria-hidden="true">↗</span></Link>
          <Link className="text-link" href={`/homes/${query}#matches`} onClick={() => event('match_cta', { action: 'see_all', needs: selected.join(','), budget })}>See all {ranked.length} ranked <span>→</span></Link>
        </div>
        <p className="nm-note">{matchNote}</p>
        <p className="nm-note">{scoreLegend}</p>
      </> : <p className="nm-empty">Tap one or more needs above. Scoring starts instantly, with no sign-up.</p>}
    </div>
  </section>;
}
