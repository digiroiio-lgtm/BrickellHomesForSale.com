import type { Metadata } from 'next';
import Link from '@/components/SmartLink';
import { metadataFor, pageGraph, StructuredData } from '@/lib/seo';
import { Breadcrumb, ReviewedBy } from '@/components/PageMeta';
import { site } from '@/lib/site';
import { CAR_FREE_PATH, RESEARCH_PATH, carFreeAreas, carFreeMeta } from '@/lib/research/car-free';

const path = RESEARCH_PATH;
const title = 'Miami Home Buyer Research and Data Reports';
const description = 'Original research computed from open data: how Miami neighbourhoods compare for buyers, with the method, sources and data date on every report.';
const trail = [{ name: 'Home', path: '/' }, { name: 'Research', path }];

export const metadata: Metadata = metadataFor(path, title, description);

export default function ResearchPage() {
  const meta = carFreeMeta(), top = carFreeAreas()[0];
  const reports = [{ path: CAR_FREE_PATH, name: 'Miami Car-Free Living Index', summary: `${meta.areaCount} areas ranked by routed walk times to rail stations and six daily needs from ${meta.pointCount} public reference points. Highest: ${top.label} (${top.index}/100).`, date: meta.date }];
  return <>
    <StructuredData data={pageGraph({ path, name: title, description, trail, kind: 'collection', items: reports.map(r => ({ name: r.name, path: r.path })) })} />
    <div className="wrap page-header">
      <Breadcrumb trail={trail} />
      <span className="eyebrow">ORIGINAL RESEARCH</span>
      <h1>Miami Home Buyer Research: Data Reports</h1>
      <p className="page-deck">{description} Reports describe public reference points and typical market bands, never specific homes.</p>
      <ReviewedBy path={path} />
    </div>
    <section className="wrap section" aria-labelledby="reports-heading">
      <h2 id="reports-heading">Reports</h2>
      <div className="index-links">{reports.map(r => <Link key={r.path} href={r.path}><b>{r.name} ↗︎</b><span>{r.summary} Data: {r.date}.</span></Link>)}</div>
      <p>Each report publishes its weights, sources and limits, and is recomputed when the underlying open data is refreshed. See the <Link href="/methodology/">methodology</Link> and <Link href="/editorial-standards/">editorial standards</Link>.</p>
    </section>
    <div className="wrap disclosure">{site.disclosure}</div>
  </>;
}
