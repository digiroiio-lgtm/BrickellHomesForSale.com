import type { Metadata } from 'next';
import Link from '@/components/SmartLink';
import { notFound } from 'next/navigation';
import { metadataFor, pageGraph, StructuredData } from '@/lib/seo';
import { Breadcrumb } from '@/components/PageMeta';
import { InquiryForm } from '@/components/InquiryForm';
import { QuickRequest } from '@/components/QuickRequest';
import { areas, brokerLine, budgetSteps, floorBands, layout, layoutWords, notice, priceRange, publishedSegments, segmentPath, segmentSignals, segmentTitle, signalDefs, sqftRange, type Segment } from '@/lib/market-segments';

import { ProfilePage } from '@/components/ProfilePage';
import { LineIcon } from '@/components/LineIcon';
import { marketExamples } from '@/lib/market-examples';
import { profileBySlug, profileDescription, profilePath, profileSlug, profileTitle } from '@/lib/profiles';
import { CTA } from '@/lib/cta';

// One route serves both anonymized market segments (BHK-…) and typical budget profiles (bhm-…-slug).
const byCode = (code: string) => publishedSegments().find(s => s.code.toLowerCase() === code);
export function generateStaticParams() { return [...publishedSegments().map(s => ({ code: s.code.toLowerCase() })), ...marketExamples.map(x => ({ code: profileSlug(x) }))]; }
export const dynamicParams = false;

const titleFor = (s: Segment) => `${layout(s)} ${floorBands[s.floorBand].label.split(' (')[0].toLowerCase()}, ${areas[s.area].label} · ${priceRange(s)}`;
const descriptionFor = (s: Segment) => `Market segment ${s.code}: ${s.count} comparable ${layoutWords(s)} options, ${floorBands[s.floorBand].label.toLowerCase()}, ${sqftRange(s)}, ${priceRange(s)} in ${areas[s.area].label}.`.slice(0, 160);

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }): Promise<Metadata> {
  const { code } = await params; const s = byCode(code);
  if (s) return metadataFor(segmentPath(s), titleFor(s), descriptionFor(s));
  const x = profileBySlug(code);
  return x ? metadataFor(profilePath(x), profileTitle(x), profileDescription(x), { article: true, image: `${profilePath(x)}opengraph-image/` }) : {};
}

const bracket = (s: Segment): [string, string] => {
  const below = [...budgetSteps].reverse().find(n => n <= s.priceMin);
  const above = budgetSteps.find(n => n >= s.priceMax);
  return [below ? String(below) : 'any', above ? String(above) : 'any'];
};
// Segment FAQs, on the page and in FAQPage schema.
const segmentFaqs = (s: Segment) => [
  { id: 'segment-faq-address', question: 'Why is no address or building shown?', answer: `This segment groups ${s.count} comparable homes by area, layout, floor band, size band and price band. No single home is shown or identified on this site.` },
  { id: 'segment-faq-next', question: 'What happens after I ask?', answer: `You receive the homes in this segment privately, with full details, from a licensed Florida real estate brokerage partner. You decide which ones to see.` },
  { id: 'segment-faq-fresh', question: 'How current is this segment?', answer: `It was last checked on ${formatDate(s.verifiedOn)}. Segments that are not re-checked within 45 days are taken down automatically.` }
];
const formatDate = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

