// Profile pages for the typical budget profiles in market-examples.ts: URL, score, related profiles and FAQs.
// Everything here is derived from the profile data; nothing describes or identifies a specific home.
import { areas, isBrickellArea, budgetSteps, floorBands, layoutWords, notice, priceRange, sqftRange, type AreaKey, type FloorBand } from './market-segments';
import { marketExamples, purposes, snapshotDate, type MarketExample, type ProfileType } from './market-examples';
import { areaInfo } from './areas';

const areaNames: Record<AreaKey, string> = Object.fromEntries(Object.entries(areaInfo).map(([k, v]) => [k, v.name])) as Record<AreaKey, string>;

const areaSlugs: Record<AreaKey, string> = { core: 'brickell-financial-core', bay: 'brickell-bay-side', river: 'brickell-river-side', west: 'west-brickell', south: 'south-brickell', key: 'brickell-key', roads: 'the-roads', edgewater: 'edgewater', wynwood: 'wynwood-buena-vista', ues: 'upper-east-side', grove: 'coconut-grove', gables: 'coral-gables', beach: 'miami-beach', sunny: 'sunny-isles-beach', downtown: 'downtown-miami', aventura: 'aventura', keyb: 'key-biscayne' };
const typeNoun: Record<ProfileType, string> = { studio: 'studio', condo: 'condo', 'luxury-condo': 'luxury condo', townhouse: 'townhouse', penthouse: 'penthouse', 'new-construction': 'new-construction condo', 'single-family': 'house', 'branded-residence': 'branded condo' };

export const isHouse = (x: MarketExample) => x.type === 'single-family';
export const profileKind = (x: MarketExample) => x.beds === 0 ? 'studio' : `${x.beds}-bed ${typeNoun[x.type]}`;
export const profileSlug = (x: MarketExample) => `${x.code.toLowerCase()}-${profileKind(x).replace(/[^a-z0-9]+/g, '-')}-${areaSlugs[x.area]}`;
export const profilePath = (x: MarketExample) => `/homes/${profileSlug(x)}/`;
export const profileBySlug = (slug: string) => marketExamples.find(x => profileSlug(x) === slug);
export const snapshotLabel = new Date(`${snapshotDate}T00:00:00Z`).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });

// Profile Score: a relative comparison within this set of profiles, not an appraisal or a neighbourhood rating.
const mid = (a: number, b: number) => (a + b) / 2;
const pricePerSqft = (x: MarketExample) => mid(x.priceMin, x.priceMax) / mid(x.sqftMin, x.sqftMax);
const sqftPerRoom = (x: MarketExample) => mid(x.sqftMin, x.sqftMax) / Math.max(x.beds, 1);
const percentile = (value: number, all: number[], higherIsBetter: boolean) => {
  const better = all.filter(v => (higherIsBetter ? v < value : v > value)).length;
  return Math.round(40 + 60 * better / Math.max(all.length - 1, 1));
};
const outlookScore: Record<FloorBand, number> = { low: 55, mid: 75, high: 92, ground: 88, various: 70 };

export type ProfileScore = { overall: number; label: string; parts: { name: string; weight: number; value: number; explain: string }[] };
export function profileScore(x: MarketExample): ProfileScore {
  const value = percentile(pricePerSqft(x), marketExamples.map(pricePerSqft), false);
  const space = percentile(sqftPerRoom(x), marketExamples.map(sqftPerRoom), true);
  const outlook = outlookScore[x.floorBand];
  const overall = Math.round(value * 0.4 + space * 0.35 + outlook * 0.25);
  const label = overall >= 85 ? 'Excellent' : overall >= 70 ? 'Strong' : overall >= 55 ? 'Good' : 'Fair';
  return { overall, label, parts: [
    { name: 'Value for money', weight: 40, value, explain: `About $${Math.round(pricePerSqft(x)).toLocaleString('en-US')} per sqft at band midpoints, compared with the other profiles.` },
    { name: 'Space', weight: 35, value: space, explain: `About ${Math.round(sqftPerRoom(x)).toLocaleString('en-US')} sqft per ${x.beds ? 'bedroom' : 'studio'}, compared with the other profiles.` },
    { name: 'Outlook & privacy', weight: 25, value: outlook, explain: `${floorBands[x.floorBand].label}: higher floors and houses usually offer more outlook and privacy.` }
  ] };
}
export const scoreNote = 'Profile Score compares this profile with the other typical profiles on this site: value for money 40%, space 35%, outlook and privacy 25%. It is not an appraisal, a price opinion or a neighbourhood rating.';

