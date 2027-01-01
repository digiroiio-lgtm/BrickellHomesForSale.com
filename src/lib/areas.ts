// Neighbourhood pages for the typical profiles, ordered by search popularity.
// Popularity: Semrush, US Google monthly searches for "<area> homes/condos for sale", December 2026;
// score = 70% log search volume + 30% commercial value (volume × CPC), top = 100. Brickell sub-areas share
// Brickell's score (small offsets keep a stable order). Used only for ordering, never shown as a rating.
import { areas, isBrickellArea, priceRange, type AreaKey } from './market-segments';
import { marketExamples, type MarketExample } from './market-examples';
import { areaEditorial } from './area-editorial';

export const MIN_AREA_PROFILES = 3;

// nearby: the closest published neighbourhood page, linked from profiles while this area has too few profiles for its own page.
type AreaInfo = { slug: string; name: string; popularity: number; intro: string; guide?: { href: string; label: string }; nearby?: AreaKey };
export const areaInfo: Record<AreaKey, AreaInfo> = {
  beach: { slug: 'miami-beach', name: 'Miami Beach', popularity: 100, intro: 'South Beach and North Beach on the barrier island, from starter studios to high-floor bay-view condos, across the bay from Brickell; drive times depend on traffic.' },
  gables: { slug: 'coral-gables', name: 'Coral Gables', popularity: 94, intro: 'Tree-lined streets, strict zoning and a mix of family houses and low-rise condos, a short drive south-west of Brickell.' },
  grove: { slug: 'coconut-grove', name: 'Coconut Grove', popularity: 89, intro: 'A leafy bay-side village just south of Brickell, with parks, marinas, family houses and boutique buildings.' },
  core: { slug: 'brickell-financial-core', name: 'Brickell Financial Core', popularity: 80, intro: 'High-rise condos, offices, Brickell City Centre and Metromover stations within a few blocks of each other.', guide: { href: '/brickell-core/', label: 'Living in the Financial Core: street guide' } },
  bay: { slug: 'brickell-bay-side', name: 'Brickell Bay Side', popularity: 79.9, intro: 'Bay-facing towers along Brickell Avenue and Brickell Bay Drive, from older buildings to new residences.', guide: { href: '/brickell-bay-drive/', label: 'Living on Brickell Bay Drive: guide' } },
  south: { slug: 'south-brickell', name: 'South Brickell', popularity: 79.8, intro: 'The quieter, more residential end of Brickell, with bay-side towers and some houses.', guide: { href: '/south-brickell/', label: 'Living in South Brickell: guide' } },
  river: { slug: 'brickell-river-side', name: 'Brickell River Side', popularity: 79.7, intro: 'Towers along the Miami River and its riverwalk, minutes from Downtown.', guide: { href: '/north-brickell-miami-river/', label: 'Living by the Miami River: guide' } },
  west: { slug: 'west-brickell', name: 'West Brickell', popularity: 79.6, intro: 'Near Metrorail and I-95, often with lower entry prices close to the core.', guide: { href: '/buying-a-home-in-brickell/', label: 'Buying a home in Brickell' }, nearby: 'core' },
  aventura: { slug: 'aventura', name: 'Aventura', popularity: 80.5, intro: 'A condo-heavy city in north-east Miami-Dade on the Intracoastal, with large units, shopping and parks.' },
  keyb: { slug: 'key-biscayne', name: 'Key Biscayne', popularity: 73, intro: 'An island village south-east of Brickell, across the Rickenbacker Causeway, with beaches, parks and a village centre.' },
  sunny: { slug: 'sunny-isles-beach', name: 'Sunny Isles Beach', popularity: 70, intro: 'Oceanfront towers north of Miami Beach, known for large condos and resort-style buildings.' },
  downtown: { slug: 'downtown-miami', name: 'Downtown Miami', popularity: 66, intro: 'New towers, the arena and Metromover, directly north of Brickell across the Miami River.', guide: { href: '/brickell-vs-downtown-miami/', label: 'Brickell vs Downtown Miami' }, nearby: 'river' },
  edgewater: { slug: 'edgewater', name: 'Edgewater', popularity: 58, intro: 'Bay-side towers north of Downtown, close to Wynwood and Midtown, often with more space for the money.' },
  key: { slug: 'brickell-key', name: 'Brickell Key', popularity: 56, intro: 'A small island connected to Brickell, with towers surrounded by water and a walking loop.', guide: { href: '/brickell-key/', label: 'Brickell Key condos for sale: island guide' } },
  wynwood: { slug: 'wynwood-buena-vista', name: 'Wynwood and Buena Vista', popularity: 51, intro: 'Art, dining and design districts with character houses and newer low-rise homes, north of Downtown.' },
  midtown: { slug: 'midtown-design-district', name: 'Midtown & Design District', popularity: 54, intro: 'Mid-rise towers, shopping and the Design District’s galleries and boutiques, between Edgewater and Wynwood.' },
  ues: { slug: 'upper-east-side', name: 'Upper East Side', popularity: 32, intro: 'Historic districts and bay-side homes near the Design District.', nearby: 'wynwood' },
  fisher: { slug: 'fisher-island', name: 'Fisher Island', popularity: 77.9, intro: 'A private island off South Beach reached by ferry or private boat, with low-rise villas, mid-rise residences and a few estate homes.', nearby: 'sobe' },
  hallandale: { slug: 'hallandale-beach', name: 'Hallandale Beach', popularity: 75.9, intro: 'A small Broward County city just north of Aventura, with older and newer condos near the ocean and single-family streets inland.' },
  lakes: { slug: 'miami-lakes', name: 'Miami Lakes', popularity: 75.4, intro: 'A planned suburban town in north-west Miami-Dade built around lakes, with mostly family houses and townhouses and a walkable Main Street.' },
  sobe: { slug: 'south-beach', name: 'South Beach', popularity: 75, intro: 'The southern end of Miami Beach, from Art Deco walk-ups to oceanfront towers, with the beach, Lincoln Road and Flamingo Park within walking distance.' },
  shores: { slug: 'miami-shores', name: 'Miami Shores', popularity: 74.6, intro: 'A leafy village of single-family homes on wide, tree-lined streets north of the Upper East Side, a short drive from the Design District.' },
  surfside: { slug: 'surfside', name: 'Surfside', popularity: 70.6, intro: 'A small oceanfront town between Miami Beach and Bal Harbour, with a short main street, beachfront condos and low-rise residential blocks.' },
  doral: { slug: 'doral', name: 'Doral', popularity: 69.9, intro: 'A city west of Miami International Airport with newer townhouse and house communities, mid-rise condos and large business parks.' },
  hollywood: { slug: 'hollywood-beach', name: 'Hollywood Beach', popularity: 67.9, intro: 'The oceanfront strip of Hollywood in Broward County, known for its Broadwalk, with condos by the sand and houses on the Intracoastal side.' },
  nmb: { slug: 'north-miami-beach', name: 'North Miami Beach', popularity: 57, intro: 'A mainland city in north-east Miami-Dade, west of Sunny Isles, with modest single-family homes and older condos at some of the area’s lower prices.' },
  balharbour: { slug: 'bal-harbour', name: 'Bal Harbour', popularity: 56.1, intro: 'A small village at the north end of Miami Beach’s barrier island, with oceanfront towers, a gated residential section and a luxury shopping centre.' },
  venetian: { slug: 'venetian-islands', name: 'Venetian Islands', popularity: 36, intro: 'A chain of small residential islands along the Venetian Causeway between Downtown Miami and South Beach, with waterfront houses and a few mid-rise condos.', nearby: 'sobe' },
  roads: { slug: 'the-roads', name: 'The Roads', popularity: 31, intro: 'A leafy, low-rise neighbourhood of houses and small buildings right next to Brickell.', guide: { href: '/buying-a-home-in-brickell/', label: 'Buying a home in Brickell' } }
};

