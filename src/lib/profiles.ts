// Profile pages for the typical budget profiles in market-examples.ts: URL, score, related profiles and FAQs.
// Everything here is derived from the profile data; nothing describes or identifies a specific home.
import { areas, isBrickellArea, budgetSteps, floorBands, layout, layoutWords, priceRange, sqftRange, type AreaKey, type FloorBand } from './market-segments';
import { marketExamples, profileTypes, purposes, snapshotDate, type MarketExample, type ProfileType } from './market-examples';
import { areaInfo } from './areas';

const areaNames: Record<AreaKey, string> = Object.fromEntries(Object.entries(areaInfo).map(([k, v]) => [k, v.name])) as Record<AreaKey, string>;

const areaSlugs: Record<AreaKey, string> = { core: 'brickell-financial-core', bay: 'brickell-bay-side', river: 'brickell-river-side', west: 'west-brickell', south: 'south-brickell', key: 'brickell-key', roads: 'the-roads', edgewater: 'edgewater', wynwood: 'wynwood-buena-vista', midtown: 'midtown-design-district', ues: 'upper-east-side', grove: 'coconut-grove', gables: 'coral-gables', beach: 'miami-beach', sunny: 'sunny-isles-beach', downtown: 'downtown-miami', aventura: 'aventura', keyb: 'key-biscayne', sobe: 'south-beach', venetian: 'venetian-islands', fisher: 'fisher-island', surfside: 'surfside', balharbour: 'bal-harbour', nmb: 'north-miami-beach', shores: 'miami-shores', doral: 'doral', lakes: 'miami-lakes', hallandale: 'hallandale-beach', hollywood: 'hollywood-beach' };
export const typeNoun: Record<ProfileType, string> = { studio: 'studio', condo: 'condo', 'luxury-condo': 'luxury condo', townhouse: 'townhouse', penthouse: 'penthouse', 'new-construction': 'new-construction condo', 'single-family': 'house', 'branded-residence': 'branded condo' };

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
  midtown: { href: '/homes/tags/arts-design-districts/', label: 'Homes near the arts districts' },
  ues: { href: '/homes/tags/arts-design-districts/', label: 'Homes near the arts districts' },
  grove: { href: '/homes/tags/leafy-low-rise/', label: 'Leafy, low-rise neighbourhoods' },
  gables: { href: '/homes/tags/leafy-low-rise/', label: 'Leafy, low-rise neighbourhoods' },
  beach: { href: '/homes/tags/beach-life/', label: 'Beach-life homes' },
  sunny: { href: '/homes/tags/beach-life/', label: 'Beach-life homes' },
  downtown: { href: '/brickell-vs-downtown-miami/', label: 'Brickell vs Downtown Miami' },
  aventura: { href: '/homes/tags/waterfront-bay-views/', label: 'Homes near the water' },
  keyb: { href: '/homes/tags/beach-life/', label: 'Beach-life homes' },
  sobe: { href: '/homes/tags/beach-life/', label: 'Beach-life homes' },
  venetian: { href: '/waterfront-living-in-miami/', label: 'Waterfront living in Miami' },
  fisher: { href: '/waterfront-living-in-miami/', label: 'Waterfront living in Miami' },
  surfside: { href: '/homes/tags/beach-life/', label: 'Beach-life homes' },
  balharbour: { href: '/homes/tags/beach-life/', label: 'Beach-life homes' },
  nmb: { href: '/homes/', label: 'All profiles by budget' },
  shores: { href: '/homes/tags/leafy-low-rise/', label: 'Leafy, low-rise neighbourhoods' },
  doral: { href: '/homes/', label: 'All profiles by budget' },
  lakes: { href: '/homes/', label: 'All profiles by budget' },
  hallandale: { href: '/homes/', label: 'All profiles by budget' },
  hollywood: { href: '/homes/tags/beach-life/', label: 'Beach-life homes' }
};
export const budgetBand = (x: MarketExample): 'under-1m' | '1m-2m' | '2m-plus' => x.priceMax <= 1_000_000 ? 'under-1m' : x.priceMax <= 2_000_000 ? '1m-2m' : '2m-plus';
const budgetGuides = { 'under-1m': { href: '/brickell-condos-under-1m/', label: 'Brickell condos under $1M' }, '1m-2m': { href: '/brickell-condos-1m-2m/', label: 'Brickell condos from $1M to $2M' }, '2m-plus': { href: '/luxury-condos/', label: 'Brickell condos above $2M' } };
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

