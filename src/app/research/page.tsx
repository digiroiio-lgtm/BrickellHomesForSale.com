import type { Metadata } from 'next';
import Link from '@/components/SmartLink';
import { metadataFor, pageGraph, StructuredData } from '@/lib/seo';
import { Breadcrumb, ReviewedBy } from '@/components/PageMeta';
import { site } from '@/lib/site';
import { CAR_FREE_PATH, RESEARCH_PATH, carFreeAreas, carFreeMeta, dailyNeeds, weights } from '@/lib/research/car-free';
import { ORIGIN_HUB_PATH } from '@/lib/origin/data';
import { articlePath, publishedArticles } from '@/lib/origin/articles';
import { PageFaq } from '@/components/PageFaq';

const path = RESEARCH_PATH;
const title = 'Miami Home Buyer Research and Data Reports';
const description = 'Original research computed from open data: how Miami neighbourhoods compare for buyers, with the method, sources and data date on every report.';
const trail = [{ name: 'Home', path: '/' }, { name: 'Research', path }];

export const metadata: Metadata = metadataFor(path, title, description);

export default function ResearchPage() {
  const meta = carFreeMeta(), top = carFreeAreas()[0];
  const articles = publishedArticles();
  const reports = [
    { path: CAR_FREE_PATH, name: 'Miami Car-Free Living Index', summary: `${meta.areaCount} areas ranked by routed walk times to rail stations and six daily needs from ${meta.pointCount} public reference points. Highest: ${top.label} (${top.index}/100).`, date: meta.date },
    ...articles.map(a => ({ path: articlePath(a), name: a.title, summary: a.description, date: a.publishedOn }))
  ];
  const needs = dailyNeeds.map(d => d.label.toLowerCase()).join(', ');
  const faqs = [
    { id: 'faq-what', question: 'What counts as original research on this site?', answer: `A report computed by this site from open or published data, rather than a summary of someone else's article. Today that is the Miami Car-Free Living Index and ${articles.length} Origin Hub comparison${articles.length === 1 ? '' : 's'} of what a budget buys in another city versus Miami.` },
    { id: 'faq-car-free', question: 'How is the Car-Free Living Index scored?', answer: `${weights.needs.share}% comes from daily needs within a 10-minute walk (${needs}) and ${weights.rail.share}% from the walk to the nearest rail station, with full marks at ${weights.rail.full} minutes or less and none at ${weights.rail.zero} minutes or more. Walk times are routed on the street network, not drawn as straight lines.` },
    { id: 'faq-homes', question: 'Do the reports rate specific buildings or homes?', answer: 'No. Reports describe public reference points and typical price bands for an area. They never score a building, a listing or a specific home, and they carry no ratings or reviews.' },
    { id: 'faq-updates', question: 'How often are the reports updated?', answer: 'Each report shows its data date and is recomputed when the underlying open data is refreshed. The revision date at the top of each page changes only when its content changes.' }
  ];
  return <>
    <StructuredData data={pageGraph({ path, name: title, description, trail, kind: 'collection', items: reports.map(r => ({ name: r.name, path: r.path })), faqs })} />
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
    <section className="wrap section" aria-labelledby="method-heading">
      <h2 id="method-heading">How the research is built</h2>
      <h3>Walkability and transit</h3>
      <p>The <Link href={CAR_FREE_PATH}>Car-Free Living Index</Link> starts from {meta.pointCount} public reference points across {meta.areaCount} Miami areas. For each point it routes the walk on the street network to the nearest Metrorail, Metromover, Brightline or Tri-Rail station and counts which of six daily needs ({needs}) sit within a 10-minute walk. Areas are then ranked on the average of their points. The <Link href="/living-in-brickell-without-a-car/">living in Brickell without a car</Link> guide turns those numbers into practical routes.</p>
      <h3>Where buyers come from</h3>
      <p>The <Link href={ORIGIN_HUB_PATH}>Origin Hub</Link> records survey, migration and search-interest figures from MIAMI REALTORS, Florida Realtors, NAR, Realtor.com and Redfin, each with its publication date and data period. Its comparison articles put a fixed budget side by side in two cities, using listing snapshots for the other city and the typical price bands on this site for Miami.</p>
      <h3>What the reports do not do</h3>
      <p>They do not estimate the value of a specific home, predict prices or rate schools, buildings or neighbourhoods on demographics. Where data is missing the report says so instead of filling the gap. Budget questions are answered with typical bands in the <Link href="/what-can-you-buy-in-brickell-by-budget/">what your budget buys</Link> guide and, once it launches, <Link href="/value-intelligence/">Value Intelligence</Link>.</p>
    </section>
    <PageFaq items={faqs} eyebrow="RESEARCH / QUESTIONS" heading="Questions about the research" />
    <div className="wrap disclosure">{site.disclosure}</div>
  </>;
}
