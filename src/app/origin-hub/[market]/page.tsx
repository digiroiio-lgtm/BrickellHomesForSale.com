import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from '@/components/SmartLink';
import { buyerSources, site } from '@/lib/site';
import { metadataFor, pageGraph, StructuredData } from '@/lib/seo';
import { InquiryForm } from '@/components/InquiryForm';
import { Breadcrumb, ReviewedBy } from '@/components/PageMeta';
import { GuideFindings } from '@/components/GuideFindings';
import { originPages } from '@/lib/origin/pages';
import { ORIGIN_HUB_PATH, fmtSignal, marketByKey, marketPath, marketSignals, opportunityScore, publishedMarkets, researchAsOf, sourceById } from '@/lib/origin/data';
import { OriginScore, OriginCta, OriginBuyingPowerBlock, originCopy, defaultCopy } from '@/components/OriginBits';

export const dynamicParams = false;
export function generateStaticParams() { const pages = originPages(); return publishedMarkets().filter(m => pages[m.key]).map(m => ({ market: m.key })); }
const load = (key: string) => { const m = marketByKey(key), d = originPages()[key]; return m && d && m.status === 'published' ? { m, d } : null; };

export async function generateMetadata({ params }: { params: Promise<{ market: string }> }): Promise<Metadata> {
  const { market } = await params; const x = load(market);
  return x ? metadataFor(marketPath(market), x.d.guide.title, x.d.guide.description, { article: true }) : {};
}

export default async function OriginMarketPage({ params }: { params: Promise<{ market: string }> }) {
  const { market } = await params; const x = load(market); if (!x) notFound();
  const { m, d } = x, g = d.guide, path = marketPath(m);
  const trail = [{ name: 'Home', path: '/' }, { name: 'Origin Hub', path: ORIGIN_HUB_PATH }, { name: m.name, path }];
  const faqs = d.faqs.map((f, i) => ({ id: `faq-${i + 1}`, ...f }));
  const sig = [...marketSignals(m.key), ...(m.parent ? marketSignals(m.parent) : [])], score = opportunityScore(m.key, researchAsOf());
  const topic = g.title.split(':')[0], copy = originCopy[m.key] ?? defaultCopy;
  return <>
    <StructuredData data={pageGraph({ path, name: g.title, description: g.description, trail, kind: 'article', sourceKeys: g.sourceKeys, faqs })} />
    <div className="wrap page-header"><Breadcrumb trail={trail} /><span className="eyebrow">THE ORIGIN HUB / {g.eyebrow.toUpperCase()}</span><h1>{g.title}</h1><p className="page-deck">{g.description}</p><ReviewedBy path={path} /><Link className="button" href="#buying-power">{copy.label} <span aria-hidden="true">↗︎</span></Link></div>
    <div className="wrap article-layout"><article>
      <section className="quick-answer" aria-labelledby="quick-answer"><h2 id="quick-answer">Quick answer: {topic}</h2><p>{g.decision}</p></section>
      {sig.length > 0 && <section className="origin-signals" aria-labelledby="signals-heading"><div className="article-mark">MARKET SIGNALS</div><h2 id="signals-heading">What the published data says</h2><ul>{sig.map(s => { const src = sourceById(s.sourceId); return <li key={s.metric}><b>{fmtSignal(s)}</b> <span>{s.label}, {s.period}.</span> {src && <a href={src.url} target="_blank" rel="noopener noreferrer">{src.publisher} ↗︎</a>}</li>; })}</ul><OriginScore s={score} /></section>}
      {d.findings && <GuideFindings f={d.findings} />}
      <OriginBuyingPowerBlock origin={m.key} />
      <div className="article-mark">01 — THE FRAMEWORK</div><h2>{d.detail.headline}</h2><p>{d.detail.intro}</p>
      <div className="article-mark">02 — WHAT TO CHECK</div><h2>Three checks before you buy from {m.name}</h2><div className="checklist">{g.checks.map((c, i) => <div key={c}><span>0{i + 1}</span><p>{c}</p></div>)}</div>
      {d.detail.sections.map((s, i) => <section className="property-detail" key={s.heading}><div className="article-mark">0{i + 3} — BUYER DECISION</div><h2>{s.heading}</h2><p>{s.text}</p><ul>{s.checks.map(c => <li key={c}>{c}</li>)}</ul></section>)}
      <section className="decision-matrix"><span className="eyebrow">THE BUYER SCORECARD</span><h2>{d.matrix.heading}</h2><p>{d.matrix.intro}</p><div className="table-scroll"><table><thead><tr><th>Compare</th><th>Ask for</th><th>Why it matters</th></tr></thead><tbody>{d.matrix.rows.map(([a, b, c]) => <tr key={a}><th scope="row">{a}</th><td>{b}</td><td>{c}</td></tr>)}</tbody></table></div></section>
      <OriginCta kind="area" />
      <section className="search-faq" aria-labelledby="faq-heading"><span className="eyebrow">BUYER QUESTIONS</span><h2 id="faq-heading">Buyer questions: buying from {m.name}</h2>{faqs.map(f => <section key={f.id} id={f.id}><h3>{f.question}</h3><p>{f.answer}</p></section>)}</section>
      <section className="property-paths"><span className="eyebrow">CONTINUE THE RESEARCH</span><h2>Related guides for buyers from {m.name}</h2><div className="index-links">{d.detail.related.map(l => <Link key={l.href} href={l.href}><b>{l.label} ↗︎</b></Link>)}</div></section>
      {g.sourceKeys && <div className="sources"><strong>Further reading / primary sources</strong>{sig.map(s => sourceById(s.sourceId)).filter((s, i, a) => s && a.indexOf(s) === i).map(s => <a key={s!.id} href={s!.url} target="_blank" rel="noopener noreferrer">{s!.publisher}: {s!.title} ({s!.publishedOn}) ↗︎</a>)}{g.sourceKeys.map(k => <a key={k} href={buyerSources[k].url} target="_blank" rel="noopener noreferrer">{buyerSources[k].label} ↗︎</a>)}</div>}
    </article><aside><div className="aside-card"><span className="eyebrow">YOUR SHORTLIST</span><h3>Buying from {m.name}?</h3><p>{d.detail.brief}</p><Link className="button" href="#buying-power">{copy.label} ↗︎</Link></div><div className="aside-link"><strong>MORE FROM THE ORIGIN HUB</strong><Link href={ORIGIN_HUB_PATH}>Where Miami buyers come from ↗︎</Link>{publishedMarkets().filter(x => x.key !== m.key).map(x => <Link key={x.key} href={marketPath(x)}>Buying from {x.name} ↗︎</Link>)}</div></aside></div>
    <div className="wrap disclosure">{site.disclosure}</div>
    <InquiryForm intent={g.intent} origin={m.key} heading={`Buying from ${m.name}? Tell us the home you need.`} />
  </>;
}
