import type { Metadata } from 'next';
import Link from '@/components/SmartLink';
import { metadataFor, pageGraph, StructuredData } from '@/lib/seo';
import { Breadcrumb, ReviewedBy } from '@/components/PageMeta';
import { InquiryForm } from '@/components/InquiryForm';
import { CarFreeBars } from '@/components/CarFreeFindings';
import { site } from '@/lib/site';
import { areaPath, isAreaPublished } from '@/lib/areas';
import { CAR_FREE_GUIDE, CAR_FREE_PATH, RESEARCH_PATH, brickellSummary, carFreeAreas, carFreeMeta, dailyNeeds, describeBand, mins, missingNeeds, weights } from '@/lib/research/car-free';
import { CTA } from '@/lib/cta';

const path = CAR_FREE_PATH;
const areaCount = carFreeAreas().length;
const title = `Miami Car-Free Living Index: ${areaCount} Areas Ranked`;
const h1 = 'Miami Car-Free Living Index: Which Areas Work Without a Car';
const description = `Original research: ${areaCount} Miami-area neighbourhoods ranked by routed walk times to rail and six daily needs. Method and sources included.`;
const trail = [{ name: 'Home', path: '/' }, { name: 'Research', path: RESEARCH_PATH }, { name: 'Car-Free Living Index', path }];

export const metadata: Metadata = metadataFor(path, title, description, { article: true });

