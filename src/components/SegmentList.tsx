import Link from '@/components/SmartLink';
import { areas, floorBands, layout, priceRange, publishedSegments, segmentPath } from '@/lib/market-segments';

const month = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });

// Live market segments with their real counts: groups of 3+ comparable available homes, never one home.
export function SegmentList({ heading = 'Available homes, grouped and anonymized' }: { heading?: string }) {
  const segments = publishedSegments();
  if (!segments.length) return null;
  return <section className="wrap section segment-list" aria-labelledby="segment-list-heading">
    <span className="eyebrow">MARKET SEGMENTS / GROUPED HOMES</span>
    <h2 id="segment-list-heading">{heading}</h2>
    <p>Each group summarises at least three comparable homes on the market. Pick one and we send you the homes in it privately.</p>
    <ul className="index-links">{segments.map(s => <li key={s.code}><Link href={segmentPath(s)}><b>{layout(s)} · {floorBands[s.floorBand].label.split(' (')[0]} · {areas[s.area].label}</b><span>{priceRange(s)} · {s.count} comparable homes · checked {month(s.verifiedOn)}</span></Link></li>)}</ul>
  </section>;
}
