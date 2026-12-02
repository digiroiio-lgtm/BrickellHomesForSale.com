import type { Metadata } from 'next';
import { metadataFor, pageGraph, StructuredData } from '@/lib/seo';
import { Breadcrumb } from '@/components/PageMeta';
import { MarketExamples } from '@/components/MarketExamples';
import { marketExamples } from '@/lib/market-examples';
import { HomeMatcher } from '@/components/HomeMatcher';
import { brokerPartner, listingPath, publishedListings } from '@/lib/masked-listings';

const path = '/homes/';
const title = 'Brickell homes matched to your budget range';
const description = 'Pick the masked Brickell home example closest to your need and budget range, from studios to sky-level condos, and get matched with real homes.';
const trail = [{ name: 'Home', path: '/' }, { name: 'Matched homes', path }];
const listings = publishedListings();

// Indexable when verified profiles or masked market examples exist; an empty page is not a useful search result.
export const metadata: Metadata = { ...metadataFor(path, title, description), ...(listings.length || marketExamples.length ? {} : { robots: { index: false, follow: true } }) };

export default function HomesPage() {
  return <>
    <StructuredData data={pageGraph({ path, name: title, description, trail, kind: listings.length ? 'collection' : 'page', items: listings.map(l => ({ name: `${l.code}: ${l.headline}`, path: listingPath(l) })) })} />
    <div className="wrap page-header">
      <Breadcrumb trail={trail} />
      <span className="eyebrow">BRICKELL / MATCHED HOMES</span>
      <h1>Your needs. Your budget range. <em>The right home.</em></h1>
      <p className="page-deck">Start from what you need, not from a listing. Pick the example that matches your home type, floor, purpose and budget range; we turn it into your brief and match you with real homes, including ones that never reach the public market.</p>
    </div>
    {listings.length > 0 && <section className="wrap section hm-section" aria-label="Home matcher">
      <HomeMatcher listings={listings} />
      <p className="micro">Masked profiles are provided by {brokerPartner.brokerage} (Florida license {brokerPartner.license}) with seller permission. Price ranges and status are as last verified on each profile; availability is confirmed by the broker.</p>
    </section>}
    <MarketExamples />
  </>;
}
