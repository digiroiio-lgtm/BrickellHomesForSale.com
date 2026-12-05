import Link from '@/components/SmartLink';
import { CTA as SITE_CTA } from '@/lib/cta';
import { publishedMarkets, type OpportunityScore } from '@/lib/origin/data';
import { buyingPowerCompare, buyingPowerTable, toolBeds, toolBudgets } from '@/lib/origin/buying-power';
import { OriginBuyingPower } from './OriginBuyingPower';

/** Market Opportunity Score from public sources only, with its confidence and the data it lacks. */
export function OriginScore({ s }: { s: OpportunityScore }) {
  return <div className="origin-score">
    <span className="eyebrow">MARKET OPPORTUNITY SCORE</span>
    {s.score == null ? <p><b>Not scored yet.</b> {s.reason}: {s.sources} so far. A score appears once two independent public sources agree on demand from this market.</p>
      : <p><b>{s.score}/100</b> · {s.confidence} confidence · {s.sources} sources. Measures external demand only, scaled against the strongest market for each published metric; it does not describe this site’s buyers.</p>}
    {s.missing.length > 0 && <p className="micro">Missing: {s.missing.join(', ')}.</p>}
  </div>;
}

/** Calls to action framed by where the buyer lives now and what they are weighing, never by nationality. */
export const originCopy: Record<string, { heading: string; text: string; label: string }> = {
  'new-york': { heading: 'What can your New York budget buy in Miami?', text: 'Pick a budget and bedrooms to see the sizes and areas it typically reaches in Brickell and Miami, next to Manhattan at $1M.', label: 'Compare my buying power' },
  canada: { heading: 'Your winter, reimagined', text: 'See what your budget reaches in Miami, whether you plan a winter base, a second home or a full move.', label: 'Find my Miami escape' },
  chicago: { heading: 'Same budget. A different lifestyle.', text: 'Compare the space your budget buys in Miami with downtown Chicago, then the areas it reaches.', label: 'Compare my options' },
  colombia: { heading: 'Make Miami your next move', text: 'See the homes your budget typically reaches in Miami, for a move, a second home or an investment.', label: 'Find my Miami match' },
  turkiye: { heading: 'Explore owning a home in Miami', text: 'See what your budget reaches in Miami before you plan a remote purchase and its ownership costs.', label: 'Discover my options' }
};
export const defaultCopy = { heading: 'How far does your budget go in Miami?', text: 'Pick where you are buying from, a budget and bedrooms to see the sizes and areas it typically reaches.', label: SITE_CTA.match };

/** Buying Power tool with its build-time table; only a small aggregate table reaches the browser. */
export function OriginBuyingPowerBlock({ origin = '' }: { origin?: string }) {
  const copy = originCopy[origin] ?? defaultCopy;
  return <OriginBuyingPower table={buyingPowerTable()} compare={buyingPowerCompare()} budgets={toolBudgets} beds={toolBeds} markets={publishedMarkets().map(m => ({ key: m.key, name: m.name }))} origin={origin} {...copy} />;
}

const CTA = {
  budget: { eyebrow: 'COMPARE YOUR BUYING POWER', text: 'See the layouts, sizes and areas your budget reaches across Brickell and Miami.', href: '/what-can-you-buy-in-brickell-by-budget/', label: 'Compare your buying power' },
  area: { eyebrow: 'FIND YOUR NEIGHBOURHOOD', text: 'Compare Miami neighbourhoods by daily life, commute and typical homes before you shortlist.', href: '/homes/#neighbourhoods', label: 'Find your ideal Miami neighbourhood' },
  match: { eyebrow: 'FIND MY MATCH', text: 'Tell us your budget and must-haves; we match them to typical Miami profiles and send the options that fit.', href: '#inquiry', label: 'Find my match' }
} as const;
export function OriginCta({ kind }: { kind: keyof typeof CTA }) {
  const c = CTA[kind];
  return <aside className="origin-cta" aria-label={c.label}><span className="eyebrow">{c.eyebrow}</span><p>{c.text}</p><Link className="text-link" href={c.href}>{c.label} ↗︎</Link></aside>;
}
