import type { Metadata } from 'next';
import Link from '@/components/SmartLink';
import { metadataFor, pageGraph, StructuredData } from '@/lib/seo';
import { Breadcrumb, ReviewedBy } from '@/components/PageMeta';
import { InquiryForm } from '@/components/InquiryForm';
import { OriginMap } from '@/components/OriginMap';
import { OriginCta, OriginBuyingPowerBlock } from '@/components/OriginBits';
import { site } from '@/lib/site';
import { ORIGIN_HUB_PATH, fmtSignal, latestSources, markets, marketPath, marketSignals, opportunityScore, publishedMarkets, researchAsOf, samePointAsParent, sourceById, type OriginMarket } from '@/lib/origin/data';
import { originPages } from '@/lib/origin/pages';
import { articlePath, publishedArticles } from '@/lib/origin/articles';

const path = ORIGIN_HUB_PATH;
const title = 'The Origin Hub: Where Miami Home Buyers Come From';
const description = 'Where Miami home buyers come from, from sourced market data: New York, Canada, Colombia and other origin markets, with a buyer guide for each.';
const trail = [{ name: 'Home', path: '/' }, { name: 'Origin Hub', path }];
export const metadata: Metadata = metadataFor(path, title, description);

const ORDER = ['survey', 'transaction', 'migration', 'search-interest', 'site-traffic'];
const sig = (key: string, metric: string) => marketSignals(key).find(s => s.metric === metric);
function MarketCard({ m }: { m: OriginMarket }) {
  const own = marketSignals(m.key), score = opportunityScore(m.key, researchAsOf());
  const body = <>
    <span className="eyebrow">TIER {m.tier} · {m.kind === 'country' ? 'COUNTRY' : m.kind === 'state' ? 'STATE' : 'METRO'}{m.countryCode !== 'US' && m.kind !== 'country' ? ` · ${m.country.toUpperCase()}` : ''}</span>
    <b>{m.name}{m.status === 'published' ? ' ↗︎' : ''}</b>
    {own.length ? [...own].sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind)).slice(0, 3).map(s => <span key={s.metric}><strong>{fmtSignal(s)}</strong> · {s.label} ({s.period}, {sourceById(s.sourceId)?.publisher})</span>) : <span>No published figure confirmed yet.</span>}
    {own.length > 3 && <span className="micro">+{own.length - 3} more figures{m.status === 'published' ? ' on the guide' : ''}</span>}
    <span className="micro">{score.score == null ? 'Opportunity score: not enough sources yet' : `Opportunity score ${score.score}/100 (${score.confidence} confidence)`} · {m.status === 'published' ? 'Buyer guide published' : 'Being researched'}</span>
  </>;
  return m.status === 'published' ? <Link className="origin-card pub" href={marketPath(m)}>{body}</Link> : <div className="origin-card">{body}</div>;
}

