// Data for the /compare/ page and "Better options". Loaded with dynamic import() only, so ordinary pages do not
// download the profile list. Everything is banded or measured at public reference points, never at a home.
import { marketExamples, profileTypes, purposes, type MarketExample } from './market-examples';
import { profilePath, profileScore, profileTitle } from './profiles';
import { matchProfile, queryToCriteria, type Criteria } from './match';
import { areas, floorBands, layout, priceRange, sqftRange } from './market-segments';
import { rentBenchmark } from './rent-benchmarks';
import { themeById } from './lifestyle/themes';
import { areaInfo, areaPath, isAreaPublished } from './areas';
import lifestyle from '../data/lifestyle-profiles.json';
import factsRaw from '../data/compare-facts.json';

type Facts = { from: string; drive: { core: number | null; mia: number | null; fll: number | null }; flood: string | null; evac: string | null; carFree: number | null };
const facts = (factsRaw as unknown as { facts: Record<string, Facts> }).facts;
const scores = (lifestyle as unknown as { scores: Record<string, Record<string, number>> }).scores;
export const factsFor = (x: MarketExample): Facts | undefined => (x.zone ? facts[x.zone] : undefined) ?? facts[`area:${x.area}`];

export const byCode = (code: string) => marketExamples.find(x => x.code === code.toUpperCase());
export const hasCriteria = (c: Criteria) => c.needs.length > 0 || !!c.min || !!c.max;

// A cell: what to show, and a number to rank on (higher is better) when "best in row" makes sense.
export type Cell = { text: string; rank?: number; href?: string };
export type Row = { label: string; cells: Cell[]; note?: string };
export type Group = { title: string; rows: Row[] };

const mid = (a: number, b: number) => (a + b) / 2;
const usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
const water: Record<string, string> = { bay: 'On the bay', ocean: 'On the ocean', 'near-ocean': 'A few blocks from the ocean', river: 'On the river', waterway: 'On a canal or the Intracoastal' };
const drive = (m: number | null | undefined) => m == null ? { text: 'Not measured' } : { text: `${m} min`, rank: -m };