export function relatedProfiles(x: MarketExample, limit = 6): MarketExample[] {
  const band = (y: MarketExample) => budgetSteps.findIndex(n => n >= y.priceMax);
  return marketExamples.filter(y => y.code !== x.code)
    .map(y => ({ y, s: (y.area === x.area ? 2 : 0) + (y.beds === x.beds ? 2 : 0) + (y.type === x.type ? 1 : 0) - Math.abs(band(y) - band(x)) }))
    .sort((a, b) => b.s - a.s || a.y.priceMin - b.y.priceMin).slice(0, limit).map(r => r.y);
}

export const areaGuide: Record<AreaKey, { href: string; label: string }> = {
  core: { href: '/brickell-core/', label: 'Brickell Core area guide' },
  bay: { href: '/brickell-bay-drive/', label: 'Brickell Bay Drive area guide' },
  south: { href: '/south-brickell/', label: 'South Brickell area guide' },
  river: { href: '/north-brickell-miami-river/', label: 'North Brickell and Miami River area guide' },
  key: { href: '/brickell-key/', label: 'Brickell Key area guide' },
  west: { href: '/buying-a-home-in-brickell/', label: 'Buying a home in Brickell' },
  roads: { href: '/buying-a-home-in-brickell/', label: 'Buying a home in Brickell' },
  edgewater: { href: '/homes/tags/arts-design-districts/', label: 'Homes near the arts districts' },
  wynwood: { href: '/homes/tags/arts-design-districts/', label: 'Homes near the arts districts' },
  ues: { href: '/homes/tags/arts-design-districts/', label: 'Homes near the arts districts' },
  grove: { href: '/homes/tags/leafy-low-rise/', label: 'Leafy, low-rise neighbourhoods' },
  gables: { href: '/homes/tags/leafy-low-rise/', label: 'Leafy, low-rise neighbourhoods' },
  beach: { href: '/homes/tags/beach-life/', label: 'Beach-life homes' },
  sunny: { href: '/homes/tags/beach-life/', label: 'Beach-life homes' },
  downtown: { href: '/brickell-vs-downtown-miami/', label: 'Brickell vs Downtown Miami' },
  aventura: { href: '/homes/tags/waterfront-bay-views/', label: 'Homes near the water' },
  keyb: { href: '/homes/tags/beach-life/', label: 'Beach-life homes' }
};
export const budgetBand = (x: MarketExample): 'under-1m' | '1m-2m' | '2m-plus' => x.priceMax <= 1_000_000 ? 'under-1m' : x.priceMax <= 2_000_000 ? '1m-2m' : '2m-plus';
const budgetGuides = { 'under-1m': { href: '/brickell-condos-under-1m/', label: 'Brickell condos under $1M' }, '1m-2m': { href: '/brickell-condos-1m-2m/', label: 'Brickell condos from $1M to $2M' }, '2m-plus': { href: '/brickell-condos-2m-plus/', label: 'Brickell condos above $2M' } };
export const budgetGuide = (x: MarketExample) => !isBrickellArea(x.area) ? { href: '/homes/', label: 'All profiles by budget' } : isHouse(x) ? { href: '/buying-a-home-in-brickell/', label: 'Buying a home in Brickell' } : budgetGuides[budgetBand(x)];

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const fit = (s: string, max: number) => s.length <= max ? s : `${s.slice(0, s.lastIndexOf(' ', max - 2)).replace(/[,;:·]$/, '')}…`;
const small = new Set(['and', 'of', 'the', 'in', 'on']);
const titleCase = (s: string) => s.split(' ').map((w, i) => i > 0 && small.has(w) ? w : cap(w)).join(' ');

// Search-facing names. No internal codes in titles, H1s or breadcrumbs; the code stays in the eyebrow.
const typeTitle: Record<ProfileType, string> = { studio: 'Studio', condo: 'Condo', 'luxury-condo': 'Luxury Condo', townhouse: 'Townhouse', penthouse: 'Penthouse', 'new-construction': 'New-Construction Condo', 'single-family': 'House', 'branded-residence': 'Branded Condo' };
const floorWord: Record<FloorBand, string> = { low: 'Low-Floor', mid: 'Mid-Floor', high: 'High-Floor', ground: 'Ground-Level', various: 'New-Tower' };
const shortArea: Partial<Record<AreaKey, string>> = { core: 'Brickell Core', bay: 'Brickell Bay', river: 'Brickell Riverside', wynwood: 'Wynwood', sunny: 'Sunny Isles' };
export const areaTitleName = (x: MarketExample) => shortArea[x.area] ?? titleCase(areaNames[x.area]);
const shortKind = (x: MarketExample) => x.beds === 0 ? 'Studio' : `${x.beds}-Bed ${typeTitle[x.type].replace('New-Construction Condo', 'New Condo')}`;
const longKind = (x: MarketExample) => x.beds === 0 ? (x.type === 'studio' ? 'Studio' : `Studio ${typeTitle[x.type]}`) : `${x.beds}-Bedroom ${typeTitle[x.type]}`;

