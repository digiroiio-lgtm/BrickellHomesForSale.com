import type { Metadata } from 'next';
import { metadataFor, pageGraph, StructuredData } from '@/lib/seo';
import { Breadcrumb } from '@/components/PageMeta';
import { MarketExamples } from '@/components/MarketExamples';
import { homesLive } from '@/lib/homes';
import { HomeMatcher } from '@/components/HomeMatcher';
import { notice, publishedSegments, segmentPath, segmentTitle } from '@/lib/market-segments';

const path = '/homes/';
const title = 'Brickell home matches by budget range';
const description = 'Match your needs and budget range with anonymized Brickell market segments and typical profiles by budget: area, layout, floor band, size and price band.';
const trail = [{ name: 'Home', path: '/' }, { name: 'Matches', path }];
const segments = publishedSegments();

// Indexable when segments or typical budget profiles exist; an empty page is not a useful search result.
export const metadata: Metadata = { ...metadataFor(path, title, description), ...(homesLive() ? {} : { robots: { index: false, follow: true } }) };

export default function HomesPage() {
  return <>
    <StructuredData data={pageGraph({ path, name: title, description, trail, kind: segments.length ? 'collection' : 'page', items: segments.map(s => ({ name: segmentTitle(s), path: segmentPath(s) })) })} />
    <div className="wrap page-header">
      <Breadcrumb trail={trail} />
      <span className="eyebrow">BRICKELL / MARKET SEGMENTS</span>
      <h1>Your needs. Your budget range. <em>Your matches.</em></h1>
      <p className="page-deck">Choose the area, layout, floor and price range that fit you. Market segments summarise at least three comparable options; typical profiles show what a budget usually buys. Neither is a specific home. If one fits, ask for the options that match you.</p>
    </div>
    {segments.length > 0 && <section className="wrap section hm-section" aria-label="Segment matcher">
      <HomeMatcher segments={segments} />
      <p className="micro">{notice}</p>
    </section>}
    <MarketExamples segmentsLive={segments.length > 0} />
  </>;
}
