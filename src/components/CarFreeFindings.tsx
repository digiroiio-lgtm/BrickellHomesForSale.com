import Link from '@/components/SmartLink';
import { CAR_FREE_PATH, brickellSummary, carFreeArea, carFreeMeta, dailyNeeds, type AreaResult } from '@/lib/research/car-free';

// Key findings + neighbourhood comparison for the car-free guide. Every number is computed from proximity.json.
export function CarFreeBars({ rows, caption }: { rows: { label: string; index: number; href?: string; note?: string }[]; caption: string }) {
  return <figure className="cf-bars">
    <ul>{rows.map(r => <li key={r.label}>
      <span className="cf-bar-label">{r.href ? <Link href={r.href}>{r.label}</Link> : r.label}{r.note && <small>{r.note}</small>}</span>
      <span className="cf-bar" role="img" aria-label={`${r.label}: ${r.index} out of 100`}><span style={{ width: `${r.index}%` }} /></span>
      <b>{r.index}</b>
    </li>)}</ul>
    <figcaption>{caption}</figcaption>
  </figure>;
}

const range = (xs: (number | null)[]) => {
  const v = xs.filter((x): x is number => x != null);
  if (!v.length) return 'beyond walking range';
  const lo = Math.min(...v), hi = Math.max(...v);
  return lo === hi ? `${lo} min` : `${lo}–${hi} min`;
};

export function CarFreeFindings() {
  const b = brickellSummary(), meta = carFreeMeta();
  const n = b.points.length;
  const compare = [{ label: 'Brickell (all areas)', index: b.index, note: `${n} reference points` },
    ...(['downtown', 'edgewater'] as const).map(a => carFreeArea(a)).filter((r): r is AreaResult => !!r).map(r => ({ label: r.label, index: r.index, note: `${r.points.length} reference points` }))];
  const inside = b.rows.map(r => ({ label: r.label.replace('Brickell – ', 'Brickell ').replace('Brickell Financial core', 'Financial Core'), index: r.index, note: r.low === r.high ? undefined : `${r.low}–${r.high} across points` }));
  return <section className="cf-findings" aria-labelledby="key-findings">
    <h2 id="key-findings">Key findings: living in Brickell without a car</h2>
    <div className="cf-cards">
      <div><span>Transit access</span><b>{b.railIn10} of {n}</b><p>Brickell reference points within a 10-minute walk of a Metromover, Metrorail or Brightline station. Nearest: {range(b.points.map(p => p.rail?.minutes ?? null))}.</p></div>
      <div><span>Daily needs</span><b>{b.allNeeds} of {n}</b><p>Points with all {dailyNeeds.length} daily needs (groceries, pharmacy or clinic, park, gym, café, bank) within a 10-minute walk.</p></div>
      <div><span>Car-Free Index</span><b>{b.index}/100</b><p>Brickell overall: daily needs on foot 70%, walk to rail 30%. Walk to the financial core: {range(b.points.map(p => p.coreWalk))}.</p></div>
    </div>
    <h3>Neighbourhood comparison</h3>
    <CarFreeBars rows={compare} caption={`Car-Free Living Index, 0–100. Computed from routed walk times (OSRM on OpenStreetMap; County station data) from public reference points, not specific homes. Data: ${meta.date}.`} />
    <h3>Inside Brickell</h3>
    <CarFreeBars rows={inside} caption="Area score = average of its reference points; the range shows how much it varies by block." />
    <p><Link href={CAR_FREE_PATH}>See all {meta.areaCount} Miami areas and the full methodology ↗︎</Link></p>
  </section>;
}
