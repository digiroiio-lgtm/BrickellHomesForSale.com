'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from '@/components/SmartLink';
import { useShortlist, removeCode, addCode, SHORTLIST_MAX } from '@/lib/shortlist';
import type { Group } from '@/lib/compare-data';
import type { MarketExample } from '@/lib/market-examples';
import type { Criteria } from '@/lib/match';
import { InquiryForm } from './InquiryForm';
import { InquiryReveal } from './InquiryReveal';
import { event } from './Analytics';

type Mod = typeof import('@/lib/compare-data');
type Col = { code: string; title: string; href: string; headline: string; area: string };

const codesFrom = (search: string) => (new URLSearchParams(search).get('codes') ?? '').split(',').map(c => c.trim().toUpperCase()).filter(c => /^BHM-\d+$/.test(c));

// Side-by-side view of up to three saved profiles, grouped like a product comparison. Codes come from the URL
// (so a comparison can be shared) or from this browser's shortlist.
export function CompareView() {
  const saved = useShortlist();
  const [mod, setMod] = useState<Mod | null>(null);
  const [fromUrl, setFromUrl] = useState<string[] | null>(null);
  const [criteria, setCriteria] = useState<Criteria>({ needs: [] });
  const [query, setQuery] = useState('');
  const [diffOnly, setDiffOnly] = useState(false);
  useEffect(() => {
    const urlCodes = codesFrom(window.location.search);
    setFromUrl(urlCodes.length ? urlCodes.slice(0, SHORTLIST_MAX) : null);
    import('@/lib/compare-data').then(m => {
      setMod(m);
      const c = m.queryToCriteria(window.location.search);
      setCriteria(c);
      const q = new URLSearchParams(window.location.search); q.delete('codes');
      setQuery(q.toString() ? `?${q}` : '');
    });
  }, []);
  const codes = fromUrl ?? saved;
  const xs = useMemo(() => mod ? codes.map(mod.byCode).filter((x): x is MarketExample => !!x) : [], [mod, codes]);
  const groups: Group[] = useMemo(() => mod && xs.length ? mod.compareGroups(xs, criteria) : [], [mod, xs, criteria]);
  const cols: Col[] = mod ? xs.map(mod.columnHead) : [];
  useEffect(() => { if (xs.length) event('compare_view', { count: xs.length, codes: xs.map(x => x.code).join(',') }); }, [xs]);
  const shared = fromUrl && fromUrl.some(c => !saved.includes(c));

  if (!mod) return <div className="wrap page-header"><h1>Compare saved profiles</h1><p className="page-deck">Loading…</p></div>;
  const remove = (code: string) => {
    if (fromUrl) { const next = fromUrl.filter(c => c !== code); setFromUrl(next.length ? next : null); const q = new URLSearchParams(window.location.search); if (next.length) q.set('codes', next.join(',')); else q.delete('codes'); window.history.replaceState(null, '', `/compare/${q.toString() ? `?${q.toString().replace(/%2C/g, ',')}` : ''}`); }
    if (saved.includes(code)) removeCode(code);
    event('shortlist_remove', { code, from: 'compare' });
  };
  const message = xs.length ? `I compared ${xs.map(x => x.code).join(', ')}. Please show me real homes like these.` : '';

  return <>
    <div className="wrap page-header cmp-header">
      <span className="eyebrow">YOUR SHORTLIST · {xs.length}/{SHORTLIST_MAX}</span>
      <h1>Compare saved profiles</h1>
      <p className="page-deck">Typical profiles side by side, grouped by price, home, location, lifestyle and scores. The best value in each row is highlighted. These are banded profiles, not specific homes: a licensed agent shows you real homes like them one-to-one.</p>
      {shared && <p><button type="button" className="save-btn" onClick={() => { fromUrl!.forEach(c => addCode(c)); setFromUrl(null); event('compare_save_shared', { count: fromUrl!.length }); }}>Save this comparison to my shortlist</button></p>}
    </div>
    {xs.length === 0 ? <section className="wrap section hm-empty"><strong>Nothing saved yet.</strong><p>Tap “+ Save to compare” on up to three profiles, then come back here.</p><Link className="button" href="/homes/">Browse profiles ↗︎</Link></section> : <section className="wrap section cmp" aria-label="Comparison">
      <label className="cmp-diff"><input type="checkbox" checked={diffOnly} onChange={e => setDiffOnly(e.target.checked)} /> Show only differences</label>
      <div className="cmp-scroll"><table className={`cmp-table cmp-n${xs.length}`}>
        <colgroup><col className="cmp-col-label" />{cols.map(c => <col key={c.code} />)}</colgroup>
        <thead><tr><td className="cmp-corner">{xs.length} profiles</td>{cols.map(c => <th key={c.code} scope="col"><span className="hm-code">{c.code}<span className="cmp-area"> · {c.area}</span></span><Link href={`${c.href}${query}`} title={c.headline}>{c.title}</Link><button type="button" className="cmp-remove" onClick={() => remove(c.code)} aria-label={`Remove ${c.code} from the comparison`}>Remove</button></th>)}</tr></thead>
        {groups.map(g => { const rows = g.rows.filter(r => !diffOnly || new Set(r.cells.map(c => c.text)).size > 1); if (!rows.length) return null; return <tbody key={g.title}>
          <tr className="cmp-group"><th colSpan={xs.length + 1} scope="colgroup">{g.title}</th></tr>
          {rows.map(r => { const ranks = r.cells.map(c => c.rank); const best = xs.length > 1 && ranks.every(v => typeof v === 'number') && new Set(ranks).size > 1 ? Math.max(...(ranks as number[])) : null; return <tr key={r.label}>
            <th scope="row">{r.label}{r.note && <small>{r.note}</small>}</th>
            {r.cells.map((c, i) => <td key={i} className={best !== null && c.rank === best ? 'cmp-best' : undefined}>{c.href ? <Link href={c.href}>{c.text}</Link> : c.text}{best !== null && c.rank === best && <span className="sr-only"> (best in row)</span>}</td>)}
          </tr>; })}
        </tbody>; })}
      </table></div>
      <p className="micro">Profiles are banded from the public Miami market; location facts are measured at public reference points in each area (OpenStreetMap, OSRM, Miami-Dade and Broward County layers), not at a home. Not an appraisal or an offer.</p>
    </section>}
    {xs.length > 0 && <InquiryReveal code={xs.map(x => x.code).join(',')} page="compare" title="Looking for homes like these?" text="A licensed local real estate agent helps you find real homes like these profiles that match your lifestyle, preferences and budget." label="Connect with a local agent" note="Illustrative home profiles, not individual property listings. Actual availability is subject to confirmation.">
      <InquiryForm key={xs.map(x => x.code).join(',')} intent="compare" segmentCode={xs[0].code} matchTags={criteria.needs} message={message}
        heading="See real homes like these." description="Tell us which of these profiles is closest and what would make it perfect. A licensed Florida real estate professional shows you matching homes, with their exact location, one-to-one." submitLabel="Show me real homes like these" />
    </InquiryReveal>}
  </>;
}
