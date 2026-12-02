import Link from 'next/link';
import type { AreaKey } from '@/lib/market-segments';
import { areaDisplay, areaPath } from '@/lib/areas';
import { poiCategories, schoolBoundaryUrl } from '@/lib/poi-taxonomy';
import { areaReach, proximity, proximityDate, shortCat, subLabel } from '@/lib/proximity';

const v1 = poiCategories.filter(c => c.priority === 1);
const minutes = (walk: number | null, drive: number | null) => [walk != null && walk <= 20 ? `${walk} min walk` : null, drive != null ? `${drive} min drive` : null].filter(Boolean).join(' · ');

// Full section for a neighbourhood page.
export function ProximitySection({ area }: { area: AreaKey }) {
  const r = areaReach(area);
  if (!r) return null;
  const anchor = r.anchors.map(a => a.name).join(' and ');
  return <section className="px-section" id="within-reach" aria-labelledby="within-reach-heading">
    <h2 id="within-reach-heading">Daily life within reach of {areaDisplay(area)}</h2>
    <p>Measured on the road network from {anchor}, a public reference point for the neighbourhood, not from a specific home. Driving times exclude live traffic.</p>
    <div className="px-grid">{v1.map(c => {
      const cr = r.categories[c.key];
      if (!cr) return null;
      return <div className="px-card" key={c.key}>
        <h3>{c.label}</h3>
        <p className="px-counts"><b>{cr.walk['10']}</b> within a 10-min walk · <b>{cr.drive['10']}</b> within a 10-min drive</p>
        {cr.nearest.length > 0 && <ul>{cr.nearest.map(n => <li key={n.id}><span>{n.name}</span> <small>{subLabel(c.key, n.sub)} · {minutes(n.walkMin, n.driveMin)}{n.mi != null ? ` · ${n.mi} mi (${n.km} km)` : ''}</small></li>)}</ul>}
        {c.note && <p className="px-note">{c.note} <a href={schoolBoundaryUrl} target="_blank" rel="noopener noreferrer">Miami-Dade County Public Schools ↗</a></p>}
      </div>;
    })}</div>
    <p className="micro">Places as of {proximityDate()}. {proximity.attribution}. Businesses open and close; confirm before relying on any one place.</p>
  </section>;
}

// Two-line summary for profile pages.
export function ProximitySummary({ area }: { area: AreaKey }) {
  const r = areaReach(area);
  if (!r) return null;
  const line = (k: 'walk' | 'drive') => v1.map(c => ({ c, n: r.categories[c.key]?.[k]['10'] ?? 0 })).filter(x => x.n > 0).map(x => `${shortCat[x.c.key] ?? x.c.label.toLowerCase()} ${x.n}`).join(' · ');
  const walk = line('walk'), drive = line('drive');
  return <div className="px-summary">
    <p><b>10-min walk</b> from the {areaDisplay(area)} reference point: {walk || 'few daily places'}</p>
    <p><b>10-min drive</b>: {drive}</p>
    <p className="micro">Area-level, not this exact home. <Link href={`${areaPath(area)}#within-reach`}>See places and times ↗</Link></p>
  </div>;
}
