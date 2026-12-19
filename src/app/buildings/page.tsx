import type { Metadata } from 'next';
import Link from '@/components/SmartLink';
import { buildings, buildingAreaKey, buildingPath, type Building } from '@/lib/buildings';
import { areaDisplay, areaPath, areaStats, isAreaPublished, publishedAreas } from '@/lib/areas';
import type { AreaKey } from '@/lib/market-segments';
import { metadataFor, pageGraph, StructuredData } from '@/lib/seo';
import { Breadcrumb, ReviewedBy } from '@/components/PageMeta';
import { InquiryForm } from '@/components/InquiryForm';
import { PageFaq } from '@/components/PageFaq';

export const metadata: Metadata = metadataFor('/buildings/', `Brickell Condo Buildings: ${buildings.length} Guides, Fees & Documents`, `Compare ${buildings.length} Brickell condo buildings by neighbourhood, with typical nearby prices, association fee notes and the documents to ask for before you make an offer.`);

// Group the building notebooks by the neighbourhood used on the typical-profile pages (most popular area first).
function byArea() {
  const order = publishedAreas();
  const groups = new Map<AreaKey, Building[]>();
  for (const b of buildings) {
    const a = buildingAreaKey(b);
    if (!a) continue;
    groups.set(a, [...(groups.get(a) || []), b]);
  }
  const rank = (a: AreaKey) => (order.indexOf(a) + 1) || 999;
  return [...groups.entries()].sort(([a], [b]) => rank(a) - rank(b));
}

export default function Buildings() {
  const groups = byArea();
  const faqs = [
    { id: 'faq-what', question: 'What is in a Brickell building notebook?', answer: `Each of the ${buildings.length} notebooks collects general facts from the linked project or developer source, the residence type, the neighbourhood and the questions to bring to a viewing. Typical prices come from the neighbourhood profiles, not from the building.` },
    { id: 'faq-listings', question: 'Do the building pages show units for sale?', answer: 'No. They are editorial notebooks without live listings, unit availability or asking prices. A specific residence is checked only after an inquiry, against current documents.' },
    { id: 'faq-documents', question: 'Which documents should I ask for before an offer?', answer: 'The association budget and reserve study, the milestone inspection report where required, recent board minutes, any special assessments, the rules on rentals and pets, and the insurance summary. The condo buyer questions guide explains each one.' },
    { id: 'faq-choose', question: 'How do I compare two buildings?', answer: 'Start from your route, view and monthly cost limits, then compare reserves, assessments and rental rules side by side. The neighbourhood profile pages give the typical price band each building sits in.' }
  ];
  return <>
    <StructuredData data={pageGraph({ path: '/buildings/', name: 'Brickell residential building guides', description: 'Editorial Brickell residential building profiles with sourced general facts and a document checklist.', trail: [{ name: 'Home', path: '/' }, { name: 'Building guides', path: '/buildings/' }], kind: 'collection', items: buildings.map(b => ({ name: b.name, path: buildingPath(b) })), faqs })} />
    <section className="wrap page-header">
      <Breadcrumb trail={[{ name: 'Home', path: '/' }, { name: 'Building guides', path: '/buildings/' }]} />
      <span className="eyebrow">THE BUILDING INDEX / BRICKELL</span>
      <h1>Know the building.<br /><em>Then the unit.</em></h1>
      <p className="page-deck">{buildings.length} source-linked building notebooks, grouped by neighbourhood, with the questions to bring to a viewing. There are no live unit listings here: each neighbourhood links to its typical prices by budget.</p>
      <nav className="bx-jump" aria-label="Neighbourhoods on this page">{groups.map(([a, list]) => <a key={a} href={`#bx-${a}`}>{areaDisplay(a)} <span>{list.length}</span></a>)}</nav>
      <ReviewedBy path="/buildings/" />
    </section>
    {groups.map(([a, list]) => {
      const s = isAreaPublished(a) ? areaStats(a) : undefined;
      return <section key={a} className="wrap bx-area" aria-labelledby={`bx-${a}`}>
        <div className="bx-head">
          <h2 id={`bx-${a}`}>{areaDisplay(a)}</h2>
          {s && s.list.length > 0 && <p>{s.list.length} typical profiles from {s.range}. <Link className="text-link" href={areaPath(a)}>See {areaDisplay(a)} profiles <span>↗︎</span></Link></p>}
        </div>
        <div className="index-grid bx-grid">{list.map(b => <Link href={buildingPath(b)} key={b.slug}><span>{b.profile} · {b.area}</span><h3>{b.name}</h3><p>{b.summary}</p><b>Read the notebook ↗︎</b></Link>)}</div>
      </section>;
    })}
    <PageFaq items={faqs} eyebrow="BUILDINGS / QUESTIONS" heading="Questions about the building notebooks" />
    <p className="wrap micro">Before an offer, use the <Link href="/brickell-condo-buyer-questions/">Brickell condo buyer questions</Link>, the <Link href="/condo-milestone-inspections-and-reserve-studies/">milestone inspection and reserve study guide</Link> and the <Link href="/brickell-condo-special-assessments/">special assessments guide</Link>.</p>
    <InquiryForm intent="building-index" />
  </>;
}
