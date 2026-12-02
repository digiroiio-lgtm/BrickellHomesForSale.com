import type { Metadata } from 'next';
import { metadataFor, pageGraph, StructuredData } from '@/lib/seo';
import { Breadcrumb } from '@/components/PageMeta';
import { InquiryForm } from '@/components/InquiryForm';
import { HomeMatcher } from '@/components/HomeMatcher';
import { brokerPartner, listingPath, publishedListings } from '@/lib/masked-listings';

const path = '/homes/';
const title = 'Brickell homes matched to your budget range';
const description = 'Masked Brickell home profiles from a licensed broker partner: filter by budget range, home type, floor and purpose, then request to speak with the seller’s side.';
const trail = [{ name: 'Home', path: '/' }, { name: 'Matched homes', path }];
const listings = publishedListings();

// Indexable only when verified profiles exist; an empty matcher is not a useful search result.
export const metadata: Metadata = { ...metadataFor(path, title, description), ...(listings.length ? {} : { robots: { index: false, follow: true } }) };

export default function HomesPage() {
  return <>
    <StructuredData data={pageGraph({ path, name: title, description, trail, kind: listings.length ? 'collection' : 'page', items: listings.map(l => ({ name: `${l.code}: ${l.headline}`, path: listingPath(l) })) })} />
    <div className="wrap page-header">
      <Breadcrumb trail={trail} />
      <span className="eyebrow">BRICKELL / MATCHED HOMES</span>
      <h1>Your needs. Your budget range. <em>The right home.</em></h1>
      <p className="page-deck">Choose the home type, floor, purpose and price range that fit you. Each profile is masked: no address, unit or photos until you ask. If a home fits, request it and we connect you with the seller’s representative.</p>
    </div>
    <section className="wrap section hm-section" aria-label="Home matcher">
      {listings.length ? <HomeMatcher listings={listings} /> : <div className="hm-empty hm-launch"><span className="eyebrow">FIRST PROFILES IN VERIFICATION</span><strong>Masked Brickell home profiles are being verified with our licensed broker partner.</strong><p>Send your brief now: home type, floor, building, purpose and budget range. You will be matched first when a home fits, including homes that are never published.</p><a className="button" href="#inquiry">Send my brief ↗</a></div>}
      {listings.length > 0 && <p className="micro">Masked profiles are provided by {brokerPartner.brokerage} (Florida license {brokerPartner.license}) with seller permission. Price ranges and status are as last verified on each profile; availability is confirmed by the broker.</p>}
    </section>
    <InquiryForm intent="matched-homes" heading="Not seeing the exact home? Send your brief." description="Tell us the home type, floor, building, purpose and budget range. The broker partner matches published and unpublished homes to your brief." submitLabel="Send my brief" />
  </>;
}