export const profilesInArea = (a: AreaKey) => marketExamples.filter(x => x.area === a).sort((p, q) => p.priceMin - q.priceMin);
export const publishedAreas = (): AreaKey[] => (Object.keys(areaInfo) as AreaKey[])
  .filter(a => profilesInArea(a).length >= MIN_AREA_PROFILES)
  .sort((a, b) => areaInfo[b].popularity - areaInfo[a].popularity);
export const isAreaPublished = (a: AreaKey) => publishedAreas().includes(a);
export const areaPath = (a: AreaKey) => `/homes/areas/${areaInfo[a].slug}/`;
export const areaBySlug = (slug: string) => (Object.keys(areaInfo) as AreaKey[]).find(a => areaInfo[a].slug === slug);

const isHouse = (x: MarketExample) => x.type === 'single-family';
const span = (list: MarketExample[]) => list.length ? `${priceRange(list[0]).split('–')[0]} to ${priceRange(list[list.length - 1]).split('–')[1]}` : '';

const smallWords = new Set(['and', 'of', 'the', 'in']);
export const areaDisplay = (a: AreaKey) => areaInfo[a].name.split(' ').map((w, i) => i > 0 && smallWords.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
// Category pages may say 'for sale' (search intent); they never point to a specific home.
// Brickell River Side and Bay Side already rank on page 1: lead with condos and the entry price for click-through.
const priceLedTitle = new Set<AreaKey>(['river', 'bay']);
export const areaTitle = (a: AreaKey) => {
  const from = span(profilesInArea(a)).split(' to ')[0];
  const led = `${areaDisplay(a)} Condos for Sale from ${from}, by Budget`;
  if (priceLedTitle.has(a) && from && led.length <= 60) return led;
  // Name the home type buyers search for: houses where most profiles are houses or townhouses,
  // condos and apartments where most are apartments; otherwise both.
  const list = profilesInArea(a);
  const houses = list.filter(x => x.type === 'single-family' || x.type === 'townhouse').length;
  const options = houses * 3 >= list.length * 2 ? [`${areaDisplay(a)} Houses & Condos for Sale by Budget`]
    : houses * 3 <= list.length ? [`${areaDisplay(a)} Condos & Apartments for Sale by Budget`, `${areaDisplay(a)} Condos & Apartments for Sale`] : [];
  return [...options, `${areaDisplay(a)} Condos & Homes for Sale by Budget`].find(t => t.length <= 60) ?? `${areaDisplay(a)} Condos & Homes for Sale`;
};
export const areaH1 = (a: AreaKey) => `${areaDisplay(a)} Condos and Homes for Sale: Typical Prices by Budget`;
export function areaDescription(a: AreaKey) {
  const list = profilesInArea(a);
  // Shorter variants instead of cutting a sentence mid-word.
  // Lead with the count and price span, then as much of the area intro as fits, cut only at a clause boundary.
  const lead = `${areaDisplay(a)} condos and homes for sale: ${list.length} profiles from ${span(list)}.`;
  const clauses = areaInfo[a].intro.trim().replace(/\.$/, '').split(', ');
  const withIntro = clauses.map((_, i) => `${lead} ${clauses.slice(0, i + 1).join(', ')}.`).filter(t => t.length <= 160).pop();
  const options = [
    ...(withIntro && withIntro.length - lead.length > 35 ? [withIntro] : []),
    `${areaDisplay(a)} condos and homes for sale, by budget: ${list.length} typical profiles from ${span(list)}, each scored, with costs to check before buying.`,
    `${areaDisplay(a)} condos and homes for sale by budget: ${list.length} typical profiles from ${span(list)}, each scored, with costs to check.`,
    `${areaDisplay(a)} homes for sale by budget: ${list.length} typical profiles from ${span(list)}, with costs to check.`
  ];
  return options.find(t => t.length <= 160) ?? options[options.length - 1];
}

export function areaStats(a: AreaKey) {
  const list = profilesInArea(a);
  const condos = list.filter(x => !isHouse(x));
  const houses = list.filter(isHouse);
  return { list, condos, houses, range: span(list), condoRange: span(condos), houseRange: span(houses) };
}

export function areaFaqs(a: AreaKey) {
  const { name } = areaInfo[a];
  const s = areaStats(a);
  const brickell = marketExamples.filter(x => isBrickellArea(x.area) && !isHouse(x)).sort((p, q) => p.priceMin - q.priceMin);
  // Bedrooms × budget, only for bedroom counts with at least two condo profiles here.
  const byBeds = [0, 1, 2, 3, 4].map(b => ({ b, list: s.condos.filter(x => (b === 4 ? x.beds >= 4 : x.beds === b)).sort((p, q) => p.priceMin - q.priceMin) })).filter(r => r.list.length >= 2);
  const bedName = (b: number) => b === 0 ? 'studios' : b === 4 ? '4+ bedroom condos' : `${b}-bedroom condos`;
  const bedRange = (l: MarketExample[]) => `${priceRange(l[0]).split('–')[0]} to ${priceRange(l.reduce((m, x) => x.priceMax > m.priceMax ? x : m)).split('–')[1]}`;
  return [
    { id: 'faq-area-condo', question: `What does a condo cost in ${name}?`, answer: s.condos.length ? `In these profiles, ${name} condos range from ${s.condoRange}, across ${s.condos.length} typical profile${s.condos.length > 1 ? 's' : ''}.` : `The profiles here for ${name} are houses; condos are less typical in this area.` },
    { id: 'faq-area-house', question: `Are there houses in ${name}?`, answer: s.houses.length ? `Yes. House profiles in ${name} range from ${s.houseRange}.` : `The profiles here for ${name} are condos; houses are less typical in this part of the market.` },
    ...(byBeds.length >= 2 ? [{ id: 'faq-area-beds', question: `How much are ${byBeds.slice(0, 3).map(r => r.b === 0 ? 'studio' : r.b === 4 ? '4+ bedroom' : `${r.b}-bedroom`).join(', ').replace(/, ([^,]*)$/, ' and $1')} condos for sale in ${name}?`, answer: `In these typical profiles: ${byBeds.map(r => `${bedName(r.b)} ${bedRange(r.list)} (${r.list.length} profiles)`).join('; ')}. Prices are typical bands from the public market, not listings.` }] : []),
    { id: 'faq-area-brickell', question: `How does ${name} compare with Brickell?`, answer: isBrickellArea(a) ? `${name} is part of Brickell. Across Brickell, condo profiles range from ${span(brickell)}; compare blocks by commute, building age and monthly costs.` : `${areaInfo[a].intro} Across Brickell, condo profiles range from ${span(brickell)}, so compare commute, building age and total monthly costs side by side.` },
    ...(areaEditorial[a] ? [{ id: 'faq-area-check', question: `What should I check before buying in ${name}?`, answer: areaEditorial[a]!.check }] : [])
  ];
}

export const areaLabel = (a: AreaKey) => areas[a].label;
