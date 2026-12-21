import type { Metadata } from 'next';
import { areaIdentity } from '@/lib/area-identity';
import Link from '@/components/SmartLink';
import { notFound } from 'next/navigation';
import { metadataFor, pageGraph, StructuredData } from '@/lib/seo';
import { Breadcrumb } from '@/components/PageMeta';
import { InquiryForm } from '@/components/InquiryForm';
import { TagChip } from '@/components/TagChip';
import { areas, isBrickellArea, notice, priceRange } from '@/lib/market-segments';
import { snapshotDate } from '@/lib/market-examples';
import { budgetBand, profilePath, profileScore, profileTitle, snapshotLabel, railItem } from '@/lib/profiles';
import { areaEditorial } from '@/lib/area-editorial';
import { LifestyleIntelligenceSection } from '@/components/lifestyle/LifestyleIntelligenceSection';
import { areaLifestyle } from '@/lib/lifestyle/data';
import { lifestyleGraph } from '@/lib/lifestyle/schema';
import { AreaBanner } from '@/components/AreaBanner';
import { ProfileRail } from '@/components/ProfileRail';
import { areaBanners } from '@/lib/area-banners';
import { buildingPath, buildingsInArea } from '@/lib/buildings';
import { guideBySlug } from '@/lib/content';
import type { AreaKey } from '@/lib/market-segments';

// Neighbourhood -> comparison and how-to guides that fit buying there.
const areaGuides: Partial<Record<AreaKey, string[]>> = {
  core: ['brickell-vs-downtown-miami', 'where-to-find-brickell-condos', 'brickell-condo-rental-restrictions'],
  bay: ['waterfront-vs-inland-brickell', 'brickell-avenue', 'brickell-condo-special-assessments'],
  south: ['waterfront-vs-inland-brickell', 'primary-residence-brickell', 'brickell-condo-pet-rules'],
  river: ['brickell-vs-downtown-miami', 'new-construction-vs-resale'],
  key: ['brickell-key-vs-brickell', 'waterfront-vs-inland-brickell', 'second-home-brickell'],
  roads: ['buying-a-home-in-brickell', 'primary-residence-brickell'],
  grove: ['coral-gables-vs-coconut-grove', 'buying-a-house-near-brickell', 'primary-residence-brickell'],
  gables: ['coral-gables-vs-coconut-grove', 'buying-a-house-near-brickell', 'property-taxes'],
  beach: ['brickell-vs-miami-beach', 'second-home-brickell', 'investment-properties-brickell', 'brickell-condo-rental-restrictions'],
  sunny: ['second-home-brickell', 'condo-insurance'],
  aventura: ['second-home-brickell', 'brickell-condo-special-assessments'],
  keyb: ['second-home-brickell', 'condo-insurance'],
  edgewater: ['new-construction-vs-resale', 'investment-properties-brickell'],
  wynwood: ['miami-neighbourhoods-for-arts-and-culture', 'buying-a-house-near-brickell', 'investment-properties-brickell'],
  midtown: ['miami-neighbourhoods-for-arts-and-culture', 'new-construction-vs-resale', 'investment-properties-brickell'],
  sobe: ['brickell-vs-miami-beach', 'miami-neighbourhoods-for-arts-and-culture', 'brickell-condo-rental-restrictions'],
  doral: ['living-near-miami-international-airport', 'buying-a-house-near-brickell'],
  shores: ['buying-a-house-near-brickell', 'miami-flood-zones-by-neighbourhood'],
  lakes: ['buying-a-house-near-brickell', 'living-near-miami-international-airport'],
  hallandale: ['living-near-miami-international-airport', 'second-home-brickell'],
  hollywood: ['living-near-miami-international-airport', 'second-home-brickell'],
  downtown: ['brickell-vs-downtown-miami', 'living-near-miami-international-airport']
};
import { publishedTags, tagPath } from '@/lib/tags';
import { CAR_FREE_GUIDE, CAR_FREE_PATH, carFreeArea, carFreeAreas, describeBand } from '@/lib/research/car-free';
import { areaBySlug, areaDescription, areaDisplay, areaFaqs, areaH1, areaInfo, areaPath, areaStats, areaTitle, publishedAreas } from '@/lib/areas';
import { CTA } from '@/lib/cta';

export function generateStaticParams() { return publishedAreas().map(a => ({ area: areaInfo[a].slug })); }
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ area: string }> }): Promise<Metadata> {
  const { area } = await params; const a = areaBySlug(area);
  return a ? metadataFor(areaPath(a), areaTitle(a), areaDescription(a)) : {};
}

