import Link from '@/components/SmartLink';
import { marketByKey, markets, marketPath, samePointAsParent, type OriginMarket } from '@/lib/origin/data';

// Lightweight route map: every market on the research list, drawn by latitude and longitude with a line to
// Miami. No map library and no coastline data, so it adds almost nothing to page weight.
const W = 1000, H = 440, LON0 = -130, LON1 = 110, LAT0 = 62, LAT1 = -42;
const x = (lon: number) => ((lon - LON0) / (LON1 - LON0)) * W;
const y = (lat: number) => ((LAT0 - lat) / (LAT0 - LAT1)) * H;
const MIA = { lat: 25.76, lon: -80.19 };
// Labels: published markets and tier-1 metros that are not a country's stand-in point (Toronto sits under Canada).
const LABELLED = (m: OriginMarket) => m.status === 'published' || (m.tier === 1 && m.kind !== 'state' && (!m.parent || marketByKey(m.parent)?.kind === 'state'));
// Hand-placed label offsets where North American points crowd together: [dx, dy, text-anchor].
const LABEL: Record<string, [number, number, 'start' | 'middle' | 'end']> = { canada: [0, -12, 'middle'], 'new-york': [10, 14, 'start'], chicago: [-10, -6, 'end'], 'san-jose': [8, -10, 'start'], 'los-angeles': [10, 16, 'start'] };
const arc = (m: OriginMarket) => {
  const x1 = x(m.lon), y1 = y(m.lat), x2 = x(MIA.lon), y2 = y(MIA.lat);
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - Math.min(120, Math.hypot(x2 - x1, y2 - y1) * 0.25);
  return `M${x1.toFixed(1)},${y1.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
};

export function OriginMap() {
  const shown = markets.filter(m => !samePointAsParent(m) || m.status === 'published');
  return <figure className="origin-map">
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby="origin-map-title origin-map-desc">
      <title id="origin-map-title">Buyer origin markets and Miami</title>
      <desc id="origin-map-desc">{`A route map from ${shown.length} researched origin markets to Miami. Filled points have a published buyer guide.`}</desc>
      {[-30, 0, 30, 60, 90].map(lon => <line key={`v${lon}`} className="om-grid" x1={x(lon)} x2={x(lon)} y1={0} y2={H} />)}
      {[-30, 0, 30, 60].map(lat => <line key={`h${lat}`} className="om-grid" y1={y(lat)} y2={y(lat)} x1={0} x2={W} />)}
      {shown.map(m => <path key={`a${m.key}`} d={arc(m)} className={`om-arc t${m.tier}${m.status === 'published' ? ' pub' : ''}`} />)}
      {shown.map(m => {
        const dot = <g className={`om-dot t${m.tier}${m.status === 'published' ? ' pub' : ''}`}>
          <title>{`${m.name}: tier ${m.tier}, ${m.status === 'published' ? 'buyer guide published' : 'being researched'}`}</title>
          <circle cx={x(m.lon)} cy={y(m.lat)} r={m.tier === 1 ? 7 : m.tier === 2 ? 5.5 : 4.5} />
        </g>;
        return m.status === 'published' ? <Link key={m.key} href={marketPath(m)} aria-label={`Buying in Miami from ${m.name}`}>{dot}</Link> : <g key={m.key}>{dot}</g>;
      })}
      {/* Labels on their own top layer so no point covers them. */}
      <g className="om-dot" aria-hidden="true">{shown.filter(LABELLED).map(m => { const [dx, dy, anchor] = LABEL[m.key] ?? [10, 4, 'start']; return <text key={`l${m.key}`} className="om-label" x={x(m.lon) + dx} y={y(m.lat) + dy} textAnchor={anchor}>{m.name}</text>; })}</g>
      <g className="om-miami"><circle cx={x(MIA.lon)} cy={y(MIA.lat)} r={9} /><text x={x(MIA.lon) + 12} y={y(MIA.lat) + 18}>Miami</text></g>
    </svg>
    <figcaption><span className="om-key pub" /> Buyer guide published <span className="om-key" /> Being researched · Point size shows research tier (1 largest). Positions are approximate; lines are not travel routes.</figcaption>
  </figure>;
}
