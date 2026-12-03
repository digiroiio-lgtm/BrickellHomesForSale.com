// Original SVG architectural miniatures for the Miami Lifestyle Orbit (no external assets, no licence needed:
// drawn for this site). Illustrative concepts only: they never depict a specific or available home.
import { illustrationLabels, type Illustration } from '@/lib/lifestyle/orbit';

type Pt = [number, number];
const C = 0.866, S = 0.5;
const pts = (p: Pt[]) => p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
const up = ([x, y]: Pt, h: number): Pt => [x, y - h];

// Isometric box: front corner at (x, y) on the ground; w runs to the left, d to the right.
function Box({ x, y, w, d, h, floors = 0, glass = 'url(#lo-glass-l)', glassR = 'url(#lo-glass-r)', roof = '#f4f1ea', slab = '#fdfcf8', mullions = 0, base = 0, garden = false }:
  { garden?: boolean; x: number; y: number; w: number; d: number; h: number; floors?: number; glass?: string; glassR?: string; roof?: string; slab?: string; mullions?: number; base?: number }) {
  const P: Pt = [x, y], L: Pt = [x - w * C, y - w * S], R: Pt = [x + d * C, y - d * S], B: Pt = [L[0] + d * C, L[1] - d * S];
  const lines = [];
  for (let i = 1; i <= floors; i++) {
    const o = base + (h - base) * i / (floors + 0.4);
    lines.push(<polyline key={`f${i}`} points={pts([up(L, o), up(P, o), up(R, o)])} stroke={slab} strokeWidth={h > 120 ? 2.6 : 3.2} fill="none" strokeLinejoin="round" />);
  }
  for (let i = 1; i <= mullions; i++) {
    const t = i / (mullions + 1);
    const a: Pt = [P[0] + (L[0] - P[0]) * t, P[1] + (L[1] - P[1]) * t], b: Pt = [P[0] + (R[0] - P[0]) * t, P[1] + (R[1] - P[1]) * t];
    lines.push(<line key={`ml${i}`} x1={a[0]} y1={a[1] - base} x2={a[0]} y2={a[1] - h} stroke="#ffffff" strokeOpacity=".45" strokeWidth=".8" />);
    lines.push(<line key={`mr${i}`} x1={b[0]} y1={b[1] - base} x2={b[0]} y2={b[1] - h} stroke="#ffffff" strokeOpacity=".45" strokeWidth=".8" />);
  }
  return <g>
    <polygon points={pts([P, L, up(L, h), up(P, h)])} fill={glass} />
    <polygon points={pts([P, R, up(R, h), up(P, h)])} fill={glassR} />
    {base > 0 && <><polygon points={pts([P, L, up(L, base), up(P, base)])} fill="#e9e4d8" /><polygon points={pts([P, R, up(R, base), up(P, base)])} fill="#f6f2e8" /></>}
    {lines}
    <polygon points={pts([up(P, h), up(L, h), up(B, h), up(R, h)])} fill={roof} />
    <polyline points={pts([up(L, h), up(P, h), up(R, h)])} stroke="#ffffff" strokeWidth="1.4" fill="none" />
    <line x1={P[0]} y1={P[1]} x2={P[0]} y2={P[1] - h} stroke="#ffffff" strokeOpacity=".7" strokeWidth="1" />
    {garden && (() => {
      // Roof terrace: an inset planted bed and three shrubs on the roof plane.
      const at = (a: number, b: number): Pt => [P[0] - w * a * C + d * b * C, P[1] - w * a * S - d * b * S - h];
      return <g>
        <polygon points={pts([at(.2, .2), at(.8, .2), at(.8, .8), at(.2, .8)])} fill="#d6ecd9" />
        {([[.3, .35], [.62, .3], [.45, .66], [.7, .72]] as Pt[]).map(([a, b], i) => { const [cx, cy] = at(a, b); return <Shrub key={i} x={cx} y={cy - 2} r={Math.max(3, Math.min(w, d) / 16)} />; })}
      </g>;
    })()}
  </g>;
}