// Search-language place for titles and H1s: what buyers type ("Brickell … near the Miami River").
const searchPlace: Partial<Record<AreaKey, { place: string; near?: string }>> = {
  core: { place: 'Brickell', near: 'in the Financial District' },
  bay: { place: 'Brickell', near: 'on the Bay' },
  river: { place: 'Brickell', near: 'Near the Miami River' },
  south: { place: 'South Brickell' },
  key: { place: 'Brickell Key' },
  west: { place: 'West Brickell' },
  roads: { place: 'The Roads', near: 'Near Brickell' },
  wynwood: { place: 'Wynwood and Buena Vista' },
  midtown: { place: 'Midtown Miami', near: 'by the Design District' },
  sunny: { place: 'Sunny Isles Beach' }
};
const placeOf = (x: MarketExample) => searchPlace[x.area] ?? { place: titleCase(areaNames[x.area]) };

// Uniqueness: the same kind, area and price band can repeat; add the floor band, then the size band.
// 0 = base, 1 = with floor band, 2 = with size band.
type Variant = 0 | 1 | 2;
const kindAt = (x: MarketExample, v: Variant, long: boolean) => `${v === 1 ? `${floorWord[x.floorBand]} ` : ''}${long ? longKind(x) : shortKind(x)}`;
// Title: "{Place} {Kind}s for Sale {Near} | $X–$Y". Plural, like the H1: a profile is a class of homes, never one listing.
// Drops the longer parts until it fits 60 characters; "for Sale" goes last, before the price.
const titleAt = (x: MarketExample, v: Variant) => {
  const { place, near } = placeOf(x);
  const tail = ` | ${priceRange(x)}${v === 2 ? `, ${sqftRange(x)}` : ''}`;
  // The place qualifier (Near) tells similar Brickell profiles apart, so it outranks "for Sale" when space runs out.
  const options = [[true, true, true], [false, true, true], [true, true, false], [false, true, false], [true, false, true], [false, false, true], [true, false, false], [false, false, false]] as const;
  for (const [long, withNear, forSale] of options) {
    const t = `${place} ${kindAt(x, v, long)}s${forSale ? ' for Sale' : ''}${withNear && near ? ` ${near}` : ''}${tail}`;
    if (t.length <= 60) return t;
  }
  return `${place} ${kindAt(x, v, false)}s${tail}`;
};
const variants = new Map<string, Variant>();
for (const v of [0, 1, 2] as Variant[]) {
  const pending = marketExamples.filter(x => !variants.has(x.code));
  const at = new Map(pending.map(x => [x.code, titleAt(x, v)]));
  const taken = new Set([...variants.entries()].map(([code, vv]) => titleAt(marketExamples.find(y => y.code === code)!, vv)));
  for (const x of pending) {
    const t = at.get(x.code)!;
    const clash = taken.has(t) || pending.some(y => y.code !== x.code && at.get(y.code) === t);
    if (!clash || v === 2) variants.set(x.code, v);
  }
}
const variantOf = (x: MarketExample) => variants.get(x.code) ?? 0;

