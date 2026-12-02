import type { Metadata } from 'next';
import { metadataFor, pageGraph, StructuredData } from '@/lib/seo';
import { Breadcrumb } from '@/components/PageMeta';
import { InquiryForm } from '@/components/InquiryForm';
import { HomeMatcher } from '@/components/HomeMatcher';
import { notice, publishedSegments, segmentPath, segmentTitle } from '@/lib/market-segments';

const path = '/homes/';
const title = 'Brickell home matches by budget range';
const description = 'Match your needs and budget range with anonymized Brickell market segments: area, layout, floor band, size and price band, each with three or more options.';
const trail = [{ name: 'Home', path: '/' }, { name: 'Matches', path }];
const segments = publishedSegments();

// Indexable only when at least one segment is published; an empty matcher is not a useful search result.
export const metadata: Metadata = { ...metadataFor(path, title, description), ...(segments.length ? {} : { robots: { index: false, follow: true } }) };

export default function HomesPage() {
  return <>
    <StructuredData data={pageGraph({ path, name: title, description, trail, kind: segments.length ? 'collection' : 'page', items: segments.map(s => ({ name: segmentTitle(s), path: segmentPath(s) })) })} />
    <div className="wrap page-header">
      <Breadcrumb trail={trail} />
      <span className="eyebrow">BRICKELL / MARKET SEGMENTS</span>
      <h1>Your needs. Your budget range. <em>Your matches.</em></h1>
      <p className="page-deck">Choose the area, layout, floor and price range that fit you. Each card is an anonymized market segment of at least three comparable options, never a single home. If a segment fits, ask for the options that match you.</p>
    </div>
    <section className="wrap section hm-section" aria-label="Segment matcher">
      {segments.length ? <HomeMatcher segments={segments} /> : <div className="hm-empty hm-launch"><span className="eyebrow">FIRST SEGMENTS IN PREPARATION</span><strong>Brickell market segments are being prepared.</strong><p>Send your needs now: home type, floor, area, purpose and budget range. You will be among the first matched.</p><a className="button" href="#inquiry">Send me matching options ↗</a></div>}
      <p className="micro">{notice}</p>
    </section>
    <InquiryForm intent="matched-homes" heading="Tell us what you need." description="Home type, floor, area, purpose and budget range. We match your needs with available options and introduce qualified buyers to a licensed Florida real estate professional." submitLabel="Send me matching options" />
  </>;
}
