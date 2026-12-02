import type { Metadata } from 'next';
import { metadataFor, pageGraph, StructuredData } from '@/lib/seo';
import { Breadcrumb } from '@/components/PageMeta';
import { MarketExamples } from '@/components/MarketExamples';
import { homesLive } from '@/lib/homes';
import { HomeMatcher } from '@/components/HomeMatcher';
import { notice, publishedSegments, segmentPath, segmentTitle } from '@/lib/market-segments';

const path = '/homes/';
const title = 'Brickell & Miami Condos and Homes for Sale by Budget';
const description = 'Brickell and Miami condos and homes for sale by budget: match your needs to scored typical profiles, neighbourhood pages and market segments.';
const trail = [{ name: 'Home', path: '/' }, { name: 'Homes by budget', path }];
const segments = publishedSegments();

// Indexable when segments or typical budget profiles exist; an empty page is not a useful search result.
export const metadata: Metadata = { ...metadataFor(path, title, description), ...(homesLive() ? {} : { robots: { index: false, follow: true } }) };

export default function HomesPage() {
  return <>
    <StructuredData data={pageGraph({ path, name: title, description, trail, kind: segments.length ? 'collection' : 'page', items: segments.map(s => ({ name: segmentTitle(s), path: segmentPath(s) })) })} />
    <div className="wrap page-header">
      <Breadcrumb trail={trail} />
      <span className="eyebrow">BRICKELL / MARKET SEGMENTS</span>
      <h1>Brickell and Miami Condos and Homes for Sale, <em>Matched to Your Budget</em></h1>
      <p className="page-deck">Choose the area, layout, floor and price range that fit you. Market segments summarise at least three comparable options; typical profiles show what a budget usually buys. Neither is a specific home. If one fits, ask for the options that match you.</p>
    </div>
    {segments.length > 0 && <section className="wrap section hm-section" aria-label="Segment matcher">
      <HomeMatcher segments={segments} />
      <p className="micro">{notice}</p>
    </section>}
    <MarketExamples segmentsLive={segments.length > 0} />
  </>;
}