export const profileTitle = (x: MarketExample) => titleAt(x, variantOf(x));
// H1: "{Floor?} {N}-Bedroom {Type}s in {Place} {Near}, $X–$Y" — the kind first, in the plural a buyer searches for.
// A profile stands for a class of homes, never one listing, so the H1 names the class and its typical price band.
export const profileH1 = (x: MarketExample) => {
  const v = variantOf(x);
  const { place, near } = placeOf(x);
  const at = near?.startsWith('in the ') ? `${place}’s ${near.slice(7)}` : `${place}${near ? ` ${near}` : ''}`;
  return `${kindAt(x, v, true)}s in ${at}, ${priceRange(x)}${v === 2 ? ` (${sqftRange(x)})` : ''}`;
};
export const profileCrumb = (x: MarketExample) => `${shortKind(x)}, ${priceRange(x)}`;
// "Where" in running text: "Brickell’s Financial District", "Brickell near the Miami River", "Coral Gables".
const placeText = (x: MarketExample, withNear = true) => {
  const { place, near } = placeOf(x);
  return withNear && near ? (near.startsWith('in the ') ? `${place}’s ${near.slice(7)}` : `${place} ${near.charAt(0).toLowerCase()}${near.slice(1)}`) : place;
};
const kindWords = (x: MarketExample) => x.beds === 0 ? (x.type === 'studio' ? 'studio' : `studio ${typeNoun[x.type]}`) : `${x.beds}-bedroom ${typeNoun[x.type]}`;
// The buyer's search in their own words. "For sale" describes what they are looking for; the page answers with a
// typical profile and never presents itself as a listing.
export const profileSearch = (x: MarketExample) => `${kindWords(x)}s for sale in ${placeText(x)}`;
const describe = (x: MarketExample, withScore: boolean) => {
  const floor = floorBands[x.floorBand].label.split(' (')[0].toLowerCase();
  const checks = x.bestFor.includes('investment') ? 'ownership costs and rental-rule checks' : 'ownership costs and buyer checks';
  const score = withScore ? ` Profile Score ${profileScore(x).overall}/100.` : '';
  const look = (n: boolean) => `Looking for ${kindWords(x)}s for sale in ${placeText(x, n)}? `;
  const body = (c: string) => `See what ${priceRange(x)} typically buys: ${sqftRange(x)}, ${floor}, ${c}.${score}`;
  const shortChecks = checks.replace('ownership costs and ', '');
  return [look(true) + body(checks), look(true) + body(shortChecks), look(false) + body(checks), look(false) + body(shortChecks), body(checks)]
    .find(t => t.length <= 160) ?? fit(look(false) + body(shortChecks), 160);
};
// Built lazily and in one pass: this module also ships to the browser, and an all-pairs check here
// once blocked the home page's main thread for ~10 s on phones.
let descClash: Set<string> | null = null;
const clashes = () => {
  if (descClash) return descClash;
  const byText = new Map<string, string[]>();
  for (const x of marketExamples) { const t = describe(x, false); byText.set(t, [...(byText.get(t) ?? []), x.code]); }
  return descClash = new Set([...byText.values()].filter(c => c.length > 1).flat());
};
export const profileDescription = (x: MarketExample) => describe(x, clashes().has(x.code));

export function profileFaqs(x: MarketExample) {
  const area = areas[x.area].label;
  const kind = profileKind(x);
  const where = x.floorBand === 'ground' ? 'at ground level' : `on a ${floorBands[x.floorBand].label.toLowerCase()}`;
  return [
    { id: 'faq-budget', question: `What does ${priceRange(x)} buy in ${area}?`, answer: `In this profile, ${priceRange(x)} typically buys a ${layoutWords(x)} ${typeNoun[x.type]} of ${sqftRange(x)}, ${where}. ${x.fitsWho}` },
    { id: 'faq-costs', question: `Which monthly costs should I check for a ${kind} at this budget?`, answer: isHouse(x)
      ? `On a ${priceRange(x)} house in ${area}, add property taxes reassessed after purchase, homeowners and flood insurance, and upkeep of roof, systems and grounds.`
      : `On a ${priceRange(x)} ${kind} in ${area}, add the monthly association fee, any special assessment, unit insurance and property taxes reassessed after purchase.` },
    { id: 'faq-rent', question: `Is this ${kind} profile suited to renting it out?`, answer: x.bestFor.includes('investment')
      ? `Often, yes: ${area} ${kind}s at ${priceRange(x)} draw renters. Confirm lease minimums in the ${isHouse(x) ? 'local and association rules' : 'association documents'} first.`
      : `It suits ${x.bestFor.map(p => purposes[p].toLowerCase()).join(' or ')} more than renting. Check the ${isHouse(x) ? 'local' : 'association'} lease rules if you may rent later.` },
    { id: 'faq-specific', question: `Is ${x.code} a specific home?`, answer: `No. ${x.code} is a typical profile banded from the public Miami market in ${snapshotLabel}. It describes what ${priceRange(x)} usually buys in ${area}, not a specific home or an offer.` },
    { id: 'faq-next', question: `How do I get ${kind} options like ${x.code}?`, answer: `Use the form below: ${priceRange(x)}, ${typeNoun[x.type]} and ${floorBands[x.floorBand].label.toLowerCase()} are prefilled. Qualified buyers are introduced to a licensed Florida real estate professional.` }
  ];
}

