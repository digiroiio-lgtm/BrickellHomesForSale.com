'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from '@/components/SmartLink';
import { event } from './Analytics';
import { criteriaToQuery, inWhere, matcherNeeds, matchNote, rankProfiles, scoreLegend, whereOptions, type Criteria, type Where } from '@/lib/match';
import { marketExamples } from '@/lib/market-examples';
import { PriceRange, type PriceRangeValue } from './PriceRange';
import { layout, priceRange } from '@/lib/market-segments';
import { profilePath } from '@/lib/profiles';
import { needTags } from '@/lib/tags';
import { LineIcon } from './LineIcon';
import { SaveButton } from './SaveButton';
import { NeedPicker } from './NeedPicker';
import { NearMissList } from './NearMissList';
import { nearMisses } from '@/lib/near-miss';
import { liveSignals, signalDefs } from '@/lib/market-segments';
import { CTA } from '@/lib/cta';

// Need-first matcher: tap needs, pick a budget, get scored matches instantly.
export function NeedMatcher() {
  const needs = useMemo(() => matcherNeeds(needTags()), []);
  const [selected, setSelected] = useState<string[]>([]);
  const [range, setRange] = useState<PriceRangeValue>({});
  const [where, setWhere] = useState<Where>('any');
  const [work, setWork] = useState<string | undefined>();
  const [more, setMore] = useState(false);
  const viewed = useRef(false);
  const b = range;
  const budget = `${b.min ?? 'any'}-${b.max ?? 'any'}`;
  const criteria: Criteria = { needs: selected, min: b.min, max: b.max, where, work };
  const started = selected.length > 0 || b.min !== undefined || b.max !== undefined || where !== 'any';
  const pool = useMemo(() => marketExamples.filter(x => inWhere(x, where)), [where]);
  const ranked = useMemo(() => rankProfiles({ needs: selected, min: b.min, max: b.max, where, work }), [selected, b.min, b.max, where, work]);
  // Buying-signal needs appear only when a published segment carries the signal.
  const signals = useMemo(() => liveSignals(), []);
  const strong = ranked.filter(m => m.score >= 70);
  const top = ranked.slice(0, 3);
  const misses = useMemo(() => nearMisses({ needs: selected, min: b.min, max: b.max, where, work }).filter(m => !top.some(t => t.x.code === m.x.code)), [selected, b.min, b.max, where, work, top]);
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
    <NeedPicker needs={needs} selected={selected} onToggle={toggle} onClear={() => setSelected([])} work={work} onWork={setWork} from="home" />
    {signals.length > 0 && <div className="nm-needs np-signals">
      {more && signals.map(k => <Link key={k} className="nm-need nm-signal" href={`/homes/?signal=${k}#segments`} onClick={() => event('need_select', { need: k, selected: 'true', kind: 'signal' })}><LineIcon name={signalDefs[k].icon} />{signalDefs[k].need}</Link>)}
      <button type="button" className="nm-more" aria-expanded={more} onClick={() => setMore(!more)}>{more ? 'Hide market signals' : `Market signals (${signals.length})`}</button>
    </div>}
    <div className="nm-step"><span className="nm-num">2</span><h3>Where and your budget?</h3></div>
    <div className="nm-budgets nm-where" role="radiogroup" aria-label="Where">
      {whereOptions.map(o => <button key={o.key} type="button" role="radio" aria-checked={where === o.key} className="nm-budget" onClick={() => { setWhere(o.key); event('where_select', { where: o.key }); }}>{o.label}</button>)}
    </div>
    <PriceRange profiles={pool} value={range} onChange={setRange} onCommit={v => event('budget_slider', { min: String(v.min ?? 'any'), max: String(v.max ?? 'any'), mode: v.mode })} />
    <div className="nm-step"><span className="nm-num">3</span><h3>{started ? `Your top matches${strong.length ? ` · ${strong.length} strong` : ''}` : 'Your scored matches appear here'}</h3></div>
    <div aria-live="polite">
      {started ? <>
        <ol className="nm-results">{top.map(m => <li key={m.x.code}>
          <Link href={`${profilePath(m.x)}${query}`} rel={query ? 'nofollow' : undefined} className={`nm-result${m.score >= 90 ? ' nm-hi' : ''}`}>
            <span className="nm-score" style={{ '--s': m.score } as React.CSSProperties} aria-label={`Your match ${m.score} percent`}><b>{m.score}%</b><small>match</small></span>
            <span className="nm-body"><strong>{m.x.headline}</strong><span>{priceRange(m.x)} · {layout(m.x)}</span><em>{m.reasons.join(' · ')}</em></span>
          </Link>
          <SaveButton code={m.x.code} from="matcher" className="nm-save" />
        </li>)}</ol>
        <NearMissList items={misses} query={query} from="home" />
        {where === 'brickell' && selected.length > 0 && top[0] && top[0].needHits < selected.length && <p className="nm-hint">Not every need fits inside Brickell. <button type="button" className="nm-link" onClick={() => { setWhere('any'); event('where_select', { where: 'any', from: 'hint' }); }}>Try Brickell + nearby Miami</button></p>}
        <div className="nm-ctas">
          <Link className="button" href={`/homes/${query}#inquiry`} onClick={() => event('match_cta', { action: 'send', needs: selected.join(','), budget })}>{CTA.agent}</Link>
          <Link className="text-link" href={`/homes/${query}#matches`} onClick={() => event('match_cta', { action: 'see_all', needs: selected.join(','), budget })}>See all {ranked.length} ranked <span>→</span></Link>
        </div>
        <p className="nm-note">{matchNote}</p>
        <p className="nm-note">{scoreLegend}</p>
      </> : <p className="nm-empty">Tap one or more needs above. Scoring starts instantly, with no sign-up.</p>}
    </div>
  </section>;
}
