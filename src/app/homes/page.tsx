import type { Metadata } from 'next';
import { metadataFor, pageGraph, StructuredData } from '@/lib/seo';
import { Breadcrumb } from '@/components/PageMeta';
import { MarketExamples } from '@/components/MarketExamples';
import { homesLive } from '@/lib/homes';
import { HomeMatcher } from '@/components/HomeMatcher';
import { SegmentList } from '@/components/SegmentList';
import { QuickRequest } from '@/components/QuickRequest';
import { isBrickellArea, notice, priceRange, publishedSegments, segmentPath, segmentTitle } from '@/lib/market-segments';
import { marketExamples } from '@/lib/market-examples';
import { publishedAreas } from '@/lib/areas';
import { publishedTags } from '@/lib/tags';

const path = '/homes/';
const title = 'Brickell & Greater Miami Condos & Homes by Budget';
const description = 'Brickell and Greater Miami condos and homes for sale by budget: match your needs to scored typical profiles, neighbourhood pages and market segments.';
const trail = [{ name: 'Home', path: '/' }, { name: 'Homes by budget', path }];
const segments = publishedSegments();
const sorted = [...marketExamples].sort((a, b) => a.priceMin - b.priceMin);
const brickell = sorted.filter(x => isBrickellArea(x.area));
const faqs = [
  { id: 'hub-faq-what', question: 'What is a typical profile?', answer: `A banded summary of what a budget usually buys in one area: home type, layout, floor band, size band and price band. There are ${marketExamples.length} profiles across ${publishedAreas().length} neighbourhood pages, from ${priceRange(sorted[0]).split('–')[0]} to ${priceRange(sorted[sorted.length - 1]).split('–')[1]}. None is a specific home.` },
  { id: 'hub-faq-brickell', question: 'How much does a home in Brickell cost?', answer: `Across ${brickell.length} Brickell profiles, prices run from ${priceRange(brickell[0]).split('–')[0]} to ${priceRange(brickell[brickell.length - 1]).split('–')[1]} at the top of the market. Filter by budget above to see what each range buys.` },
  { id: 'hub-faq-rank', question: 'How are profiles ranked on this page?', answer: 'With no budget or need chosen, they are listed by price. Once you pick a budget or needs, they are ranked by your match %: 50% the needs a profile meets, 30% budget fit and 20% its Profile Score.' },
  { id: 'hub-faq-needs', question: 'Can I browse by need instead of budget?', answer: `Yes. ${publishedTags().length} need pages, such as walkable, near the water or room for a family, list every profile that meets that need with its price band.` },
  { id: 'hub-faq-next', question: 'How do I get real options that match?', answer: 'Send your needs and budget with the form on this page. Qualified buyers are introduced to a licensed Florida real estate professional, who shares matching options one-to-one.' }
];

// Indexable when segments or typical budget profiles exist; an empty page is not a useful search result.
export const metadata: Metadata = { ...metadataFor(path, title, description), ...(homesLive() ? {} : { robots: { index: false, follow: true } }) };

export default function HomesPage() {
  return <>
    <StructuredData data={pageGraph({ path, name: title, description, trail, kind: segments.length ? 'collection' : 'page', faqs, items: segments.map(s => ({ name: segmentTitle(s), path: segmentPath(s) })) })} />
    <div className="wrap page-header">
      <Breadcrumb trail={trail} />
      <span className="eyebrow">BRICKELL / MARKET SEGMENTS</span>
      <h1>Brickell and Greater Miami Condos and Homes for Sale, <em>Matched to Your Budget</em></h1>
      <p className="page-deck">Choose the area, layout, floor and price range that fit you. Market segments summarise at least three comparable options; typical profiles show what a budget usually buys. Neither is a specific home. If one fits, ask for the options that match you.</p>
    </div>
    <SegmentList />
    <QuickRequest intent="homes-quick" heading="Tell us your budget. We send you matching homes privately." cta="Send me matching homes" />
    {segments.length > 0 && <section className="wrap section hm-section" aria-label="Segment matcher">
      <HomeMatcher segments={segments} />
      <p className="micro">{notice}</p>
    </section>}
    <MarketExamples segmentsLive={segments.length > 0} />
    <section className="wrap section search-faq" aria-labelledby="hub-faq-heading">
      <span className="eyebrow">HOMES BY BUDGET / QUESTIONS</span>
      <h2 id="hub-faq-heading">Questions about homes by budget</h2>
      {faqs.map(f => <section key={f.id} id={f.id}><h3>{f.question}</h3><p>{f.answer}</p></section>)}
    </section>
  </>;
}
