import type { Metadata } from 'next';
import Link from 'next/link';
import { guideBySlug } from '@/lib/content';

// Need tag -> buyer guides that go deeper on that need.
const tagGuides: Record<string, string[]> = {
  'walkable-financial-core': ['brickell-core', 'primary-residence-brickell', 'brickell-condo-pet-rules'],
  'waterfront-bay-views': ['waterfront-vs-inland-brickell', 'waterfront-condos', 'brickell-key-vs-brickell'],
  'high-floor-views': ['high-rise-residences', 'penthouses'],
  'family-friendly': ['primary-residence-brickell', 'brickell-condo-pet-rules', 'brickell-key-vs-brickell'],
  'first-time-buyer': ['buying-a-home-in-brickell', 'where-to-find-brickell-condos', 'brickell-condo-mortgage-requirements'],
  'investor-interest': ['investment-properties-brickell', 'brickell-condo-rental-restrictions', 'foreign-buyers'],
  'second-home-lock-and-leave': ['second-home-brickell', 'foreign-buyers', 'condo-insurance'],
  'pre-construction': ['pre-construction-buying-process', 'new-construction-vs-resale', 'pre-construction'],
  'newly-built': ['new-construction-vs-resale', 'pre-construction-buying-process'],
  'branded-residences': ['condo-vs-branded-residence', 'branded-residences'],
  'luxury-1m-plus': ['luxury-condos', 'condo-vs-branded-residence', 'cash-vs-financing-brickell-condo'],
  'ultra-prime-5m-plus': ['penthouses', 'condo-vs-branded-residence'],
  'penthouse-level': ['penthouses', 'high-rise-residences'],
  'entry-under-500k': ['brickell-condos-under-1m', 'where-to-find-brickell-condos', 'brickell-condo-mortgage-requirements'],
  'close-to-work': ['brickell-core', 'brickell-vs-downtown-miami'],
  'full-service-amenities': ['hoa-fees', 'condo-vs-branded-residence'],
  'house-with-yard': ['buying-a-home-in-brickell', 'property-taxes']
};
import { notFound } from 'next/navigation';
import { metadataFor, pageGraph, StructuredData } from '@/lib/seo';
import { Breadcrumb } from '@/components/PageMeta';
import { InquiryForm } from '@/components/InquiryForm';
import { TagChip } from '@/components/TagChip';
import { areas, floorBands, layout, notice, priceRange, sqftRange } from '@/lib/market-segments';
import { profileTypes, snapshotDate } from '@/lib/market-examples';
import { profilePath, profileScore, snapshotLabel } from '@/lib/profiles';
import { profilesForTag, publishedTags, tagBySlug, tagPath } from '@/lib/tags';
import { areaInfo, areaPath, publishedAreas } from '@/lib/areas';

export function generateStaticParams() { return publishedTags().map(t => ({ tag: t.slug })); }
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ tag: string }> }): Promise<Metadata> {
  const { tag } = await params; const t = tagBySlug(tag);
  return t ? metadataFor(tagPath(t), t.title, t.description) : {};
}