export default async function SegmentPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params; const s = byCode(code);
  if (!s) { const x = profileBySlug(code); if (!x) notFound(); return <ProfilePage x={x} />; }
  const path = segmentPath(s);
  const trail = [{ name: 'Home', path: '/' }, { name: 'Homes by budget', path: '/homes/' }, { name: s.code, path }];
  const [min, max] = bracket(s);
  const signals = segmentSignals(s);
  const facts: [string, string][] = [
    ['Area', areas[s.area].label], ['Layout', layout(s)], ['Floor band', floorBands[s.floorBand].label],
    ['Interior size', sqftRange(s)], ['Price band', priceRange(s)], ['Available options', `${s.count} in this segment`],
    ...(s.hoaMin && s.hoaMax ? [['Monthly HOA (typical)', `$${s.hoaMin.toLocaleString('en-US')}–$${s.hoaMax.toLocaleString('en-US')}`] as [string, string]] : [])
  ];
  return <>
    <StructuredData data={pageGraph({ path, name: segmentTitle(s), description: descriptionFor(s), trail, faqs: segmentFaqs(s) })} />
    <div className="wrap page-header">
      <Breadcrumb trail={trail} />
      <span className="eyebrow">MARKET SEGMENT · {s.code}</span>
      <h1>{layout(s)} · {floorBands[s.floorBand].label.split(' (')[0]} · <em>{areas[s.area].label}</em></h1>
      <p className="lm-price">{priceRange(s)}</p>
      <p className="page-deck">{s.count} comparable options currently match this segment. Tell us your needs and we send you the ones that fit.</p>
      <Link className="button" href="#quick-request">Get these {s.count} homes sent privately</Link>
      <p className="reviewed">Segment last checked <time dateTime={s.verifiedOn}>{formatDate(s.verifiedOn)}</time>. {brokerLine}</p>
    </div>
    <QuickRequest intent={`segment-quick-${s.code.toLowerCase()}`} segmentCode={s.code} defaultBudget={max === 'any' ? '' : max} heading={`Get the ${s.count} homes in this segment, privately`} cta="Send me these homes" />
    <div className="wrap article-layout">
      <article>
        {signals.length > 0 && <section className="tag-block signal-block" aria-labelledby="signals-heading"><h2 id="signals-heading">Buying signals in this segment</h2><ul>{signals.map(k => <li key={k}><b className="signal-label"><LineIcon name={signalDefs[k].icon} size={18} />{signalDefs[k].label}:</b> {signalDefs[k].explain}</li>)}</ul><p className="micro">Signals describe the segment, not a specific option. Ask for the details one-to-one.</p></section>}
        <div className="article-mark">01 — SEGMENT PROFILE</div>
        <div className="lm-card lm-table"><table><tbody>{facts.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody></table></div>
        {s.features.length > 0 && <><div className="article-mark">02 — COMMON FEATURES</div><ul className="lm-pills">{s.features.map(f => <li key={f}>{f}</li>)}</ul></>}
        <div className="article-mark">03 — COSTS TO CONFIRM</div>
        <p>Before choosing a specific home, confirm the association fee, special assessments, reserves, insurance, rental rules and taxes. See our guides to <Link href="/hoa-fees/">HOA fees</Link>, <Link href="/brickell-condo-special-assessments/">special assessments</Link>, <Link href="/brickell-condo-special-assessments/">reserves</Link>, <Link href="/condo-insurance/">insurance</Link> and <Link href="/property-taxes/">property taxes</Link>.</p>
        <section className="search-faq" aria-labelledby="segment-faq-heading"><h2 id="segment-faq-heading">Questions about this segment</h2>{segmentFaqs(s).map(f => <section key={f.id} id={f.id}><h3>{f.question}</h3><p>{f.answer}</p></section>)}</section>
        <div className="sources"><strong>Why a segment and not a home?</strong><p>{notice} A segment summarises at least three comparable options and does not identify any of them.</p></div>
      </article>
      <aside><div className="aside-card"><span className="eyebrow">{s.code}</span><h2>Does this segment fit you?</h2><p>{priceRange(s)} · {layout(s)} · {floorBands[s.floorBand].label}</p><Link className="button" href="#inquiry">{CTA.agent}</Link></div><div className="aside-link"><strong>KEEP MATCHING</strong><Link href="/homes/">All market segments ↗︎</Link><Link href="/ownership-costs/">Ownership costs ↗︎</Link><Link href="/buildings/">Brickell building profiles ↗︎</Link></div></aside>
    </div>
    <InquiryForm intent={`segment-${s.code.toLowerCase()}`} segmentCode={s.code} matchTags={signals} budgetMin={min} budgetMax={max} propertyType={s.beds === 0 ? 'studio' : 'condo'} beds={s.beds === 0 ? 'studio' : s.beds >= 4 ? '4-plus' : String(s.beds)} floor={s.floorBand} message={`I want options in segment ${s.code} (${priceRange(s)}).${signals.length ? ` Interested in: ${signals.map(k => signalDefs[k].label.toLowerCase()).join(', ')}.` : ''}`} heading="I want options in this segment." description="Leave your contact details, funding and timing. Qualified buyers are introduced to a licensed Florida real estate professional who shares the matching options one-to-one." submitLabel={CTA.agent} />
  </>;
}