export default function OriginHub() {
  const ny = sig('new-york', 'share-of-out-of-state-buyers'), ca = sig('canada', 'share-of-international-buyers'), mia = sig('miami', 'share-of-international-views'), co = sig('colombia', 'share-of-foreign-buyers-miami-dade');
  const pages = originPages(), guides = publishedMarkets().filter(m => pages[m.key]);
  const byEvidence = (a: OriginMarket, b: OriginMarket) => a.tier - b.tier || Number(b.status === 'published') - Number(a.status === 'published') || marketSignals(b.key).length - marketSignals(a.key).length || a.name.localeCompare(b.name);
  const listed = markets.filter(m => !samePointAsParent(m)).sort(byEvidence);
  const priority = listed.filter(m => m.tier <= 2), emerging = listed.filter(m => m.tier === 3);
  const research = latestSources(6), articles = publishedArticles().slice(0, 6);
  const faqs = [
    ...(ny ? [{ id: 'faq-1', question: 'Where do Miami’s out-of-state buyers come from?', answer: `MIAMI REALTORS reports New York as the top source state of South Florida’s out-of-state buyers, at ${fmtSignal(ny)} of them in ${ny.period}.` }] : []),
    ...(co ? [{ id: 'faq-5', question: 'Which country buys the most in Miami-Dade?', answer: `Colombia. MIAMI REALTORS reports Colombia as the top country among Miami-Dade’s foreign buyers, at ${fmtSignal(co)} in ${co.period}.` }] : []),
    ...(ca ? [{ id: 'faq-2', question: 'Where do Florida’s international buyers come from?', answer: `Florida Realtors reports Canada as the largest source country of Florida’s international buyers, at ${fmtSignal(ca)} of international purchases (${ca.period}).` }] : []),
    { id: 'faq-3', question: 'Does search interest mean people are buying?', answer: `No. Online searches and listing views show interest, not purchases. ${mia ? `Miami drew ${fmtSignal(mia)} of US international online home-shopping views in ${mia.period}, but` : 'Search data and'} purchase shares come from different surveys and are never mixed here.` },
    { id: 'faq-4', question: 'Can I buy in Miami without travelling?', answer: 'Yes. Viewing, inspection, association approval and closing can be done remotely, using remote online notarization or a power of attorney.' }
  ];
  return <>
    <StructuredData data={pageGraph({ path, name: title, description, trail, kind: 'collection', items: guides.map(m => ({ name: pages[m.key].guide.title, path: marketPath(m) })), faqs })} />
    <div className="wrap page-header">
      <Breadcrumb trail={trail} />
      <span className="eyebrow">THE ORIGIN HUB / BUYER ORIGIN INTELLIGENCE</span>
      <h1>Where Miami home buyers come from</h1>
      <p className="page-deck">Miami draws a large share of its buyers from elsewhere.{ny ? ` New York is the top source state of South Florida’s out-of-state buyers (${fmtSignal(ny)}, ${ny.period}).` : ''}{ca ? ` Canada is the top source country of Florida’s international buyers (${fmtSignal(ca)}).` : ''}{co ? ` In Miami-Dade itself, Colombia leads foreign buyers (${fmtSignal(co)}, ${co.period}).` : ''} This hub tracks the published evidence market by market and turns it into practical guides for buying from where you live now.</p>
      <ReviewedBy path={path} />
      <Link className="button" href="#inquiry">Find my match <span aria-hidden="true">↗︎</span></Link>
    </div>
    <section className="wrap section" aria-labelledby="map-heading">
      <h2 id="map-heading">The origin map</h2>
      <p className="index-intro">{markets.length} markets on the research list, {markets.filter(m => m.discovered).length} of them added by the research itself. The list is a starting point for research, not a ranking: a market moves up only when published data supports it.</p>
      <OriginMap />
    </section>
    <div className="wrap"><OriginBuyingPowerBlock /></div>
    {guides.length > 0 && <section className="wrap section" aria-labelledby="guides-heading">
      <h2 id="guides-heading">Buyer guides by origin</h2>
      <div className="index-links">{guides.map(m => <Link key={m.key} href={marketPath(m)}><b>{pages[m.key].guide.title} ↗︎</b><span>{pages[m.key].guide.description}</span></Link>)}</div>
    </section>}
    <section className="wrap section" aria-labelledby="priority-heading">
      <h2 id="priority-heading">Priority origin markets</h2>
      <p className="index-intro">Tier 1 and 2 markets. Figures appear only when the source page itself confirms them; each card names its source and period. Rankings and search interest describe attention, not purchases.</p>
      <div className="origin-cards">{priority.map(m => <MarketCard key={m.key} m={m} />)}</div>
    </section>
    <section className="wrap section" aria-labelledby="emerging-heading">
      <h2 id="emerging-heading">Emerging markets we are researching</h2>
      <div className="origin-cards">{emerging.map(m => <MarketCard key={m.key} m={m} />)}</div>
    </section>
    <div className="wrap"><OriginCta kind="match" /></div>
    <section className="wrap section" aria-labelledby="research-heading">
      <h2 id="research-heading">Latest Miami buyer research</h2>
      <p className="index-intro">Every record is read in full before use. Purchases, surveys, migration and search interest are kept apart: interest is not a purchase.</p>
      <div className="index-links">{research.map(s => <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer"><b>{s.title} ↗︎</b><span>{s.publisher} · published {s.publishedOn} · {s.coverage} · data: {s.dataPeriod} · {s.kind.replace('-', ' ')}</span></a>)}</div>
    </section>
    {articles.length > 0 && <section className="wrap section" aria-labelledby="insights-heading">
      <h2 id="insights-heading">Latest original market insights</h2>
      <div className="index-links">{articles.map(a => <Link key={a.slug} href={articlePath(a)}><b>{a.title} ↗︎</b><span>{a.description}</span></Link>)}</div>
    </section>}
    <section className="wrap section search-faq" aria-labelledby="hub-faq-heading">
      <h2 id="hub-faq-heading">Questions about where Miami buyers come from</h2>
      {faqs.map(f => <section key={f.id} id={f.id}><h3>{f.question}</h3><p>{f.answer}</p></section>)}
    </section>
    <div className="wrap disclosure">{site.disclosure}</div>
    <InquiryForm intent="origin-hub" heading="Buying from out of state or abroad? Tell us the home you need." />
  </>;
}
