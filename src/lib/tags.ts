// Need-based tags for the typical budget profiles (phase 1: low-risk tags only).
// Every tag is DERIVED from profile data already on the site (area, type, floor band, bedrooms, price band,
// purpose); none asserts a building rule, rental permission, financing status or building condition.
// Tags that need verification (short-term rental, warrantable, inspections, assessments) come in phase 2
// with a "to be confirmed" badge. A tag page is published only when 3+ profiles carry the tag.
import { marketExamples, type MarketExample } from './market-examples';
import { areas, isBrickellArea, priceRange } from './market-segments';
import lifestyleProfiles from '../data/lifestyle-profiles.json';

// Live figures for FAQ answers, so they stay true whenever profiles change.
const pool = (test: (x: MarketExample) => boolean) => marketExamples.filter(test).sort((a, b) => a.priceMin - b.priceMin);
const lowest = (test: (x: MarketExample) => boolean) => { const l = pool(test); return l.length ? priceRange(l[0]) : 'n/a'; };
const highest = (test: (x: MarketExample) => boolean) => { const l = pool(test); return l.length ? priceRange(l[l.length - 1]) : 'n/a'; };
const isHouseX = (x: MarketExample) => x.type === 'single-family';
const usd = (n: number) => n >= 1_000_000 ? `$${+(n / 1_000_000).toFixed(n % 1_000_000 ? 1 : 0)}M` : `$${Math.round(n / 1000)}K`;
// Search snippet for a tag computed from its profiles: count, price span and the areas they are in.
const poolSummary = (test: (x: MarketExample) => boolean) => {
  const l = pool(test); const places = [...new Set(l.map(x => isBrickellArea(x.area) ? 'Brickell' : areas[x.area].label))];
  return l.length ? { n: l.length, from: usd(l[0].priceMin), to: usd(Math.max(...l.map(x => x.priceMax))), places: places.length > 1 ? `${places.slice(0, -1).join(', ')} and ${places.at(-1)}` : places[0] } : null;
};
const brandedSummary = poolSummary(x => x.type === 'branded-residence');
// Healthy living: the profile's measured Healthy Living access score (src/lib/lifestyle) is above 80.
// Lifestyle scores above 80 per profile, precomputed by scripts/build-lifestyle-profiles.cjs (small file; the
// large proximity data never reaches the browser).
const lifestyleScores: Record<string, Record<string, number>> = (lifestyleProfiles as { scores: Record<string, Record<string, number>> }).scores;
const lifestyleAbove80 = (x: MarketExample, id: string) => (lifestyleScores[x.code]?.[id] ?? 0) > 80;
const isHealthyLiving = (x: MarketExample) => lifestyleAbove80(x, 'healthy-living');

// Lifestyle theme tags (src/lib/lifestyle/themes.ts): a profile qualifies when its measured theme score is above 80.
// Same wording rules as the cards: access to places only, no quality, health or "who lives here" claims.
type ThemeTagInput = { theme: string; slug: string; label: string; need: string; needOrder: number; icon: string; title: string; h1: string; description: string; places: string };
const themeTag = (t: ThemeTagInput): Tag => {
  const test = (x: MarketExample) => lifestyleAbove80(x, `theme:${t.theme}`);
  return {
    slug: t.slug, need: t.need, needOrder: t.needOrder, icon: t.icon, group: 'Lifestyle', label: t.label,
    title: t.title, h1: t.h1, description: t.description,
    meaning: `These profiles are measured from a public reference point where ${t.places} are within reach, and score above 80 for ${t.label} access. Scores count places from OpenStreetMap and Miami-Dade County Open Data with routed walk and drive times; they say nothing about quality or prices, and businesses open and close.`,
    verify: [{ text: 'Walk or drive from the exact building to the places you would use every week.', href: '/methodology/' }, { text: 'Check opening hours and whether a place you rely on is still open.' }, { text: 'Compare monthly ownership costs, not only the price.', href: '/ownership-costs/' }],
    cta: `Send me ${t.label.toLowerCase()} options`,
    faqs: [
      { id: `faq-${t.slug}-range`, question: `What do these ${t.label.toLowerCase()} profiles cost?`, answer: `They range from ${lowest(test)} to ${highest(test)}.` },
      { id: `faq-${t.slug}-measure`, question: `How is ${t.label.toLowerCase()} access measured?`, answer: `We count ${t.places} within a routed walk or drive of a public reference point in each neighbourhood and score access from 0 to 100. It measures access to places, not their quality.` }
    ],
    test
  };
};
const themeTags: Tag[] = [
  themeTag({ theme: 'sports-active', slug: 'sports-active-life', label: 'Sports & active life', need: 'Gyms & courts', needOrder: 26, icon: 'fitness', title: 'Homes for Sale Near Gyms, Courts and Pools in Miami', h1: 'Homes for Sale Near Gyms, Padel Courts and Pools in Miami', description: 'Typical Miami home profiles in areas with gyms, padel, pickleball and tennis courts, public pools and bike share within easy reach.', places: 'gyms, padel, pickleball and tennis courts, public pools, sports centres and bike-share stations' }),
  themeTag({ theme: 'dining-coffee', slug: 'dining-and-coffee', label: 'Dining & coffee', need: 'Restaurants & cafés', needOrder: 27, icon: 'dining', title: 'Homes for Sale Near Restaurants and Cafés in Miami', h1: 'Homes for Sale Within Walking Distance of Restaurants and Cafés', description: 'Typical Miami home profiles in areas with restaurants, cafés, bakeries and quick bites within a short walk, by budget.', places: 'restaurants, cafés, bakeries and quick-bite places' }),
  themeTag({ theme: 'nightlife', slug: 'nightlife-nearby', label: 'Nightlife', need: 'Nightlife', needOrder: 28, icon: 'glass', title: 'Homes for Sale Near Bars and Nightlife in Miami', h1: 'Homes for Sale Near Bars, Clubs and Live Music in Miami', description: 'Typical Miami home profiles in areas with bars, nightclubs and live-music venues within walking distance, with noise checks to make.', places: 'bars, pubs, nightclubs and live-music venues' }),
  themeTag({ theme: 'work-business', slug: 'work-and-coworking', label: 'Work & coworking', need: 'Coworking & offices', needOrder: 29, icon: 'briefcase', title: 'Homes for Sale Near Coworking and Offices in Miami', h1: 'Homes for Sale Near Coworking Spaces and the Financial Core', description: 'Typical Miami home profiles with coworking spaces, the Brickell financial core, banks and visitor hotels within reach, by budget.', places: 'coworking spaces, the Brickell financial core, bank branches and hotels' }),
  themeTag({ theme: 'waterfront', slug: 'yachting-and-waterfront', label: 'Yachting & waterfront', need: 'Marinas & beaches', needOrder: 30, icon: 'waves', title: 'Homes for Sale Near Marinas and Beaches in Miami', h1: 'Homes for Sale Near Marinas, Beaches and Piers in Miami', description: 'Typical Miami home profiles in areas with marinas, beach access, piers and boat ramps within a short drive or walk, by budget.', places: 'marinas, beach access points, piers, boardwalks and boat ramps' }),
  themeTag({ theme: 'shopping', slug: 'shopping-and-style', label: 'Shopping & style', need: 'Boutiques & shopping', needOrder: 31, icon: 'bag', title: 'Homes for Sale Near Boutiques and Shopping in Miami', h1: 'Homes for Sale Near Boutiques, Jewellers and Shopping Centres', description: 'Typical Miami home profiles in areas with shopping centres, fashion boutiques, jewellers and home stores within reach, by budget.', places: 'shopping centres, fashion boutiques, jewellers and home and design stores' }),
  themeTag({ theme: 'arts-culture', slug: 'arts-and-culture', label: 'Arts & culture', need: 'Museums & galleries', needOrder: 32, icon: 'palette', title: 'Homes for Sale Near Museums and Galleries in Miami', h1: 'Homes for Sale Near Museums, Galleries and Theatres in Miami', description: 'Typical Miami home profiles in areas with museums, art galleries, theatres and cinemas within a short walk or drive, by budget.', places: 'museums, art galleries, theatres, concert halls and cinemas' }),
  themeTag({ theme: 'family', slug: 'family-life', label: 'Family life', need: 'Schools & playgrounds', needOrder: 33, icon: 'family', title: 'Homes for Sale Near Schools and Playgrounds in Miami', h1: 'Homes for Sale Near Schools, Childcare and Playgrounds in Miami', description: 'Typical Miami home profiles in areas with schools, childcare and playgrounds within reach. Nearby schools are not attendance boundaries.', places: 'schools, childcare and preschools, and playgrounds' }),
  themeTag({ theme: 'pets', slug: 'pet-friendly-living', label: 'Pet-friendly living', need: 'Dog parks & vets', needOrder: 34, icon: 'paw', title: 'Miami Homes for Sale Near Dog Parks & Vets, by Budget', h1: 'Homes for Sale Near Dog Parks, Vets and Pet Shops in Miami', description: 'Typical Miami home profiles in areas with dog parks, veterinarians and pet shops within reach. Building pet rules must be checked separately.', places: 'dog parks, veterinarians, pet shops and groomers' }),
  themeTag({ theme: 'parks-outdoors', slug: 'parks-and-outdoors', label: 'Parks & outdoors', need: 'Parks & green space', needOrder: 35, icon: 'tree', title: 'Homes for Sale Near Parks and Green Space in Miami', h1: 'Homes for Sale Near Parks, Gardens and Nature Areas in Miami', description: 'Typical Miami home profiles in areas with city and county parks, gardens and nature areas within a short walk or drive, by budget.', places: 'city and county parks, gardens and nature areas' }),
  themeTag({ theme: 'everyday', slug: 'everyday-essentials', label: 'Everyday essentials', need: 'Groceries & transit on foot', needOrder: 36, icon: 'basket', title: 'Homes for Sale Near Groceries and Transit in Miami', h1: 'Homes for Sale Near Groceries, Pharmacies and Transit in Miami', description: 'Typical Miami home profiles in areas with groceries, pharmacies, transit and banking within a short walk, by budget.', places: 'grocery stores, pharmacies, transit stops, banks and ATMs' })
];
// Pet-friendly tag already ranks on page 1: lead its snippet with the computed profile count and price span.
const petSummary = poolSummary(x => lifestyleAbove80(x, 'theme:pets'));
const petTag = themeTags.find(t => t.slug === 'pet-friendly-living');
if (petTag && petSummary) {
  const d = `${petSummary.n} typical Miami home profiles from ${petSummary.from} to ${petSummary.to} near dog parks, vets and pet shops. Check each building’s pet rules.`;
  if (d.length <= 160) petTag.description = d;
}