export function compareGroups(xs: MarketExample[], c: Criteria): Group[] {
  const sc = xs.map(profileScore);
  const f = xs.map(factsFor);
  const themeIds = [...new Set(xs.flatMap(x => Object.keys(scores[x.code] ?? {}).filter(k => k.startsWith('theme:'))))]
    .sort((a, b) => Math.max(...xs.map(x => scores[x.code]?.[b] ?? 0)) - Math.max(...xs.map(x => scores[x.code]?.[a] ?? 0)));
  const rents = xs.map(x => x.bestFor.includes('investment') ? rentBenchmark(x) : undefined);
  const groups: Group[] = [
    { title: 'Price & budget', rows: [
      { label: 'Price band', cells: xs.map(x => ({ text: priceRange(x) })) },
      { label: 'Price per sq ft (band midpoints)', cells: xs.map(x => { const v = mid(x.priceMin, x.priceMax) / mid(x.sqftMin, x.sqftMax); return { text: `about ${usd(v)}`, rank: -v }; }), note: 'Midpoint of the price band ÷ midpoint of the size band. A rough guide, not a valuation.' },
      ...(hasCriteria(c) ? [
        { label: 'Your match', cells: xs.map(x => { const m = matchProfile(x, c); return { text: `${m.score}%`, rank: m.score }; }) },
        { label: 'Budget fit', cells: xs.map(x => ({ text: matchProfile(x, c).reasons.slice(-1)[0] ?? '' })) }
      ] : [])
    ] },
    { title: 'The home', rows: [
      { label: 'Home type', cells: xs.map(x => ({ text: profileTypes[x.type].label })) },
      { label: 'Layout', cells: xs.map(x => ({ text: layout(x) })) },
      { label: 'Interior size', cells: xs.map(x => ({ text: sqftRange(x), rank: mid(x.sqftMin, x.sqftMax) })) },
      { label: 'Floor', cells: xs.map(x => ({ text: floorBands[x.floorBand].label })) },
      { label: 'Construction', cells: xs.map(x => ({ text: x.preConstruction ? 'Pre-construction' : x.newBuild ? 'New build' : 'Resale' })) },
      { label: 'Water setting', cells: xs.map(x => ({ text: x.water ? water[x.water] : '—' })) }
    ] },
    { title: 'Location (area level)', rows: [
      { label: 'Area', cells: xs.map(x => ({ text: areas[x.area].label, href: isAreaPublished(x.area) ? areaPath(x.area) : undefined })) },
      { label: 'Measured from', cells: f.map(v => ({ text: v?.from ?? '—' })), note: 'Public reference points in the area, not the address of a home.' },
      { label: 'Drive to the financial core', cells: f.map(v => drive(v?.drive.core)) },
      { label: 'Drive to Miami airport (MIA)', cells: f.map(v => drive(v?.drive.mia)) },
      { label: 'Drive to Fort Lauderdale airport', cells: f.map(v => drive(v?.drive.fll)) },
      { label: 'FEMA flood zone', cells: f.map(v => ({ text: v?.flood ?? 'Not mapped' })), note: 'County layers at the reference point; the zone of a specific building can differ.' },
      { label: 'Hurricane evacuation zone', cells: f.map(v => ({ text: v?.evac ?? 'None' })) },
      { label: 'Car-Free Index', cells: f.map(v => v?.carFree == null ? { text: '—' } : { text: `${v.carFree}/100`, rank: v.carFree }) }
    ] },
    { title: 'Lifestyle (scores above 80)', rows: themeIds.length ? themeIds.map(id => ({
      label: themeById(id.slice(6))?.label ?? id.slice(6),
      cells: xs.map(x => { const v = scores[x.code]?.[id]; return v ? { text: `${v}/100`, rank: v } : { text: '—', rank: 0 }; })
    })) : [{ label: 'Stand-out lifestyle factors', cells: xs.map(() => ({ text: 'None above 80' })) }] },
    { title: 'Scores', rows: [
      { label: 'Profile Score', cells: sc.map(s => ({ text: `${s.overall}/100 · ${s.label}`, rank: s.overall })) },
      ...sc[0].parts.map((p, i) => ({ label: `${p.name} (${p.weight}%)`, cells: sc.map(s => ({ text: `${s.parts[i].value}/100`, rank: s.parts[i].value })) }))
    ] },
    ...(rents.some(Boolean) ? [{ title: 'As a rental (public benchmarks)', rows: [
      { label: 'HUD rent baseline', cells: rents.map(r => r ? { text: `${usd(r.rent)}/month` } : { text: 'Not an investment profile' }) },
      { label: 'Gross yield at that rent', cells: rents.map(r => r && r.yieldRange[1] <= 12 ? { text: `${r.yieldRange[0]}%–${r.yieldRange[1]}%`, rank: r.yieldRange[0] } : { text: '—' }) }
    ] }] : []),
    { title: 'Who it fits', rows: [
      { label: 'Best suited to', cells: xs.map(x => ({ text: x.bestFor.map(p => purposes[p]).join(', ') })) },
      { label: 'Fits', cells: xs.map(x => ({ text: x.fitsWho })) }
    ] }
  ];
  return groups;
}

export const columnHead = (x: MarketExample) => ({ code: x.code, title: profileTitle(x).split(' | ')[0], href: profilePath(x), headline: x.headline, area: areaInfo[x.area].name });
export { queryToCriteria };