export default async function TagPage({ params }: { params: Promise<{ tag: string }> }) {
  const { tag } = await params; const t = tagBySlug(tag);
  if (!t || !publishedTags().includes(t)) notFound();
  const path = tagPath(t);
  const list = profilesForTag(t).sort((a, b) => a.priceMin - b.priceMin);
  const trail = [{ name: 'Home', path: '/' }, { name: 'Homes by budget', path: '/homes/' }, { name: t.label, path }];
  const low = list[0], high = list[list.length - 1];
  const others = publishedTags().filter(o => o.slug !== t.slug);
  const areasWith = publishedAreas().filter(a => list.some(x => x.area === a));
  return <>
    <StructuredData data={pageGraph({ path, name: t.h1, description: t.description, trail, faqs: t.faqs })} />
    <div className="wrap page-header">
      <Breadcrumb trail={trail} />
      <span className="eyebrow">BRICKELL / {t.group.toUpperCase()} / {t.label.toUpperCase()}</span>
      <h1>{t.h1}</h1>
      <p className="page-deck">{list.length} typical profiles from {priceRange(low).split('–')[0]} to {priceRange(high).split('–')[1]}. {t.meaning}</p>
      <Link className="button" href="#inquiry">{t.cta} <span aria-hidden="true">↗</span></Link>
      <p className="reviewed">Profiles banded from the public Miami market, <time dateTime={snapshotDate}>{snapshotLabel}</time>. Not specific homes.</p>
    </div>
    <div className="wrap article-layout">
      <article>
        <section className="quick-answer" aria-labelledby="quick-answer"><h2 id="quick-answer">Quick answer: {t.label.toLowerCase()} prices</h2><p>{t.faqs[0].answer}</p></section>
        <div className="article-mark">01 — WHAT IT MEANS</div>
        <h2>What “{t.label.toLowerCase()}” means for these homes</h2>
        <p>{t.meaning}</p>
        <div className="article-mark">02 — WHAT TO VERIFY</div>
        <h2>What to verify before buying: {t.label.toLowerCase()}</h2>
        <div className="checklist">{t.verify.map((v, i) => <div key={v.text}><span>0{i + 1}</span><p>{v.text}{v.href && <> <Link href={v.href}>Read the guide ↗</Link></>}</p></div>)}</div>
        {(tagGuides[t.slug] ?? []).length > 0 && <><h2>Buyer guides for {t.label.toLowerCase()}</h2><div className="index-links pf-links">{tagGuides[t.slug].map(s => guideBySlug[s] && <Link key={s} href={`/${s}/`}><b>{guideBySlug[s].title} ↗</b></Link>)}</div></>}
        <section className="search-faq" aria-labelledby="faq-heading">
          <span className="eyebrow">{t.label.toUpperCase()} / QUESTIONS</span>
          <h2 id="faq-heading">{t.label} questions</h2>
          {t.faqs.map(f => <section key={f.id} id={f.id}><h3>{f.question}</h3><p>{f.answer}</p></section>)}
        </section>
        <div className="sources"><strong>About these profiles</strong><p>{notice} Tags are derived from each profile’s area, type, floor band, size, bedrooms, price band and typical use; they are not building rules or guarantees.</p></div>
      </article>
      <aside><div className="aside-card"><span className="eyebrow">{t.label.toUpperCase()}</span><h3>{t.cta}.</h3><p>Tell us your budget range and timing; we send you the options that match.</p><Link className="button" href="#inquiry">{t.cta} ↗</Link></div><div className="aside-link"><strong>OTHER NEEDS</strong>{others.map(o => <Link key={o.slug} href={tagPath(o)}>{o.label} ↗</Link>)}</div></aside>
    </div>
    <section className="wrap section pf-related" aria-labelledby="profiles-heading">
      <span className="eyebrow">{list.length} TYPICAL PROFILES</span>
      <h2 id="profiles-heading" className="lm-h">{t.label} profiles by price band</h2>
      {areasWith.length > 0 && <p className="tag-row"><b>Where to find this:</b> {areasWith.map(a => <Link key={a} className="tag-chip" href={areaPath(a)}>{areaInfo[a].name}</Link>)}</p>}
      <ul className="hm-grid">{list.map(x => { const s = profileScore(x); return <li key={x.code}><Link className="hm-card" href={profilePath(x)}>
        <span className="hm-code">{x.code} · {profileTypes[x.type].label} · {areas[x.area].label}</span>
        <strong>{x.headline}</strong>
        <b className="hm-price">{priceRange(x)}</b>
        <span className="hm-facts">{layout(x)} · {floorBands[x.floorBand].label} · {sqftRange(x)}</span>
        <span className="pf-badge">Profile Score {s.overall}/100 · {s.label}</span>
        <span className="hm-cta">See full profile ↗</span>
      </Link></li>; })}</ul>
      <p className="tag-row">Browse other needs: {others.map(o => <TagChip key={o.slug} slug={o.slug} label={o.label} href={tagPath(o)} from={`tag-${t.slug}`} />)}</p>
    </section>
    <InquiryForm intent={`tag-${t.slug}`} matchTags={[t.slug]} message={`Needs: ${t.label}.`} heading={`${t.cta}.`} description="Tell us your budget range, home type, floor and timing. We match your needs with available options and introduce qualified buyers to a licensed Florida real estate professional." submitLabel={t.cta} />
  </>;
}