// Brickell condos by bedroom count: category pages for "N-bedroom condos for sale in Brickell".
// Every figure is computed from the profiles, so the answers stay true when profiles change.
// These are browse pages, not needs: they stay out of the homepage need matcher (matcher: false). needOrder
// stays below 25, the start of the lifestyle range.
const isBrickellCondo = (x: MarketExample) => isBrickellArea(x.area) && x.type !== 'single-family' && x.type !== 'townhouse';
const money = (n: number) => n >= 1_000_000 ? `$${+(n / 1_000_000).toFixed(2)}M` : `$${Math.round(n / 1000)}K`;
const bedroomTag = (beds: 1 | 2 | 3, icon: string, needOrder: number, meaning: string): Tag => {
  const test = (x: MarketExample) => isBrickellCondo(x) && x.beds === beds;
  const word = `${beds}-bedroom`;
  const list = pool(test);
  const span = list.length ? `${money(list[0].priceMin)} to ${money(Math.max(...list.map(x => x.priceMax)))}` : 'n/a';
  const sizes = list.length ? `${Math.min(...list.map(x => x.sqftMin)).toLocaleString('en-US')} to ${Math.max(...list.map(x => x.sqftMax)).toLocaleString('en-US')} sqft` : 'n/a';
  const groups = new Map<string, MarketExample[]>();
  for (const x of list) groups.set(areas[x.area].label, [...(groups.get(areas[x.area].label) ?? []), x]);
  const byArea = [...groups.entries()].sort((a, b) => b[1].length - a[1].length).map(([name, l]) => `${name} (${l.length}, from ${money(l[0].priceMin)})`).join(', ');
  return {
    slug: `brickell-${beds}-bedroom-condos`, need: `${word[0].toUpperCase()}${word.slice(1)} condo in Brickell`, needOrder, icon, group: 'Product', label: `${word} Brickell condos`, matcher: false,
    title: `${beds}-Bedroom Condos for Sale in Brickell by Budget`, h1: `${beds}-Bedroom Condos for Sale in Brickell: Typical Prices by Budget`,
    description: `${beds}-bedroom condos for sale in Brickell by budget: ${list.length} typical profiles from ${span}, by sub-area, size and floor, with the costs to check.`,
    meaning,
    verify: [{ text: 'Compare total monthly costs (association fee, taxes, insurance), not only the price.', href: '/ownership-costs/' }, { text: 'Review reserves and any special assessments before an offer.', href: '/brickell-condo-special-assessments/' }, { text: 'Ask whether the building meets lender requirements if you need a mortgage.', href: '/brickell-condo-mortgage-requirements/' }],
    cta: `Send me ${word} Brickell options`,
    faqs: [
      { id: `faq-${beds}bed-price`, question: `How much does a ${word} condo cost in Brickell?`, answer: `Across ${list.length} typical ${word} Brickell profiles, prices run from ${span}. Floor, view, building age and the exact block move a home within that range.` },
      { id: `faq-${beds}bed-where`, question: `Where in Brickell are ${word} condos?`, answer: `By profile count: ${byArea}.` },
      { id: `faq-${beds}bed-size`, question: `How big is a typical ${word} condo in Brickell?`, answer: `These profiles range from ${sizes}. Check the interior figure in the documents; balconies and terraces are often counted separately.` },
      { id: `faq-${beds}bed-listing`, question: `Are these ${word} condos current listings?`, answer: 'No. Each profile is a typical price band from the public market, not a specific home or an offer. Use the form to get current options that match your budget from a licensed Florida real estate professional.' }
    ],
    test
  };
};
const bedroomTags: Tag[] = [
  bedroomTag(1, 'key', 24.1, 'These profiles are 1-bedroom condos in Brickell, from older towers near Metrorail to new full-service buildings. Price follows floor, view and building age more than size, so compare monthly costs side by side.'),
  bedroomTag(2, 'towers', 24.2, 'These profiles are 2-bedroom condos in Brickell, the most common layout among the profiles. They suit couples, a home office or a guest room; if you may rent later, check the lease rules of the specific building.'),
  bedroomTag(3, 'family', 24.3, 'These profiles are 3-bedroom condos in Brickell, from bay-side towers to luxury and branded residences. They suit families and buyers who need space; schools, amenities and building rules need checking for the specific home.')
];