export default async function AreaPage({ params }: { params: Promise<{ area: string }> }) {
  const { area } = await params; const a = areaBySlug(area);
  if (!a || !publishedAreas().includes(a)) notFound();
  const info = areaInfo[a];
  const path = areaPath(a);
  const s = areaStats(a);
  const faqs = areaFaqs(a);
  const trail = [{ name: 'Home', path: '/' }, { name: 'Homes by budget', path: '/homes/' }, { name: areaDisplay(a), path }];
  const tagsHere = publishedTags().filter(t => s.list.some(t.test)).map(t => ({ t, n: s.list.filter(t.test).length })).sort((p, q) => q.n - p.n);
  const others = publishedAreas().filter(o => o !== a);
  const ed = areaEditorial[a];
  const cf = carFreeArea(a);
  const bands = ([['under-1m', 'Under $1M'], ['1m-2m', '$1M to $2M'], ['2m-plus', 'Above $2M']] as const)
    .map(([k, label]) => { const list = s.list.filter(x => budgetBand(x) === k); return { k, label, list, best: [...list].sort((p, q) => profileScore(q).overall - profileScore(p).overall)[0] }; })
    .filter(b => b.list.length);
  const life = areaLifestyle(a);
  // Search intent often names the home type ("townhomes for sale in ..."), so the page also groups profiles by type.
  const typeGroups = ([['condo', 'Condos and apartments', (t: string) => t !== 'townhouse' && t !== 'single-family'], ['townhouse', 'Townhouses', (t: string) => t === 'townhouse'], ['house', 'Single-family houses', (t: string) => t === 'single-family']] as const)
    .map(([k, label, test]) => ({ k, label, list: s.list.filter(x => test(x.type)).sort((p, q) => p.priceMin - q.priceMin) }))
    .filter(g => g.list.length);
  return <>
    <StructuredData data={pageGraph({ path, name: areaH1(a), description: areaDescription(a), trail, faqs })} />
    {life && <StructuredData data={lifestyleGraph(path, areaDisplay(a), life.points, life.cards)} />}
    {areaBanners[a] && <AreaBanner b={areaBanners[a]!} />}
    <div className="wrap page-header">
      <Breadcrumb trail={trail} />
      <span className="eyebrow">MIAMI NEIGHBOURHOODS / {info.name.toUpperCase()}</span>
      <h1>{areaH1(a)}</h1>
      <p className="area-identity"><span>Lifestyle identity</span> <span className="ai-pair"><b>{areaIdentity[a].identity}</b> · {areaIdentity[a].value}</span></p>
      <p className="page-deck">{s.list.length} typical profiles from {s.range}, each with a Profile Score.</p>
      <p className="reviewed">Profiles banded from the public Miami market, <time dateTime={snapshotDate}>{snapshotLabel}</time>. Not specific homes.</p>
    </div>
    <section className="wrap section pf-related pf-first" aria-labelledby="profiles-heading">
      <span className="eyebrow">{s.list.length} TYPICAL PROFILES</span>
      <h2 id="profiles-heading" className="lm-h">{areaDisplay(a)} condos and homes ranked by Profile Score</h2>
      <ProfileRail items={s.list.map(railItem)} ariaLabel={`${areaDisplay(a)} profiles, highest Profile Score first`} />
      <p className="tag-row"><b>Other neighbourhoods:</b> {others.map(o => <Link key={o} className="tag-chip" href={areaPath(o)}>{areaInfo[o].name}</Link>)}</p>
    </section>
    <div className="wrap article-layout">
      <article>
        <p className="pf-intro">{info.intro}</p>
        <section className="quick-answer" aria-labelledby="quick-answer"><h2 id="quick-answer">Quick answer: prices in {areaDisplay(a)}</h2><p>{faqs[0].answer} {s.houses.length ? faqs[1].answer : ''}</p></section>
        <div className="article-mark">01 — AT A GLANCE</div>
        <div className="lm-card lm-table"><table><tbody>
          <tr><th scope="row">Typical profiles</th><td>{s.list.length}</td></tr>
          <tr><th scope="row">Price range</th><td>{s.range}</td></tr>
          {s.condos.length > 0 && <tr><th scope="row">Condos</th><td>{s.condos.length} · {s.condoRange}</td></tr>}
          {s.houses.length > 0 && <tr><th scope="row">Houses</th><td>{s.houses.length} · {s.houseRange}</td></tr>}
          {tagsHere.length > 0 && <tr><th scope="row">Common needs</th><td>{tagsHere.slice(0, 4).map(({ t }) => t.label).join(', ')}</td></tr>}
        </tbody></table></div>
        {ed && <><div className="article-mark">02 — LIVING HERE</div>
        <h2>Daily life in {areaDisplay(a)}</h2>
        <p>{ed.living}</p>
        <h3>Who it suits</h3><p>{ed.fits}</p>
        <h3>Getting to Brickell</h3><p>{ed.access}</p>
        <h3>What to check before buying</h3><p>{ed.check}</p></>}
        <div className="article-mark">{ed ? '03' : '02'} — BY BUDGET</div>
        <h2>{areaDisplay(a)} by budget band</h2>
        <div className="lm-card lm-table"><table><thead><tr><th scope="col">Budget</th><th scope="col">Profiles</th><th scope="col">Highest Profile Score</th></tr></thead><tbody>
          {bands.map(b => <tr key={b.k}><th scope="row">{b.label}</th><td>{b.list.length} · {priceRange(b.list[0]).split('–')[0]}–{priceRange(b.list[b.list.length - 1]).split('–')[1]}</td><td><Link href={profilePath(b.best)}>{profileTitle(b.best)} · {profileScore(b.best).overall}/100</Link></td></tr>)}
        </tbody></table></div>
        {typeGroups.length > 1 && <><h2>{typeGroups.map(g => g.label.toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' and $1').replace(/^./, c => c.toUpperCase())} for sale in {areaDisplay(a)}</h2>
        {typeGroups.map(g => <section key={g.k} aria-labelledby={`type-${g.k}`}><h3 id={`type-${g.k}`}>{g.label} in {areaDisplay(a)}: {g.list.length} {g.list.length === 1 ? 'profile' : 'profiles'}, {priceRange(g.list[0]).split('–')[0]}–{priceRange(g.list[g.list.length - 1]).split('–')[1]}</h3>
          <ul className="pf-link-list">{g.list.map(x => <li key={x.code}><Link href={profilePath(x)}>{profileTitle(x).split(' | ')[0]}</Link><span>{priceRange(x)}</span></li>)}</ul></section>)}</>}
        {cf && <p className="cf-area-line">Car-Free Living Index: <b>{cf.index}/100</b> ({describeBand(cf.index).toLowerCase()}), rank {cf.rank} of {carFreeAreas().length} Miami areas, from routed walk times to rail and daily needs. <Link href={CAR_FREE_PATH}>See the ranking ↗︎</Link>{isBrickellArea(a) && <> · <Link href={`/${CAR_FREE_GUIDE}/`}>Living in Brickell without a car ↗︎</Link></>}</p>}
        {(areaGuides[a] ?? []).length > 0 && <><h2>Guides for buying in {areaDisplay(a)}</h2>
        <div className="index-links pf-links">{areaGuides[a]!.map(g => guideBySlug[g] && <Link key={g} href={`/${g}/`}><b>{guideBySlug[g].title} ↗︎</b></Link>)}</div></>}
        {buildingsInArea(a).length > 0 && <><h2>Building notebooks in {areaDisplay(a)}</h2>
        <p>Source-linked notes and document questions for towers in this area. They are research notes, not listings.</p>
        <div className="index-links pf-links">{buildingsInArea(a).map(b => <Link key={b.slug} href={buildingPath(b)}><b>{b.name} ↗︎</b></Link>)}</div></>}
        {tagsHere.length > 0 && <p className="tag-row"><b>Needs met here:</b> {tagsHere.map(({ t }) => <TagChip key={t.slug} slug={t.slug} label={t.label} href={tagPath(t)} from={`area-${info.slug}`} />)}</p>}
        <section className="search-faq" aria-labelledby="faq-heading">
          <span className="eyebrow">{info.name.toUpperCase()} / QUESTIONS</span>
          <h2 id="faq-heading">Questions about buying in {areaDisplay(a)}</h2>
          {faqs.map(f => <section key={f.id} id={f.id}><h3>{f.question}</h3><p>{f.answer}</p></section>)}
        </section>
        <div className="sources"><strong>About these profiles</strong><p>{notice} Neighbourhood labels are broad areas, not legal boundaries.</p></div>
      </article>
      <aside><div className="aside-card"><span className="eyebrow">{info.name.toUpperCase()}</span><h3>Looking in {info.name}?</h3><p>Tell us your budget range, home type and timing; we send you the options that match.</p><Link className="button" href="#inquiry">{CTA.agent}</Link></div><div className="aside-link"><strong>KEEP EXPLORING</strong>{info.guide && <Link href={info.guide.href}>{info.guide.label} ↗︎</Link>}<Link href="/homes/">All profiles and matches ↗︎</Link>{others.slice(0, 5).map(o => <Link key={o} href={areaPath(o)}>{areaInfo[o].name} ↗︎</Link>)}</div></aside>
    </div>
    {life && <LifestyleIntelligenceSection id="neighborhood-intelligence" eyebrow={`${info.name.toUpperCase()} / LIFESTYLE`} title="Neighborhood Intelligence"
      subtitle={`Discover the places, energy, and everyday essentials that shape life in ${areaDisplay(a)}.`} topLabel="Top lifestyle factors"
      cards={life.featured} more={life.more} moreLabel="More lifestyle factors"
      themes={life.themes} themesIntro={`Twelve ways to live in ${areaDisplay(a)}, each scored from the places within reach. “Stands out” means above the median of all neighbourhoods on this site.`} panelTitle={`Why ${areaDisplay(a)} stands out`}
      measuredFrom={`Measured from ${life.points.length} public reference point${life.points.length > 1 ? 's' : ''} in ${areaDisplay(a)} (${life.points.map(p => p.name).join('; ')}); ranges cover all of them.`} />}
    <InquiryForm intent={`area-${info.slug}`} building={areas[a].label} message={`I am looking in ${info.name}.`} heading={`Send me ${info.name} options.`} description={`Tell us your budget range, home type, floor and timing for ${info.name}. Qualified buyers are introduced to a licensed Florida real estate professional.`} submitLabel={CTA.agent} />
  </>;
}