function Palm({ x, y, s = 1, flip = false }: { x: number; y: number; s?: number; flip?: boolean }) {
  return <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <path d="M0 0 C1 -14 -1 -26 3 -40" stroke="#9a7a55" strokeWidth="2.6" fill="none" strokeLinecap="round" />
    {[[-150, 18], [-115, 22], [-70, 20], [-30, 22], [10, 18], [-195, 16]].map(([a, l], i) =>
      <path key={i} transform={`translate(3 -40) rotate(${a})`} d={`M0 0 Q ${l / 2} -6 ${l} 2 Q ${l / 2} -1 0 0Z`} fill={i % 2 ? '#3f9a6e' : '#5cb487'} />)}
  </g>;
}
const Shrub = ({ x, y, r = 6 }: { x: number; y: number; r?: number }) => <g><ellipse cx={x} cy={y} rx={r * 1.3} ry={r} fill="#5cae84" /><ellipse cx={x - r * .4} cy={y - r * .4} rx={r * .7} ry={r * .5} fill="#7cc79b" /></g>;

function Pool({ x, y, w, d }: { x: number; y: number; w: number; d: number }) {
  const P: Pt = [x, y], L: Pt = [x - w * C, y - w * S], R: Pt = [x + d * C, y - d * S], B: Pt = [L[0] + d * C, L[1] - d * S];
  return <polygon points={pts([P, L, B, R])} fill="url(#lo-pool)" stroke="#ffffff" strokeWidth="2" />;
}

const Skyline = () => <g opacity=".55">
  {[[48, 150, 22, 80], [74, 120, 18, 110], [96, 160, 26, 70], [288, 128, 20, 102], [310, 150, 26, 80], [338, 110, 16, 120], [356, 160, 22, 70]].map(([x, y, w, h], i) =>
    <rect key={i} x={x} y={y} width={w} height={h} rx="1.5" fill={i % 2 ? '#cfe2e4' : '#dbe8e6'} />)}
</g>;