export type Tag = {
  slug: string;
  need: string; // short need label shown on the matcher chips
  needOrder: number; // need-strength order on the homepage
  icon: string; // LineIcon name (thin-line icon set)
  group: 'Lifestyle' | 'Product' | 'Buyer profile';
  label: string;
  title: string; // page title (≤ 60 chars with suffix)
  h1: string;
  description: string; // meta description, 70–160 chars
  meaning: string; // "What it means"
  verify: { text: string; href?: string }[]; // "What to verify"
  cta: string; // tag-specific call to action
  faqs: { id: string; question: string; answer: string }[];
  test: (x: MarketExample) => boolean;
  matcher?: false; // false: a browse page that stays out of the homepage need matcher
};

export const tags: Tag[] = [
  {
    slug: 'walkable-financial-core', need: 'Walk everywhere', needOrder: 9, icon: 'steps', group: 'Lifestyle', label: 'Walkable core',
    title: 'Walkable Brickell Condos for Sale in the Core', h1: 'Walkable Brickell Condos for Sale in the Financial Core',
    description: 'Typical Brickell financial-core profiles by budget for buyers who want offices, dining, shops and Metromover within walking distance.',
    meaning: 'These profiles sit in the financial core, where offices, restaurants, shopping and Metromover stations are usually a short walk away. Walkability depends on the exact block and route, not on the area label alone.',
    verify: [{ text: 'Walk the route to work, groceries and transit at the times you would use it.', href: '/homes/tags/close-to-work/' }, { text: 'Check street noise and late-night activity for the exact unit orientation.', href: '/brickell-core/' }, { text: 'Compare association fees: amenity-heavy towers in the core can cost more each month.', href: '/hoa-fees/' }],
    cta: 'Send me walkable options',
    faqs: [
      { id: 'faq-walk-what', question: 'What counts as walkable in Brickell?', answer: 'Being able to reach work, groceries, dining and a Metromover or Metrorail station on foot within a few minutes. The financial core usually offers this, but it varies by block, so walk the route before choosing.' },
      { id: 'faq-walk-cost', question: 'Do walkable Brickell condos cost more to own?', answer: 'Not always in price, but full-service towers in the core can carry higher monthly association fees. Compare the fee with what it covers and with your monthly budget.' }
    ],
    test: x => x.area === 'core'
  },
  {
    slug: 'waterfront-bay-views', need: 'Near the water', needOrder: 7, icon: 'waves', group: 'Lifestyle', label: 'Near the water',
    title: 'Waterfront Condos & Homes for Sale Near Brickell', h1: 'Condos and Homes for Sale Near the Water in Brickell and Miami',
    description: 'Typical Brickell profiles on the bay side, Brickell Key and the water’s edge, by budget, with the insurance and view checks to make before buying.',
    meaning: 'These profiles are on the bay side, on Brickell Key or otherwise close to the water. A view depends on the exact unit, floor and future construction, so it must be confirmed for the specific home.',
    verify: [{ text: 'Confirm the view from the exact unit and whether planned buildings could block it.', href: '/waterfront-condos/' }, { text: 'Check the flood zone and get insurance quotes early.', href: '/condo-insurance/' }, { text: 'Ask about recent and planned building repairs near the water.', href: '/brickell-condo-special-assessments/' }],
    cta: 'Send me options near the water',
    faqs: [
      { id: 'faq-water-insure', question: 'Is insurance higher for homes near the water in Brickell?', answer: 'It can be. Flood zone, building age and construction affect insurance for both the building and the unit. Get quotes and check the flood zone before making an offer.' },
      { id: 'faq-water-view', question: 'Does near the water mean a guaranteed bay view?', answer: 'No. The view depends on the exact unit, floor and orientation, and can change with new construction. Confirm it for the specific home.' }
    ],
    test: x => !!x.water
  },
  {
    slug: 'high-floor-views', need: 'High-floor views', needOrder: 11, icon: 'towers', group: 'Product', label: 'High floor',
    title: 'High-Floor Condos for Sale in Brickell and Miami', h1: 'High-Floor Condos for Sale in Brickell and Nearby Miami',
    description: 'Typical high-floor Brickell profiles by budget, from city-view 1-bedrooms to penthouse-level residences, with the checks that matter up high.',
    meaning: 'These profiles are on floor 26 or higher, including penthouse-level residences. Higher floors usually offer more light, outlook and privacy, but elevator capacity and wind exposure matter more.',
    verify: [{ text: 'Check elevator count and wait times at peak hours.', href: '/high-rise-residences/' }, { text: 'Confirm the outlook from the exact unit and orientation.' }, { text: 'Review penthouse-specific rights such as terraces or roof access in the documents.', href: '/penthouses/' }],
    cta: 'Send me high-floor options',
    faqs: [
      { id: 'faq-high-worth', question: 'Are high floors worth paying more for in Brickell?', answer: 'For many buyers the light, outlook and quiet justify it, but compare the price difference with the view you would actually get from the specific unit.' },
      { id: 'faq-high-check', question: 'What should I check on a high floor?', answer: 'Elevator capacity, wind on balconies, window and glass condition, and any rules on balcony use. For penthouses, confirm terrace and roof rights in writing.' }
    ],
    test: x => x.floorBand === 'high'
  },
  {
    slug: 'family-friendly', need: 'Room for a family', needOrder: 2, icon: 'family', group: 'Buyer profile', label: 'Family size',
    title: '3+ Bedroom Family Homes for Sale Near Brickell', h1: 'Family Homes for Sale Near Brickell: 3+ Bedrooms by Budget',
    description: 'Typical 3+ bedroom condos and houses in Brickell, South Brickell and The Roads by budget, with the school, space and cost checks families make.',
    meaning: 'These profiles have three or more bedrooms or are single-family houses. They suit families who need space; schools, play areas and building rules still need to be checked for the specific home.',
    verify: [{ text: 'Check school options and commute times from the exact address.', href: '/primary-residence-brickell/' }, { text: 'Review building rules on children’s use of amenities, pets and noise.', href: '/brickell-condo-buyer-questions/' }, { text: 'Compare total monthly costs, not only the price.', href: '/ownership-costs/' }],
    cta: 'Send me family-size options',
    faqs: [
      { id: 'faq-family-budget', question: 'What budget do I need for a 3-bedroom in Brickell?', answer: `In these profiles, 3+ bedroom condos start at ${lowest(x => x.beds >= 3 && !isHouseX(x))} and houses start at ${lowest(isHouseX)}. Exact options depend on area, floor and condition.` },
      { id: 'faq-family-house', question: 'Should a family choose a condo or a house near Brickell?', answer: 'A condo offers amenities and security with lower upkeep; a house in South Brickell or The Roads offers a yard and more space but more maintenance. Compare both on total monthly cost and daily routine.' }
    ],
    test: x => x.beds >= 3
  },
  {
    slug: 'first-time-buyer', need: 'My first home', needOrder: 1, icon: 'key', group: 'Buyer profile', label: 'First purchase',
    title: 'First-Time Buyer Condos for Sale Under $600K', h1: 'First-Time Buyer Condos for Sale Under $600K in Brickell and Miami',
    description: 'Typical Brickell studio, 1-bedroom and 2-bedroom profiles up to $600K for first-time buyers, with the financing and cost checks to make first.',
    meaning: 'These profiles top out at $600K: studios, 1-bedrooms and entry-price 2-bedrooms. Lower prices often come with older buildings, so reserves, assessments and financing rules matter even more.',
    verify: [{ text: 'Get pre-approved and ask whether the building meets lender requirements.', href: '/brickell-condo-mortgage-requirements/' }, { text: 'Review reserves and any special assessments before an offer.', href: '/brickell-condo-special-assessments/' }, { text: 'Plan closing costs on top of the down payment.', href: '/closing-costs/' }],
    cta: 'Send me first-home options',
    faqs: [
      { id: 'faq-first-cheapest', question: 'What is the lowest budget for a condo in these profiles?', answer: `The lowest profile here starts at ${lowest(x => !isHouseX(x))}; in Brickell itself the entry point is ${lowest(x => !isHouseX(x) && isBrickellArea(x.area))}.` },
      { id: 'faq-first-loan', question: 'Can I get a mortgage for any Brickell condo?', answer: 'Not always. Some buildings do not meet lender requirements because of reserves, litigation, rental share or ownership concentration. Ask your lender to review the building before you commit.' }
    ],
    test: x => x.priceMax <= 600_000 && x.type !== 'single-family'
  },
  {
    slug: 'investor-interest', need: 'A home to rent out', needOrder: 4, icon: 'chart', group: 'Buyer profile', label: 'Investor interest',
    title: 'Investment Condos for Sale in Brickell and Miami', h1: 'Investment Condos for Sale in Brickell and Nearby Miami',
    description: 'Typical Brickell profiles that investors often consider, by budget, with the rental-rule, cost and vacancy checks to make before buying.',
    meaning: 'Investors often consider these profiles. This is not a statement that renting is allowed: minimum lease terms, rental frequency and approval rules differ by building and must be confirmed in the association documents.',
    verify: [{ text: 'Confirm minimum lease terms and rental limits in the current documents.', href: '/brickell-condo-rental-restrictions/' }, { text: 'Stress-test returns with vacancy, fees, taxes and insurance.', href: '/investment-properties-brickell/' }, { text: 'Check application and approval rules for tenants.', href: '/brickell-condo-application-approval/' }],
    cta: 'Send me investor options',
    faqs: [
      { id: 'faq-inv-str', question: 'Can I rent these Brickell condos on short-term platforms?', answer: 'Rental rules differ by building and many set minimum lease terms. Confirm the rules in the current association documents before buying; we mark verified rental information separately once confirmed.' },
      { id: 'faq-inv-return', question: 'How should I estimate rental returns in Brickell?', answer: 'Start from realistic rent, then subtract association fees, taxes, insurance, management, vacancy and repairs. Compare the result with your purchase price and financing cost.' }
    ],
    test: x => x.bestFor.includes('investment')
  },
  {
    slug: 'second-home-lock-and-leave', need: 'Low-maintenance second home', needOrder: 6, icon: 'sunHome', group: 'Buyer profile', label: 'Second home',
    title: 'Second-Home Condos for Sale in Brickell and Miami', h1: 'Lock-and-Leave Second-Home Condos for Sale in Brickell and Miami',
    description: 'Typical Brickell profiles that suit second-home and lock-and-leave buyers, by budget, with the service, security and remote-ownership checks.',
    meaning: 'These profiles suit owners who spend part of the year in Miami. Lock-and-leave depends on building services, security and how the home is cared for while you are away.',
    verify: [{ text: 'Ask what the building does for absent owners: package handling, inspections, hurricane preparation.', href: '/second-home-brickell/' }, { text: 'Check insurance requirements for periods when the home is empty.', href: '/condo-insurance/' }, { text: 'Plan funds transfer and closing if you buy from abroad.', href: '/foreign-buyers/' }],
    cta: 'Send me second-home options',
    faqs: [
      { id: 'faq-second-abroad', question: 'Can I buy a Brickell second home from abroad?', answer: 'Yes, many buyers do. Plan identification, funds transfer, closing by remote signing or power of attorney, and how the home will be managed while you are away.' },
      { id: 'faq-second-care', question: 'What does lock-and-leave mean for a Brickell condo?', answer: 'A home you can leave for months with confidence: on-site staff, security and support for absent owners. Confirm the actual services and their cost for the specific building.' }
    ],
    test: x => x.bestFor.includes('second-home')
  },
  {
    slug: 'house-with-yard', need: 'House with a yard', needOrder: 8, icon: 'houseTree', group: 'Product', label: 'House with yard',
    title: 'Houses for Sale Near Brickell by Budget', h1: 'Single-Family Houses for Sale in and Near Brickell',
    description: 'Typical single-family house profiles in South Brickell, The Roads, Coconut Grove, Coral Gables and nearby Miami, with flood, insurance and upkeep checks.',
    meaning: 'These profiles are single-family houses with their own entry and outdoor space, in South Brickell, The Roads and nearby Miami neighbourhoods. Houses carry different costs from condos: insurance, upkeep and flood exposure are the owner’s responsibility.',
    verify: [{ text: 'Check the flood zone and elevation, and get insurance quotes early.', href: '/condo-insurance/' }, { text: 'Order a full inspection, including roof, systems and drainage.', href: '/brickell-condo-buyer-questions/' }, { text: 'Estimate property taxes after purchase, not the seller’s bill.', href: '/property-taxes/' }],
    cta: 'Send me house options',
    faqs: [
      { id: 'faq-house-price', question: 'How much does a house near Brickell cost?', answer: `In these profiles, houses range from ${lowest(isHouseX)} to ${highest(isHouseX)}, depending on neighbourhood, size and condition.` },
      { id: 'faq-house-vs-condo', question: 'What costs differ between a house and a condo near Brickell?', answer: 'A house has no condo association fee in most cases, but the owner pays all insurance, maintenance and repairs directly. Budget for roof, systems, landscaping and flood protection.' }
    ],
    test: x => x.type === 'single-family'
  },
  {
    slug: 'pre-construction', need: 'Pre-construction', needOrder: 10, icon: 'crane', group: 'Product', label: 'Pre-construction',
    title: 'Pre-Construction Condos for Sale in Brickell & Miami', h1: 'Pre-Construction Condos for Sale in Brickell and Miami',
    description: 'Typical pre-construction condo profiles in Brickell and Miami by budget, with the deposit schedule, delivery and contract checks to make first.',
    meaning: 'These profiles are bought from plans, before the tower is finished. Pre-construction usually means a staged deposit schedule and delivery years later; the contract, deposit protection and delivery risk matter more than the view.',
    verify: [{ text: 'Read the deposit schedule and how deposits are held and protected.', href: '/pre-construction-buying-process/' }, { text: 'Check the expected delivery window and what happens if it slips.', href: '/pre-construction/' }, { text: 'Compare with resale in the same budget.', href: '/new-construction-vs-resale/' }],
    cta: 'Send me pre-construction options',
    faqs: [
      { id: 'faq-pre-deposit', question: 'How do deposits work on pre-construction in Brickell and Miami?', answer: 'Deposits are usually paid in stages before delivery, with a balance at closing. Percentages and timing vary by project, so read the contract and how deposits are held before signing.' },
      { id: 'faq-pre-budget', question: 'What does pre-construction cost in these profiles?', answer: `In these profiles, pre-construction starts at ${lowest(x => !!x.preConstruction)} and reaches ${highest(x => !!x.preConstruction)}.` }
    ],
    test: x => !!x.preConstruction
  },
  {
    slug: 'beach-life', need: 'Beach life', needOrder: 12, icon: 'umbrella', group: 'Lifestyle', label: 'Beach life',
    title: 'Beach Condos for Sale Near Miami by Budget', h1: 'Beach Condos and Homes for Sale in Miami Beach, Sunny Isles and Key Biscayne',
    description: 'Miami Beach, Sunny Isles Beach and Key Biscayne profiles by budget, from starter studios to beachfront homes, with rental, insurance and building checks.',
    meaning: 'These profiles are in beach communities on the barrier islands. Building age, salt exposure, insurance and rental rules vary widely, so the building matters as much as the beach.',
    verify: [{ text: 'Check rental rules and minimum lease terms in the documents.', href: '/brickell-condo-rental-restrictions/' }, { text: 'Get insurance quotes and check the flood zone.', href: '/condo-insurance/' }, { text: 'Review recent inspections, reserves and assessments.', href: '/brickell-condo-special-assessments/' }],
    cta: 'Send me beach-life options',
    faqs: [
      { id: 'faq-beach-budget', question: 'What does a beach condo near Miami cost in these profiles?', answer: `Beach-life profiles start at ${lowest(x => ['beach', 'sunny', 'keyb'].includes(x.area))} and reach ${highest(x => ['beach', 'sunny', 'keyb'].includes(x.area))}.` },
      { id: 'faq-beach-vs-brickell', question: 'Should I choose the beach or Brickell?', answer: 'Brickell offers an urban, walkable routine near offices; the beach offers a resort pace and sand at the door. Compare commute, building age and total monthly costs.' }
    ],
    test: x => ['beach', 'sunny', 'keyb'].includes(x.area)
  },
  {
    slug: 'leafy-low-rise', need: 'Quiet, leafy street', needOrder: 13, icon: 'tree', group: 'Lifestyle', label: 'Leafy, low-rise',
    title: 'Coconut Grove, Gables & Roads Homes for Sale', h1: 'Leafy, Low-Rise Homes for Sale in Coconut Grove, Coral Gables and The Roads',
    description: 'Typical profiles in Coconut Grove, Coral Gables and The Roads by budget, for buyers who want tree-lined streets and a quieter pace near Brickell.',
    meaning: 'These profiles are in tree-lined, lower-rise neighbourhoods close to Brickell: Coconut Grove, Coral Gables and The Roads. Expect houses and smaller buildings rather than towers.',
    verify: [{ text: 'Check flood zone and insurance, especially near the bay.', href: '/condo-insurance/' }, { text: 'For houses, inspect roof, systems and drainage.', href: '/brickell-condo-buyer-questions/' }, { text: 'Compare total monthly costs with a Brickell condo.', href: '/ownership-costs/' }],
    cta: 'Send me leafy, low-rise options',
    faqs: [
      { id: 'faq-leafy-budget', question: 'What budget do I need for a leafy neighbourhood near Brickell?', answer: `In these profiles, options start at ${lowest(x => ['grove', 'gables', 'roads'].includes(x.area))} for a condo and go up to ${highest(x => ['grove', 'gables', 'roads'].includes(x.area))} for a large house.` },
      { id: 'faq-leafy-commute', question: 'How far are these neighbourhoods from Brickell?', answer: 'The Roads borders Brickell; Coconut Grove and Coral Gables are a short drive or Metrorail ride away. Test the commute at the hours you would travel.' }
    ],
    // Low-rise only: no high floors and no tower products (luxury condo, penthouse, branded, new construction).
    test: x => ['grove', 'gables', 'roads'].includes(x.area) && x.floorBand !== 'high' && !['luxury-condo', 'penthouse', 'branded-residence', 'new-construction'].includes(x.type)
  },
  {
    slug: 'arts-design-districts', need: 'Arts & design districts', needOrder: 15, icon: 'palette', group: 'Lifestyle', label: 'Arts & design',
    title: 'Wynwood & Design District Homes for Sale', h1: 'Homes for Sale Near Wynwood, Edgewater and the Design District',
    description: 'Typical Edgewater, Wynwood, Buena Vista and Upper East Side profiles by budget, for buyers who want galleries, dining and design on their doorstep.',
    meaning: 'These profiles are in Edgewater, Midtown, Wynwood, Buena Vista and the Upper East Side, close to Miami’s arts, dining and design districts. Character varies block by block, from new bay-side towers to older houses.',
    verify: [{ text: 'Visit the block at night and on weekends for noise and activity.' }, { text: 'For older houses, check permits, roof and systems.', href: '/brickell-condo-buyer-questions/' }, { text: 'Check flood zone and insurance near the bay.', href: '/condo-insurance/' }],
    cta: 'Send me arts-district options',
    faqs: [
      { id: 'faq-arts-budget', question: 'What does a home near Wynwood or the Design District cost in these profiles?', answer: `Options start at ${lowest(x => ['edgewater', 'wynwood', 'ues'].includes(x.area))} and reach ${highest(x => ['edgewater', 'wynwood', 'ues'].includes(x.area))} for a bay-side estate.` },
      { id: 'faq-arts-vs-brickell', question: 'How does Edgewater compare with Brickell?', answer: 'Edgewater offers newer bay-side towers with more space for the money and quick access to Wynwood; Brickell offers the financial district and more transit. Compare by daily routine.' }
    ],
    test: x => ['edgewater', 'wynwood', 'midtown', 'ues'].includes(x.area)
  },
  {
    slug: 'entry-under-500k', need: 'Under $500K', needOrder: 16, icon: 'coin', group: 'Buyer profile', label: 'Under $500K',
    title: 'Miami Condos for Sale Under $500K Near Brickell', h1: 'Condos for Sale Under $500K in Brickell and Nearby Miami',
    description: 'Typical studios, 1-bedrooms and 2-bedrooms under $500K in Brickell and nearby Miami, with the building-condition and financing checks that matter most.',
    meaning: 'These profiles top out at $500K. Entry prices usually mean older buildings or smaller units, so reserves, assessments, insurance and lender rules decide whether a deal is good.',
    verify: [{ text: 'Review reserves, inspections and any special assessments.', href: '/brickell-condo-special-assessments/' }, { text: 'Ask a lender whether the building qualifies for a mortgage.', href: '/brickell-condo-mortgage-requirements/' }, { text: 'Add closing costs to your budget.', href: '/closing-costs/' }],
    cta: 'Send me options under $500K',
    faqs: [
      { id: 'faq-entry-lowest', question: 'What is the cheapest home in these profiles?', answer: `The lowest profile starts at ${lowest(x => x.priceMax <= 500_000)}. Lower prices usually come with older buildings, so check reserves and assessments first.` },
      { id: 'faq-entry-brickell', question: 'Can I buy in Brickell under $500K?', answer: `Yes, in these profiles Brickell options under $500K start at ${lowest(x => x.priceMax <= 500_000 && isBrickellArea(x.area))}, mostly studios, 1-bedrooms and entry 2-bedrooms.` }
    ],
    test: x => x.priceMax <= 500_000
  },
  {
    slug: 'luxury-1m-plus', need: 'Luxury ($1M+)', needOrder: 17, icon: 'sparkle', group: 'Buyer profile', label: '$1M+ luxury',
    title: 'Luxury Condos & Homes for Sale $1M+ Near Brickell', h1: 'Luxury Condos and Homes for Sale from $1M in Brickell and Miami',
    description: 'Typical $1M+ condos, penthouses and houses in Brickell and nearby Miami by budget, with the service, cost and document checks luxury buyers make.',
    meaning: 'These profiles start at $1 million: larger condos, high floors, penthouses and houses. At this level, service, privacy, building finances and insurance shape the true cost.',
    verify: [{ text: 'Compare association fees with the services included.', href: '/hoa-fees/' }, { text: 'Review building reserves and planned projects.', href: '/brickell-condo-special-assessments/' }, { text: 'Read the luxury condo guide before shortlisting.', href: '/luxury-condos/' }],
    cta: 'Send me $1M+ options',
    faqs: [
      { id: 'faq-lux-start', question: 'Where does luxury start in these profiles?', answer: `$1M+ profiles start at ${lowest(x => x.priceMin >= 1_000_000)} and reach ${highest(x => x.priceMin >= 1_000_000)}.` },
      { id: 'faq-lux-costs', question: 'What costs rise most at the luxury level?', answer: 'Association fees for full-service buildings, insurance and property taxes. Compare them monthly, not only the purchase price.' }
    ],
    test: x => x.priceMin >= 1_000_000
  },
  {
    slug: 'ultra-prime-5m-plus', need: 'Ultra-prime ($5M+)', needOrder: 18, icon: 'diamond', group: 'Buyer profile', label: '$5M+ ultra-prime',
    title: 'Ultra-Luxury Homes for Sale $5M+ Near Brickell', h1: 'Ultra-Luxury Homes for Sale from $5M in Brickell and Miami',
    description: 'Typical $5M+ penthouses, new-construction residences and bay-side houses in Brickell and nearby Miami, with the privacy and due-diligence checks.',
    meaning: 'These profiles start at $5 million: penthouses, new-construction residences and large houses. At this level, privacy, discretion and professional due diligence matter most.',
    verify: [{ text: 'Ask for full association or property documents early.', href: '/brickell-condo-buyer-questions/' }, { text: 'Check flood zone, elevation and insurance for bay-side homes.', href: '/condo-insurance/' }, { text: 'Plan the closing and funds with your advisors.', href: '/brickell-condo-closing-process/' }],
    cta: 'Send me $5M+ options',
    faqs: [
      { id: 'faq-ultra-range', question: 'What does ultra-prime cover in these profiles?', answer: `Profiles from ${lowest(x => x.priceMin >= 5_000_000)} up to ${highest(x => x.priceMin >= 5_000_000)}, including penthouses, new construction and large houses.` },
      { id: 'faq-ultra-discreet', question: 'Can I search discreetly at this level?', answer: 'Yes. Send your needs privately; qualified buyers are introduced to a licensed Florida real estate professional who shares options one-to-one.' }
    ],
    test: x => x.priceMin >= 5_000_000
  },
  {
    slug: 'penthouse-level', need: 'Penthouse', needOrder: 19, icon: 'penthouse', group: 'Product', label: 'Penthouse',
    title: 'Penthouses for Sale in Brickell and Miami', h1: 'Penthouses for Sale in Brickell and Nearby Miami by Budget',
    description: 'Typical penthouse-level profiles in Brickell and nearby Miami by budget, with the terrace, roof-rights and building checks penthouse buyers make.',
    meaning: 'These profiles are penthouse or top-level residences. Penthouse value depends on terraces, ceiling height, private access and rights written into the documents.',
    verify: [{ text: 'Confirm terrace and roof rights in writing.', href: '/penthouses/' }, { text: 'Check how repairs above the unit are handled and paid.', href: '/brickell-condo-special-assessments/' }, { text: 'Review elevator access and privacy.', href: '/high-rise-residences/' }],
    cta: 'Send me penthouse options',
    faqs: [
      { id: 'faq-ph-range', question: 'What do penthouses cost in these profiles?', answer: `Penthouse profiles range from ${lowest(x => x.type === 'penthouse')} to ${highest(x => x.type === 'penthouse')}.` },
      { id: 'faq-ph-check', question: 'What should I check before buying a penthouse?', answer: 'Terrace and roof rights, how roof repairs are shared, private elevator access, and any rules on terrace use. Get them in writing.' }
    ],
    test: x => x.type === 'penthouse'
  },
  {
    slug: 'branded-residences', need: 'Hotel-style service', needOrder: 20, icon: 'bell', group: 'Product', label: 'Branded',
    title: 'Branded Residences for Sale in Brickell & Miami', h1: 'Branded Residences for Sale in Brickell and Miami: Hotel-Style Service by Budget',
    description: brandedSummary ? `Branded residences for sale in ${brandedSummary.places}: ${brandedSummary.n} typical profiles from ${brandedSummary.from} to ${brandedSummary.to}, with service-fee and brand-agreement checks.` : 'Typical hotel- and lifestyle-branded profiles in Brickell and Miami by budget, with the service-fee, rental-program and brand-agreement checks to make.',
    meaning: 'These profiles are in towers with a hotel or lifestyle brand, usually with hotel-style services and amenities. Brand names are not shown. Service levels, fees and rental programs depend on the building’s agreements.',
    verify: [{ text: 'Ask which services are included in the fee and which are paid separately.', href: '/branded-residences/' }, { text: 'Check how long the brand agreement runs and what happens if it ends.', href: '/condo-vs-branded-residence/' }, { text: 'Confirm any rental program and its rules in writing.', href: '/brickell-condo-rental-restrictions/' }],
    cta: 'Send me branded options',
    faqs: [
      { id: 'faq-brand-range', question: 'What do branded residences cost in these profiles?', answer: `Branded profiles start at ${lowest(x => x.type === 'branded-residence')} and reach ${highest(x => x.type === 'branded-residence')}.` },
      { id: 'faq-brand-why', question: 'Why do branded residences cost more?', answer: 'Buyers pay for hotel-style services, design standards and the brand. Compare the monthly fee and services with a similar non-branded condo before deciding.' },
      ...(brandedSummary ? [{ id: 'faq-brand-where', question: 'Where are the branded residence profiles?', answer: `The ${brandedSummary.n} branded profiles are in ${brandedSummary.places}, from ${brandedSummary.from} to ${brandedSummary.to}. Brand and building names are not shown.` }] : []),
      { id: 'faq-brand-compare', question: 'What should I compare between a branded and a regular condo?', answer: 'The monthly fee and what it covers, the written service schedule, how long the brand agreement runs, rental rules and any limits on resale or use.' }
    ],
    test: x => x.type === 'branded-residence'
  },
  {
    slug: 'close-to-work', need: 'Close to work', needOrder: 3, icon: 'briefcase', group: 'Lifestyle', label: 'Close to work',
    title: 'Condos for Sale Near Offices in Brickell & Downtown', h1: 'Condos for Sale Close to Work in Brickell and Downtown Miami',
    description: 'Typical condo profiles in the Brickell financial core, river side, bay side and Downtown Miami, close to offices, Metrorail and Metromover, by budget.',
    meaning: 'These profiles are condos in the financial core, the river and bay sides of Brickell, West Brickell and Downtown Miami, where offices and Metrorail or Metromover stations are usually close. Commute time depends on your exact office and route.',
    verify: [{ text: 'Time the door-to-door commute at rush hour, on foot and by transit.', href: '/homes/tags/close-to-work/' }, { text: 'Check parking cost if you will also drive.', href: '/ownership-costs/' }, { text: 'Compare Brickell with Downtown for your daily routine.', href: '/brickell-vs-downtown-miami/' }],
    cta: 'Send me options close to work',
    faqs: [
      { id: 'faq-work-budget', question: 'What does a home close to work in Brickell cost in these profiles?', answer: `Close-to-work condo profiles start at ${lowest(x => ['core', 'river', 'bay', 'west', 'downtown', 'key'].includes(x.area) && !isHouseX(x))} and reach ${highest(x => ['core', 'river', 'bay', 'west', 'downtown', 'key'].includes(x.area) && !isHouseX(x))}.` },
      { id: 'faq-work-transit', question: 'Which transit serves Brickell and Downtown?', answer: 'Metrorail and the free Metromover connect Brickell, Downtown and other parts of Miami. Check the nearest station to the specific building and walk the route.' }
    ],
    test: x => ['core', 'river', 'bay', 'west', 'downtown', 'key'].includes(x.area) && !isHouseX(x)
  },
  {
    slug: 'full-service-amenities', need: 'Great building amenities', needOrder: 5, icon: 'pool', group: 'Product', label: 'Full-service building',
    title: 'Full-Service Amenity Condos for Sale Near Brickell', h1: 'Full-Service Condos with Amenities for Sale in Brickell and Miami',
    description: 'Luxury, branded, new-construction and penthouse profiles in Brickell and nearby Miami, where pools, gyms and concierge are common; confirm each building.',
    meaning: 'These profiles are luxury, branded, new-construction or penthouse residences, building types where pools, fitness centres, concierge and shared lounges are common. Amenities and their monthly cost differ by building, so confirm the list for the specific home.',
    verify: [{ text: 'Get the actual amenity list and opening rules for the building.', href: '/luxury-condos/' }, { text: 'Compare the monthly association fee with what it covers.', href: '/hoa-fees/' }, { text: 'Ask about planned amenity renovations or assessments.', href: '/brickell-condo-special-assessments/' }],
    cta: 'Send me full-service options',
    faqs: [
      { id: 'faq-amen-cost', question: 'What do full-service buildings cost in these profiles?', answer: `Full-service profiles start at ${lowest(x => ['luxury-condo', 'branded-residence', 'new-construction', 'penthouse'].includes(x.type))} and reach ${highest(x => ['luxury-condo', 'branded-residence', 'new-construction', 'penthouse'].includes(x.type))}.` },
      { id: 'faq-amen-fees', question: 'Do more amenities mean higher monthly fees?', answer: 'Usually yes. Pools, gyms, staff and concierge are paid through the association fee. Compare the fee per month with the services you will actually use.' }
    ],
    test: x => ['luxury-condo', 'branded-residence', 'new-construction', 'penthouse'].includes(x.type)
  },
  {
    slug: 'newly-built', need: 'Newly built', needOrder: 14, icon: 'newHome', group: 'Product', label: 'Newly built',
    title: 'Newly Built Homes for Sale in and Near Brickell', h1: 'Newly Built Condos and Homes for Sale in Brickell and Miami',
    description: 'Typical newly completed houses and new-tower condos in Brickell and nearby Miami by budget, with the warranty, permit and inspection checks to make.',
    meaning: 'These profiles are newly completed houses or units in new towers, as opposed to pre-construction. Whether a specific home is available to move in now must be confirmed one-to-one.',
    verify: [{ text: 'Ask for the certificate of occupancy and final permits.', href: '/new-construction/' }, { text: 'Check builder warranties and who handles defects.', href: '/new-construction-vs-resale/' }, { text: 'Still order an independent inspection.', href: '/brickell-condo-buyer-questions/' }],
    cta: 'Send me newly built options',
    faqs: [
      { id: 'faq-new-range', question: 'What do newly built homes cost in these profiles?', answer: `Newly built profiles range from ${lowest(x => !!x.newBuild || (x.type === 'new-construction' && !x.preConstruction))} to ${highest(x => !!x.newBuild || (x.type === 'new-construction' && !x.preConstruction))}.` },
      { id: 'faq-new-vs-pre', question: 'What is the difference between newly built and pre-construction?', answer: 'Newly built homes are finished, so you can see what you buy. Pre-construction is bought from plans with staged deposits and delivery later. Compare price, risk and timing.' }
    ],
    test: x => !!x.newBuild || (x.type === 'new-construction' && !x.preConstruction)
  },
  {
    slug: 'studio', need: 'Studio', needOrder: 21, icon: 'box', group: 'Product', label: 'Studio',
    title: 'Studio Condos for Sale in Brickell and Miami', h1: 'Studio Condos for Sale in Brickell and Miami by Budget',
    description: 'Typical studio condo profiles in Brickell and Miami by budget, with the lease-rule, building-age and resale checks that matter for the smallest units.',
    meaning: 'These profiles are studios: one open room with a kitchen and bath, usually the lowest entry price in a tower. They suit a first purchase, a pied-à-terre or a rental, but some buildings restrict short leases.',
    verify: [{ text: 'Check the building’s minimum lease term before buying to rent.', href: '/brickell-condo-rental-restrictions/' }, { text: 'Review reserves and assessments; entry units are often in older towers.', href: '/brickell-condo-special-assessments/' }, { text: 'Ask a lender whether the building qualifies for a mortgage.', href: '/brickell-condo-mortgage-requirements/' }],
    cta: 'Send me studio options',
    faqs: [
      { id: 'faq-studio-range', question: 'What does a studio cost in these profiles?', answer: `Studio profiles range from ${lowest(x => x.beds === 0)} to ${highest(x => x.beds === 0)}.` },
      { id: 'faq-studio-rent', question: 'Can I rent out a studio in Brickell?', answer: 'Often yes, but each building sets a minimum lease term and the number of leases per year. Read the written rules before you buy to rent.' }
    ],
    test: x => x.beds === 0
  },
  {
    slug: 'under-1m', need: 'Under $1M', needOrder: 22, icon: 'coin', group: 'Buyer profile', label: 'Under $1M',
    title: 'Condos & Homes for Sale Under $1M Near Brickell', h1: 'Condos and Homes for Sale Under $1M in Brickell and Greater Miami',
    description: 'Typical condos and homes under $1M in Brickell and Greater Miami by budget, scored, with the building, insurance and closing-cost checks to make.',
    meaning: 'These profiles top out at $1M, the busiest part of the Miami market. The range runs from studios to 3-bedroom family condos, so area, building age and monthly costs decide value more than the price alone.',
    verify: [{ text: 'Compare monthly costs, not just price: HOA, taxes and insurance.', href: '/ownership-costs/' }, { text: 'Review reserves and any special assessments.', href: '/brickell-condo-special-assessments/' }, { text: 'Add closing costs to your budget.', href: '/closing-costs/' }],
    cta: 'Send me options under $1M',
    faqs: [
      { id: 'faq-1m-brickell', question: 'What can I buy in Brickell under $1M?', answer: `In these profiles, Brickell options under $1M start at ${lowest(x => x.priceMax <= 1_000_000 && isBrickellArea(x.area))}, from studios to 3-bedroom condos.` },
      { id: 'faq-1m-family', question: 'Can I find a 3-bedroom under $1M?', answer: `Yes. In these profiles, 3+ bedroom options under $1M start at ${lowest(x => x.priceMax <= 1_000_000 && x.beds >= 3)}; space per dollar is usually higher outside the Brickell core.` }
    ],
    test: x => x.priceMax <= 1_000_000
  },
  {
    slug: 'bath-per-bedroom', need: 'A bath per bedroom', needOrder: 23, icon: 'family', group: 'Product', label: 'Bath per bedroom',
    title: '3+ Bedroom Condos with a Bath per Bedroom in Miami', h1: '3+ Bedroom Homes with a Bath for Every Bedroom in Brickell and Miami',
    description: 'Typical 3+ bedroom profiles in Brickell and Miami where every bedroom has its own bathroom, by budget, with the layout and floor-plan checks to make.',
    meaning: 'These profiles have at least three bedrooms and at least as many bathrooms, so each bedroom can have its own bath. It suits families with older children, guests or relatives living together.',
    verify: [{ text: 'Ask for the official floor plan; some baths are shared or off the hall.', href: '/brickell-condo-buyer-questions/' }, { text: 'Compare monthly costs: larger units carry higher HOA and insurance.', href: '/ownership-costs/' }],
    cta: 'Send me options with a bath per bedroom',
    faqs: [
      { id: 'faq-bath-range', question: 'What does a home with a bath per bedroom cost?', answer: `In these profiles, 3+ bedroom homes with a bath for every bedroom range from ${lowest(x => x.beds >= 3 && x.baths >= x.beds)} to ${highest(x => x.beds >= 3 && x.baths >= x.beds)}.` },
      { id: 'faq-bath-why', question: 'Why does a bath per bedroom matter?', answer: 'It gives each person or guest privacy and helps resale with families. Check the floor plan: a bath counted for a bedroom may open to the hall.' }
    ],
    test: x => x.beds >= 3 && x.baths >= x.beds
  },
  {
    slug: 'oceanfront', need: 'Right on the ocean', needOrder: 24, icon: 'umbrella', group: 'Lifestyle', label: 'Oceanfront',
    title: 'Oceanfront Condos for Sale in Greater Miami by Budget', h1: 'Oceanfront Condos for Sale in Miami Beach, Sunny Isles and Key Biscayne',
    description: 'Typical oceanfront condo profiles in Miami Beach, Sunny Isles and Key Biscayne by budget, with the beach-access, insurance and salt-air checks to make.',
    meaning: 'These profiles are in buildings directly on the ocean, with the beach at the door. Oceanfront towers face more salt and storm exposure, so insurance, recent repairs and reserves matter as much as the view.',
    verify: [{ text: 'Confirm how residents reach the beach and whether access is private.', href: '/waterfront-condos/' }, { text: 'Get insurance quotes and check the flood zone and elevation.', href: '/condo-insurance/' }, { text: 'Review recent inspections, concrete repairs and reserves.', href: '/brickell-condo-special-assessments/' }],
    cta: 'Send me oceanfront options',
    faqs: [
      { id: 'faq-ocean-range', question: 'What does an oceanfront condo cost in these profiles?', answer: `Oceanfront profiles range from ${lowest(x => x.water === 'ocean')} to ${highest(x => x.water === 'ocean')}.` },
      { id: 'faq-ocean-vs-near', question: 'Is oceanfront worth it over a few blocks from the beach?', answer: 'Oceanfront gives direct beach access and open views, but usually higher prices, insurance and maintenance. A building a few blocks back can cost much less for a short walk.' }
    ],
    test: x => x.water === 'ocean'
  },
  {
    slug: 'healthy-living', need: 'Healthy living', needOrder: 25, icon: 'leaf', group: 'Lifestyle', label: 'Healthy living',
    title: 'Homes for Sale Near Healthy-Living Spots in Miami', h1: 'Homes for Sale Near Organic Markets, Juice Bars and Studios in Miami',
    description: 'Typical home profiles in Miami areas with supplement stores, organic markets, juice bars, plant-based eateries and spas within a 15-minute walk.',
    meaning: 'These profiles are measured from a public reference point where supplement and vitamin stores, organic markets, juice and smoothie bars, plant-based eateries and spas are within a 15-minute walk, scoring above 80 for Healthy Living access. The score counts places from OpenStreetMap; it says nothing about quality, prices or health benefits, and businesses open and close.',
    verify: [{ text: 'Walk from the exact building to the places you would use every week.', href: '/methodology/' }, { text: 'Check opening hours and whether a favourite store is still open.' }, { text: 'Compare monthly ownership costs, not only the price.', href: '/ownership-costs/' }],
    cta: 'Send me healthy-living options',
    faqs: [
      { id: 'faq-healthy-range', question: 'What do homes near healthy-living spots cost in these profiles?', answer: `These profiles range from ${lowest(isHealthyLiving)} to ${highest(isHealthyLiving)}.` },
      { id: 'faq-healthy-measure', question: 'How is “healthy living close by” measured?', answer: 'We count supplement and vitamin stores, organic and health-food markets, juice and smoothie bars, plant-based eateries and spas within a 15-minute routed walk of a public reference point, using OpenStreetMap. It measures access to places, not their quality or any health benefit.' }
    ],
    test: isHealthyLiving
  },
  ...themeTags,
  ...bedroomTags
];

export const MIN_TAG_PROFILES = 3;
export const tagBySlug = (slug: string) => tags.find(t => t.slug === slug);
export const profilesForTag = (t: Tag) => marketExamples.filter(t.test);
export const publishedTags = () => tags.filter(t => profilesForTag(t).length >= MIN_TAG_PROFILES);
export const tagsFor = (x: MarketExample) => publishedTags().filter(t => t.test(x));
export const tagPath = (t: Tag) => `/homes/tags/${t.slug}/`;
export const needTags = () => publishedTags().filter(t => t.matcher !== false).sort((a, b) => a.needOrder - b.needOrder);