// Uniqueness: the same kind, area and price band can repeat; add the floor band, then the size band.
// 0 = base, 1 = with floor band, 2 = with size band.
type Variant = 0 | 1 | 2;
const titleAt = (x: MarketExample, v: Variant) => `${v === 1 ? `${floorWord[x.floorBand]} ` : ''}${shortKind(x)} in ${areaTitleName(x)}, ${priceRange(x)}${v === 2 ? `, ${sqftRange(x)}` : ''}`;
const clash = (x: MarketExample, v: Variant) => marketExamples.some(y => y.code !== x.code && titleAt(y, v) === titleAt(x, v));
const variants = new Map<string, Variant>();
for (const x of marketExamples) variants.set(x.code, !clash(x, 0) ? 0 : !clash(x, 1) ? 1 : 2);
const variantOf = (x: MarketExample) => variants.get(x.code) ?? 0;

export const profileTitle = (x: MarketExample) => titleAt(x, variantOf(x));
export const profileH1 = (x: MarketExample) => {
  const v = variantOf(x);
  return `${v === 1 ? `${floorWord[x.floorBand]} ` : ''}${longKind(x)} in ${areaTitleName(x)}: What ${priceRange(x)} Buys${v === 2 ? ` (${sqftRange(x)})` : ''}`;
};
export const profileCrumb = (x: MarketExample) => `${shortKind(x)}, ${priceRange(x)}`;
export const profileDescription = (x: MarketExample) => fit(`What ${priceRange(x)} buys in ${areaNames[x.area]}: a typical ${layoutWords(x)} ${typeNoun[x.type]}, ${sqftRange(x)}, ${floorBands[x.floorBand].label.toLowerCase()}. Profile Score ${profileScore(x).overall}/100.`, 155);

export function profileFaqs(x: MarketExample) {
  const area = areas[x.area].label;
  const kind = profileKind(x);
  const where = x.floorBand === 'ground' ? 'at ground level' : `on a ${floorBands[x.floorBand].label.toLowerCase()}`;
  return [
    { id: 'faq-budget', question: `What does ${priceRange(x)} buy in ${area}?`, answer: `In this profile, ${priceRange(x)} typically buys a ${layoutWords(x)} ${typeNoun[x.type]} of ${sqftRange(x)}, ${where}. ${x.fitsWho}` },
    { id: 'faq-costs', question: `Which monthly costs should I check for a ${kind} at this budget?`, answer: isHouse(x)
      ? 'For a house, budget for property taxes after purchase, homeowners and flood insurance, upkeep of the roof, systems and grounds, and any neighbourhood association fee. Check the flood zone and get insurance quotes before making an offer.'
      : 'For a condo, check the monthly association fee and what it covers, any special assessments, the reserve position and recent inspections, unit insurance and property taxes after purchase. Ask for the current association documents before making an offer.' },
    { id: 'faq-rent', question: `Is this ${kind} profile suited to renting it out?`, answer: x.bestFor.includes('investment')
      ? `It is often considered for investment. Confirm minimum lease terms, rental frequency limits and approval rules in the ${isHouse(x) ? 'city, county and any association rules' : 'association documents'} before buying, and test the numbers with vacancy and all ownership costs.`
      : `It is mainly suited to ${x.bestFor.map(p => purposes[p].toLowerCase()).join(' or ')}. If you may rent it later, confirm the rental rules before buying.` },
    { id: 'faq-specific', question: `Is ${x.code} a specific home?`, answer: `No. ${x.code} is a typical profile banded from the public Miami market in ${snapshotLabel}. It describes what this budget usually buys, not a specific home or an offer. ${notice}` },
    { id: 'faq-next', question: 'How do I get options that match this profile?', answer: 'Send your needs with the form on this page. Budget range, home type and floor are prefilled from this profile and can be changed. Qualified buyers are introduced to a licensed Florida real estate professional, who shares matching options one-to-one.' }
  ];
}

export const profileBracket = (x: MarketExample): [string, string] => {
  const below = [...budgetSteps].reverse().find(n => n <= x.priceMin);
  const above = budgetSteps.find(n => n >= x.priceMax);
  return [below ? String(below) : 'any', above ? String(above) : 'any'];
};