export function LifestyleOrbitIllustration({ kind }: { kind: Illustration }) {
  const house = kind === 'single-family' || kind === 'villa' || kind === 'townhouse';
  const water = kind === 'waterfront-condo';
  return <svg className="lo-illustration" viewBox="0 0 400 320" role="img" aria-label={`Illustration of ${illustrationLabels[kind]}. An illustrative concept, not this home.`}>
    <defs>
      <linearGradient id="lo-glass-l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9fd6da" /><stop offset=".55" stopColor="#6fb3bd" /><stop offset="1" stopColor="#4f8f9b" /></linearGradient>
      <linearGradient id="lo-glass-r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d7f0ef" /><stop offset=".6" stopColor="#a9d8da" /><stop offset="1" stopColor="#86c0c5" /></linearGradient>
      <linearGradient id="lo-gold-l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f3dcae" /><stop offset="1" stopColor="#c99f62" /></linearGradient>
      <linearGradient id="lo-gold-r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fbefd2" /><stop offset="1" stopColor="#e2c48e" /></linearGradient>
      <linearGradient id="lo-wall-l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#efe9dd" /><stop offset="1" stopColor="#ddd5c4" /></linearGradient>
      <linearGradient id="lo-wall-r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fffdf7" /><stop offset="1" stopColor="#f1ebdf" /></linearGradient>
      <linearGradient id="lo-pool" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7fe0dc" /><stop offset="1" stopColor="#36b8c0" /></linearGradient>
      <radialGradient id="lo-ground" cx=".5" cy=".45" r=".6"><stop offset="0" stopColor="#f6f3ea" /><stop offset=".7" stopColor="#e7efe4" /><stop offset="1" stopColor="#d3e6d6" /></radialGradient>
      <radialGradient id="lo-water" cx=".5" cy=".5" r=".55"><stop offset="0" stopColor="#bdeeea" /><stop offset=".75" stopColor="#8fd9d6" /><stop offset="1" stopColor="#8fd9d6" stopOpacity="0" /></radialGradient>
    </defs>
    {!house && <Skyline />}
    {water && <ellipse cx="200" cy="268" rx="196" ry="48" fill="url(#lo-water)" />}
    <ellipse cx="200" cy="262" rx={water ? 132 : 160} ry={water ? 34 : 42} fill="url(#lo-ground)" />
    <ellipse cx="200" cy="262" rx={water ? 132 : 160} ry={water ? 34 : 42} fill="none" stroke="#ffffff" strokeWidth="2" />
    {water && <path d="M250 290 l26 -5 l-4 6 Z" fill="#ffffff" stroke="#9cc9c9" strokeWidth=".8" />}
    {kind === 'high-rise' || kind === 'waterfront-condo' ? <>
      <Palm x={122} y={262} s={1.05} /><Shrub x={150} y={272} />
      <Box x={200} y={276} w={66} d={60} h={206} floors={17} mullions={2} base={14} garden />
      <Palm x={262} y={270} s={1.1} flip /><Palm x={286} y={258} s={.85} /><Shrub x={240} y={282} />
    </> : kind === 'penthouse' ? <>
      <Palm x={124} y={262} /><Shrub x={150} y={272} />
      <Box x={200} y={276} w={66} d={60} h={176} floors={14} mullions={2} base={14} />
      <Box x={199} y={94} w={48} d={44} h={30} floors={1} glass="url(#lo-gold-l)" glassR="url(#lo-gold-r)" mullions={3} garden />
      <Palm x={264} y={270} s={1.1} flip /><Palm x={290} y={256} s={.85} />
    </> : kind === 'mid-rise' ? <>
      <Palm x={110} y={262} s={1.1} /><Palm x={132} y={276} s={.85} flip />
      <Box x={200} y={280} w={92} d={78} h={124} floors={9} mullions={3} base={14} garden />
      <Palm x={276} y={272} s={1.05} flip /><Shrub x={250} y={286} />
    </> : kind === 'boutique' ? <>
      <Palm x={104} y={266} s={1.1} /><Shrub x={132} y={276} />
      <Box x={200} y={282} w={108} d={84} h={78} floors={4} mullions={4} base={16} garden />
      <Palm x={284} y={274} s={1.05} flip /><Palm x={306} y={258} s={.8} />
    </> : kind === 'townhouse' ? <>
      <Palm x={92} y={258} /><Shrub x={112} y={274} />
      {[2, 1, 0].map(i => <Box key={i} x={262 - i * 36 * C} y={286 - i * 36 * S} w={36} d={72} h={80 - (i % 2) * 10} floors={2} mullions={1} glass="url(#lo-wall-l)" glassR="url(#lo-glass-r)" slab="#ffffff" garden={i !== 1} />)}
      <Palm x={300} y={262} s={1.05} flip /><Shrub x={276} y={278} />
    </> : <>
      {/* single-family and villa: two-storey modern home with flat roofs and a pool */}
      <Palm x={92} y={262} s={kind === 'villa' ? 1.2 : 1} /><Palm x={116} y={280} s={.85} flip />
      <Pool x={kind === 'villa' ? 300 : 286} y={kind === 'villa' ? 278 : 276} w={kind === 'villa' ? 58 : 42} d={kind === 'villa' ? 34 : 26} />
      {kind === 'villa' ? <>
        <Box x={196} y={284} w={140} d={96} h={38} mullions={5} glass="url(#lo-wall-l)" glassR="url(#lo-glass-r)" />
        <Box x={190} y={240} w={96} d={74} h={32} mullions={3} glass="url(#lo-glass-l)" glassR="url(#lo-wall-r)" />
        <Box x={190} y={213} w={106} d={84} h={4} glass="#f8f5ee" glassR="#ffffff" />
      </> : <>
        <Box x={196} y={282} w={112} d={80} h={36} mullions={4} glass="url(#lo-wall-l)" glassR="url(#lo-glass-r)" />
        <Box x={192} y={240} w={76} d={62} h={32} mullions={3} glass="url(#lo-glass-l)" glassR="url(#lo-wall-r)" />
        <Box x={192} y={213} w={86} d={72} h={4} glass="#f8f5ee" glassR="#ffffff" />
      </>}
      <Palm x={kind === 'villa' ? 330 : 316} y={250} s={kind === 'villa' ? 1.15 : 1} flip />{kind === 'villa' && <Palm x={64} y={248} s={.9} />}
      <Shrub x={150} y={292} /><Shrub x={238} y={296} r={5} />
    </>}
  </svg>;
}