const list = (xs: string[]) => xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`;

function faqs() {
  const rows = carFreeAreas(), b = brickellSummary(), meta = carFreeMeta();
  const top = rows.filter(r => r.rank <= 3), last = rows[rows.length - 1];
  const noRail = rows.filter(r => r.railBest == null || r.railBest > weights.rail.zero);
  return [
    { id: 'faq-cf-best', question: 'Which Miami areas are easiest to live in without a car?', answer: `On this index, ${list(top.map(r => `${r.label} (${r.index}/100)`))} rank highest of ${rows.length} areas. ${last.label} ranks last at ${last.index}/100.` },
    { id: 'faq-cf-brickell', question: 'How does Brickell score?', answer: `Brickell as a whole scores ${b.index}/100 across ${b.points.length} reference points; ${b.railIn10} of them are within a 10-minute walk of a rail station. It varies by block, from ${Math.min(...b.points.map(p => p.index))} to ${Math.max(...b.points.map(p => p.index))}.` },
    { id: 'faq-cf-rail', question: 'Why do beach and suburban areas score lower?', answer: `The index gives 30% to walking to a rail station. ${noRail.length} of ${rows.length} areas, including ${list(noRail.slice(0, 4).map(r => r.label))}, have no station within a ${weights.rail.zero}-minute walk of their reference points, so they rely on buses, trolleys, bikes or cars. Buses are common everywhere and are not scored.` },
    { id: 'faq-cf-method', question: 'How is the Car-Free Living Index calculated?', answer: `For each of ${meta.pointCount} public reference points (parks, plazas, stations), ${weights.needs.share}% is the share of six daily needs with a place within a 10-minute routed walk and ${weights.rail.share}% is the walk to the nearest rail station. An area’s score is the average of its points. Walk times come from OSRM routing on OpenStreetMap, not straight-line distance.` },
    { id: 'faq-cf-limits', question: 'Is this a rating of buildings or neighbourhoods?', answer: 'No. It measures access on foot from public reference points. It does not rate any building, home or neighbourhood’s quality and does not include safety, noise, heat, sidewalk condition or prices.' }
  ];
}

export default function CarFreeIndexPage() {
  const rows = carFreeAreas(), meta = carFreeMeta(), b = brickellSummary(), qa = faqs();
  const top = rows.filter(r => r.rank <= 3);
  return <>
    <StructuredData data={pageGraph({
      path, name: h1, description, trail, kind: 'article', sourceKeys: ['osm', 'county'], faqs: qa,
      dataset: {
        name: 'Miami Car-Free Living Index', description: `Walk access to rail stations and six daily needs from ${meta.pointCount} public reference points in ${meta.areaCount} Miami-area neighbourhoods.`,
        date: meta.generated, license: 'https://opendatacommons.org/licenses/odbl/1-0/',
        variables: ['Car-Free Living Index (0–100)', 'Walk minutes to nearest rail station', 'Daily needs within a 10-minute walk (0–6)', 'Walk minutes to the Brickell financial core'],
        basedOn: [{ name: 'OpenStreetMap', url: 'https://www.openstreetmap.org/copyright' }, { name: 'Miami-Dade County Open Data', url: 'https://gis-mdc.opendata.arcgis.com/' }, { name: 'OSRM routing', url: 'https://project-osrm.org/' }]
      }
    })} />
    <div className="wrap page-header">
      <Breadcrumb trail={trail} />
      <span className="eyebrow">ORIGINAL RESEARCH / DATA {meta.date.toUpperCase()}</span>
      <h1>{h1}</h1>
      <p className="page-deck">{description}</p>
      <ReviewedBy path={path} />
      <Link className="button" href="/#need-matcher">Find my match <span aria-hidden="true">↗︎</span></Link>
    </div>
    <div className="wrap article-layout"><article>
      <section className="quick-answer" aria-labelledby="quick-answer">
        <h2 id="quick-answer">Quick answer: where can you live without a car in Miami?</h2>
        <p>{list(top.map(r => `${r.label} (${r.index}/100)`))} rank highest of {rows.length} areas for living without a car: rail stations and everyday errands are a short routed walk from their public reference points. Brickell overall scores {b.index}/100. Scores describe public points, not specific homes.</p>
      </section>
      <div className="article-mark">01 — THE RANKING</div>
      <h2>All {rows.length} areas, ranked</h2>
      <CarFreeBars rows={rows.map(r => ({ label: `${r.rank}. ${r.label}`, index: r.index, href: isAreaPublished(r.area) ? areaPath(r.area) : undefined, note: describeBand(r.index) }))} caption={`Car-Free Living Index, 0–100. Data: ${meta.date}. ${meta.attribution}.`} />
      <div className="table-scroll cf-table"><table>
        <thead><tr><th scope="col">Area</th><th scope="col">Index</th><th scope="col">Nearest rail (walk)</th><th scope="col">Daily needs ≤10 min</th><th scope="col">Walk to Brickell core</th><th scope="col">Points</th></tr></thead>
        <tbody>{rows.map(r => <tr key={r.area}>
          <th scope="row">{r.rank}. {r.label}</th><td>{r.index}{r.low !== r.high && <small> ({r.low}–{r.high})</small>}</td>
          <td>{mins(r.railBest)}</td><td>{r.needsBest} of {dailyNeeds.length}</td><td>{mins(r.coreBest)}</td><td>{r.points.length}</td>
        </tr>)}</tbody>
      </table></div>
      <p className="pf-deck">Best value across an area’s reference points; the index is the average of its points.</p>

      <div className="article-mark">02 — BY REFERENCE POINT</div>
      <h2>Reference point detail</h2>
      {rows.map(r => <details key={r.area} className="cf-points">
        <summary>{r.label}: {r.points.length} reference point{r.points.length > 1 ? 's' : ''}</summary>
        <ul>{r.points.map(p => <li key={p.key}><b>{p.name}</b> · index {p.index} · rail {p.rail ? `${mins(p.rail.minutes)} (${p.rail.line}${p.rail.station ? `, ${p.rail.station}` : ''})` : 'beyond walking range'} · {p.needs.length} of {dailyNeeds.length} needs{missingNeeds(p).length ? ` (missing: ${missingNeeds(p).join(', ').toLowerCase()})` : ''}</li>)}</ul>
      </details>)}

      <div className="article-mark">03 — METHODOLOGY</div>
      <h2>How the index is calculated</h2>
      <ul>
        <li><b>{weights.needs.share}%</b>: {weights.needs.text}: {dailyNeeds.map(d => d.label.toLowerCase()).join(', ')}.</li>
        <li><b>{weights.rail.share}%</b>: {weights.rail.text}.</li>
        <li>Walk to the Brickell financial core is shown for context but not scored, so the index does not favour one commute.</li>
        <li>An area’s score is the average of its public reference points (parks, plazas, stations and named intersections), not of homes. Band labels: 80+ car-free friendly, 60–79 mostly car-free, 40–59 car-light, under 40 car-dependent.</li>
        <li>{meta.method} Walk times are routed on the street and path network; straight-line distance is never used as a time.</li>
        <li>Rail stations come from Miami-Dade County Open Data; shops and services from OpenStreetMap. Buses and trolleys run in every area and are not scored. Heat, shade, safety, noise and sidewalk condition are not measured.</li>
        <li>Refreshed monthly with the proximity data. This data: {meta.date}.</li>
      </ul>
      <p>Read the guide <Link href={`/${CAR_FREE_GUIDE}/`}>Living in Brickell without a car</Link> for what to check at a specific address, or the <Link href="/methodology/">site methodology</Link>.</p>

      <section className="search-faq" aria-labelledby="cf-faq-heading">
        <span className="eyebrow">CAR-FREE LIVING / QUESTIONS</span>
        <h2 id="cf-faq-heading">Car-Free Living Index questions</h2>
        {qa.map(f => <section key={f.id} id={f.id}><h3>{f.question}</h3><p>{f.answer}</p></section>)}
      </section>
      <div className="sources"><strong>Sources</strong>
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors (ODbL) ↗︎</a>
        <a href="https://gis-mdc.opendata.arcgis.com/" target="_blank" rel="noopener noreferrer">Miami-Dade County Open Data ↗︎</a>
        <a href="https://project-osrm.org/" target="_blank" rel="noopener noreferrer">OSRM routing ↗︎</a>
      </div>
    </article>
    <aside><div className="aside-card"><span className="eyebrow">YOUR SHORTLIST</span><h3>Want to live without a car?</h3><p>Tell us the trips you make each week; we match typical profiles in the areas where they are a short walk.</p><Link className="button" href="#inquiry">{CTA.agent}</Link></div>
      <div className="aside-link"><strong>RELATED</strong><Link href={`/${CAR_FREE_GUIDE}/`}>Living in Brickell without a car ↗︎</Link><Link href="/homes/tags/walkable-financial-core/">Walkable Brickell condos ↗︎</Link><Link href="/homes/tags/close-to-work/">Condos close to work ↗︎</Link><Link href={RESEARCH_PATH}>All research ↗︎</Link></div></aside>
    </div>
    <div className="wrap disclosure">{site.disclosure}</div>
    <InquiryForm intent="car-free" heading="Ask us about living without a car" />
  </>;
}