export const profileBracket = (x: MarketExample): [string, string] => {
  const below = [...budgetSteps].reverse().find(n => n <= x.priceMin);
  const above = budgetSteps.find(n => n >= x.priceMax);
  return [below ? String(below) : 'any', above ? String(above) : 'any'];
};

// Card data for the horizontal profile rail (src/components/ProfileRail.tsx).
export const railItem = (x: MarketExample) => {
  const sc = profileScore(x);
  return { href: profilePath(x), code: x.code, meta: `${x.code} · ${profileTypes[x.type].label} · ${areas[x.area].label}`, headline: x.headline, price: priceRange(x), priceMin: x.priceMin, facts: `${layout(x)} · ${floorBands[x.floorBand].label} · ${sqftRange(x)}`, score: sc.overall, label: sc.label };
};

/**
 * Same-layout siblings: profiles in the same area with the same bedrooms and type. Shown side by side so each
 * profile page states, from its own fields, how it differs from the near-identical options buyers also see.
 */
export function layoutSiblings(x: MarketExample, limit = 3): MarketExample[] {
  const mid = (y: MarketExample) => (y.priceMin + y.priceMax) / 2;
  return marketExamples.filter(y => y.code !== x.code && y.area === x.area && y.beds === x.beds && y.type === x.type)
    .sort((a, b) => Math.abs(mid(a) - mid(x)) - Math.abs(mid(b) - mid(x)) || a.code.localeCompare(b.code)).slice(0, limit);
}

/** Price per sq ft at the band midpoints, rounded to $10. A band figure, not a unit price. */
export const midPpsf = (x: MarketExample): number => Math.round(((x.priceMin + x.priceMax) / 2) / ((x.sqftMin + x.sqftMax) / 2) / 10) * 10;

const waterWords: Record<NonNullable<MarketExample['water']>, string> = { bay: 'on the bay', ocean: 'on the ocean', 'near-ocean': 'a few blocks from the ocean', river: 'on the river', waterway: 'on a canal or the Intracoastal' };
export const waterText = (x: MarketExample): string => x.water ? waterWords[x.water] : 'no water setting recorded';

/** One sentence per sibling naming the fields that actually differ. */
export function siblingDifference(x: MarketExample, y: MarketExample): string {
  const parts: string[] = [];
  const px = (x.priceMin + x.priceMax) / 2, py = (y.priceMin + y.priceMax) / 2;
  if (py !== px) parts.push(`${py > px ? 'costs more' : 'costs less'} (${priceRange(y)})`);
  const sx = (x.sqftMin + x.sqftMax) / 2, sy = (y.sqftMin + y.sqftMax) / 2;
  if (sy !== sx) parts.push(`is ${sy > sx ? 'larger' : 'smaller'} (${sqftRange(y)})`);
  if (y.floorBand !== x.floorBand) parts.push(`sits on a different floor band (${floorBands[y.floorBand].label.toLowerCase()})`);
  if ((y.water ?? '') !== (x.water ?? '')) parts.push(y.water ? `is ${waterWords[y.water]}` : 'has no water setting recorded');
  const ppx = midPpsf(x), ppy = midPpsf(y);
  if (ppy !== ppx) parts.push(`works out at about $${ppy.toLocaleString('en-US')} per sq ft against $${ppx.toLocaleString('en-US')} here`);
  return parts.length ? parts.join(', ') : 'matches this profile on price, size, floor band and water setting';
}
