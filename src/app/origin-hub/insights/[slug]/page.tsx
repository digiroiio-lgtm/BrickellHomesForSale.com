import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from '@/components/SmartLink';
import { site } from '@/lib/site';
import { metadataFor, pageGraph, StructuredData } from '@/lib/seo';
import { InquiryForm } from '@/components/InquiryForm';
import { Breadcrumb, ReviewedBy } from '@/components/PageMeta';
import { OriginCta, OriginBuyingPowerBlock } from '@/components/OriginBits';
import { ORIGIN_HUB_PATH, marketByKey, marketPath, sourceById } from '@/lib/origin/data';
import { articlePath, publishedArticles } from '@/lib/origin/articles';

// Original insight articles from the Origin Hub research workflow; only merged articles with status "published" render.
export const dynamicParams = false;
export function generateStaticParams() { return publishedArticles().map(a => ({ slug: a.slug })); }
const load = (slug: string) => publishedArticles().find(a => a.slug === slug);
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params; const a = load(slug);
  return a ? metadataFor(articlePath(a), a.title, a.description, { article: true }) : {};
}
export default async function OriginInsight({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const a = load(slug); if (!a) notFound();
  const m = marketByKey(a.market), path = articlePath(a);
  const trail = [{ name: 'Home', path: '/' }, { name: 'Origin Hub', path: ORIGIN_HUB_PATH }, ...(m && m.status === 'published' ? [{ name: m.name, path: marketPath(m) }] : []), { name: a.title, path }];
  const faqs = a.faqs.map((f, i) => ({ id: `faq-${i + 1}`, ...f }));
  const srcs = a.sourceIds.map(sourceById).filter(s => !!s);
  return <>
    <StructuredData data={pageGraph({ path, name: a.title, description: a.description, trail, kind: 'article', faqs })} />
    <div className="wrap page-header"><Breadcrumb trail={trail} /><span className="eyebrow">THE ORIGIN HUB / INSIGHT</span><h1>{a.title}</h1><p className="page-deck">{a.description}</p><ReviewedBy path={path} /></div>
    <div className="wrap article-layout"><article>
      <p>{a.intro}</p>
      {a.sections.map((s, i) => <section key={s.heading}><h2>{s.heading}</h2><p>{s.text}</p>{i === 1 && <OriginBuyingPowerBlock origin={a.market} />}</section>)}
      {faqs.length > 0 && <section className="search-faq" aria-labelledby="faq-heading"><h2 id="faq-heading">Buyer questions</h2>{faqs.map(f => <section key={f.id} id={f.id}><h3>{f.question}</h3><p>{f.answer}</p></section>)}</section>}
      {a.related.length > 0 && <section className="property-paths"><h2>Continue the research</h2><div className="index-links">{a.related.map(l => <Link key={l.href} href={l.href}><b>{l.label} ↗︎</b></Link>)}</div></section>}
      {srcs.length > 0 && <div className="sources"><strong>Sources</strong>{srcs.map(s => <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer">{s.publisher}: {s.title} ({s.publishedOn}) ↗︎</a>)}</div>}
      <OriginCta kind="match" />
    </article></div>
    <div className="wrap disclosure">{site.disclosure}</div>
    <InquiryForm intent={`origin-insight-${a.market}`} origin={m?.key} />
  </>;
}
