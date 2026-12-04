import Link from '@/components/SmartLink';
import type { OpportunityScore } from '@/lib/origin/data';

/** Market Opportunity Score from public sources only, with its confidence and the data it lacks. */
export function OriginScore({ s }: { s: OpportunityScore }) {
  return <div className="origin-score">
    <span className="eyebrow">MARKET OPPORTUNITY SCORE</span>
    {s.score == null ? <p><b>Not scored yet.</b> {s.reason}: {s.sources} so far. A score appears once two independent public sources agree on demand from this market.</p>
      : <p><b>{s.score}/100</b> · {s.confidence} confidence · {s.sources} sources. Measures external demand only, scaled against the strongest market for each published metric; it does not describe this site’s buyers.</p>}
    {s.missing.length > 0 && <p className="micro">Missing: {s.missing.join(', ')}.</p>}
  </div>;
}

const CTA = {
  budget: { eyebrow: 'COMPARE YOUR BUYING POWER', text: 'See the layouts, sizes and areas your budget reaches across Brickell and Miami.', href: '/what-can-you-buy-in-brickell-by-budget/', label: 'Compare your buying power' },
  area: { eyebrow: 'FIND YOUR NEIGHBOURHOOD', text: 'Compare Miami neighbourhoods by daily life, commute and typical homes before you shortlist.', href: '/homes/#neighbourhoods', label: 'Find your ideal Miami neighbourhood' },
  match: { eyebrow: 'FIND MY MATCH', text: 'Tell us your budget and must-haves; we match them to typical Miami profiles and send the options that fit.', href: '#inquiry', label: 'Find my match' }
} as const;
export function OriginCta({ kind }: { kind: keyof typeof CTA }) {
  const c = CTA[kind];
  return <aside className="origin-cta" aria-label={c.label}><span className="eyebrow">{c.eyebrow}</span><p>{c.text}</p><Link className="text-link" href={c.href}>{c.label} ↗</Link></aside>;
}