// ---- "Better options": up to one profile per angle, only when a real candidate exists ----
export type Better = { angle: 'more-space' | 'lower-price' | 'other-area' | 'higher-score'; label: string; why: string; x: MarketExample };
const ground = (y: MarketExample) => y.type === 'single-family' || y.type === 'townhouse';
const overlaps = (a0: number, a1: number, b0: number, b1: number) => a0 < b1 && b0 < a1;
export function betterOptions(x: MarketExample, c: Criteria): Better[] {
  const pool = marketExamples.filter(y => y.code !== x.code);
  const s = profileScore(x).overall;
  const ps = (y: MarketExample) => profileScore(y).overall;
  const out: Better[] = [];
  const used = new Set<string>();
  const take = (b: Omit<Better, 'x'>, list: MarketExample[], by: (y: MarketExample) => number) => {
    const y = list.filter(z => !used.has(z.code)).sort((a, b2) => by(b2) - by(a))[0];
    if (y) { used.add(y.code); out.push({ ...b, x: y }); }
  };
  take({ angle: 'more-space', label: 'More space, same budget', why: '' },
    pool.filter(y => y.beds === x.beds && y.type === x.type && overlaps(y.priceMin, y.priceMax, x.priceMin, x.priceMax) && y.sqftMin >= x.sqftMax),
    y => (y.area === x.area ? 1e7 : 0) + mid(y.sqftMin, y.sqftMax) * 1000 + ps(y));
  take({ angle: 'lower-price', label: 'Lower price, similar size', why: '' },
    pool.filter(y => y.beds === x.beds && ground(y) === ground(x) && overlaps(y.sqftMin, y.sqftMax, x.sqftMin, x.sqftMax) && y.priceMax <= x.priceMin),
    // The nearest cheaper band, same area first: a small saving on a like-for-like home, not the cheapest anywhere.
    y => (y.area === x.area ? 1e7 : 0) + y.priceMin + ps(y));
  if (hasCriteria(c)) take({ angle: 'other-area', label: 'Your needs, another area', why: '' },
    pool.filter(y => y.area !== x.area && y.beds === x.beds && ground(y) === ground(x)), y => matchProfile(y, c).score * 1000 + ps(y));
  else take({ angle: 'other-area', label: 'Same layout, another area', why: '' },
    pool.filter(y => y.area !== x.area && y.beds === x.beds && ground(y) === ground(x) && overlaps(y.priceMin, y.priceMax, x.priceMin, x.priceMax) && ps(y) >= s), ps);
  take({ angle: 'higher-score', label: 'Higher Profile Score', why: '' },
    pool.filter(y => y.beds === x.beds && ground(y) === ground(x) && ps(y) > s && Math.abs(mid(y.priceMin, y.priceMax) - mid(x.priceMin, x.priceMax)) <= Math.max(150_000, 0.2 * mid(x.priceMin, x.priceMax))), ps);
  return out.map(b => ({ ...b, why: whyText(b.angle, x, b.x, c) }));
}
function whyText(angle: Better['angle'], x: MarketExample, y: MarketExample, c: Criteria) {
  if (angle === 'more-space') return `${sqftRange(y)} vs ${sqftRange(x)}, ${priceRange(y)}`;
  if (angle === 'lower-price') return `${priceRange(y)} vs ${priceRange(x)}, ${sqftRange(y)}`;
  if (angle === 'other-area') return hasCriteria(c) ? `${areas[y.area].label} · your match ${matchProfile(y, c).score}%` : `${areas[y.area].label} · ${priceRange(y)}`;
  return `${profileScore(y).overall}/100 vs ${profileScore(x).overall}/100 · ${priceRange(y)}`;
}

// Gains (up) and drawbacks (down) of an alternative against this profile, from banded fields only:
// where the price band starts, the size band midpoint, the Profile Score, and the area (neutral).
export type Delta = { dir: 'up' | 'down' | 'info'; text: string };
export function deltas(x: MarketExample, y: MarketExample): Delta[] {
  const out: Delta[] = [];
  const dp = y.priceMin - x.priceMin;
  if (dp) out.push({ dir: dp < 0 ? 'up' : 'down', text: `Starts ${usd(Math.abs(dp))} ${dp < 0 ? 'lower' : 'higher'}` });
  const ds = Math.round((mid(y.sqftMin, y.sqftMax) - mid(x.sqftMin, x.sqftMax)) / 10) * 10;
  if (Math.abs(ds) >= 50) out.push({ dir: ds > 0 ? 'up' : 'down', text: `${ds > 0 ? '+' : '−'}${Math.abs(ds).toLocaleString('en-US')} sq ft` });
  const dsc = profileScore(y).overall - profileScore(x).overall;
  if (dsc) out.push({ dir: dsc > 0 ? 'up' : 'down', text: `Profile Score ${profileScore(y).overall} vs ${profileScore(x).overall}` });
  if (y.area !== x.area) out.push({ dir: 'info', text: areas[y.area].label });
  return out;
}
