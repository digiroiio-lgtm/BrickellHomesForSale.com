// Need-based tags for the typical budget profiles (phase 1: low-risk tags only).
// Every tag is DERIVED from profile data already on the site (area, type, floor band, bedrooms, price band,
// purpose); none asserts a building rule, rental permission, financing status or building condition.
// Tags that need verification (short-term rental, warrantable, inspections, assessments) come in phase 2
// with a "to be confirmed" badge. A tag page is published only when 3+ profiles carry the tag.
import { marketExamples, type MarketExample } from './market-examples';

export type Tag = {
  slug: string;
  need: string; // first-person need shown on the homepage matcher
  needOrder: number; // need-strength order on the homepage
  icon: string;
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
};

const waterCodes = new Set(['BHM-04', 'BHM-09', 'BHM-14', 'BHM-18', 'BHM-20', 'BHM-29', 'BHM-31']);

export const tags: Tag[] = [
  {
    slug: 'walkable-financial-core', need: 'I want to walk everywhere', needOrder: 5, icon: '🚶', group: 'Lifestyle', label: 'Walkable core',
    title: 'Walkable Brickell condos in the financial core', h1: 'Walkable homes in the Brickell financial core',
    description: 'Typical Brickell financial-core profiles by budget for buyers who want offices, dining, shops and Metromover within walking distance.',
    meaning: 'These profiles sit in the financial core, where offices, restaurants, shopping and Metromover stations are usually a short walk away. Walkability depends on the exact block and route, not on the area label alone.',
    verify: [{ text: 'Walk the route to work, groceries and transit at the times you would use it.', href: '/brickell-commute/' }, { text: 'Check street noise and late-night activity for the exact unit orientation.', href: '/brickell-core/' }, { text: 'Compare association fees: amenity-heavy towers in the core can cost more each month.', href: '/hoa-fees/' }],
    cta: 'Send me walkable options',
    faqs: [
      { id: 'faq-walk-what', question: 'What counts as walkable in Brickell?', answer: 'Being able to reach work, groceries, dining and a Metromover or Metrorail station on foot within a few minutes. The financial core usually offers this, but it varies by block, so walk the route before choosing.' },
      { id: 'faq-walk-cost', question: 'Do walkable Brickell condos cost more to own?', answer: 'Not always in price, but full-service towers in the core can carry higher monthly association fees. Compare the fee with what it covers and with your monthly budget.' }
    ],
    test: x => x.area === 'core'
  },
  {
    slug: 'waterfront-bay-views', need: 'I want to live near the water', needOrder: 6, icon: '🌊', group: 'Lifestyle', label: 'Near the water',
    title: 'Brickell homes near the water by budget', h1: 'Brickell homes near the water and the bay',
    description: 'Typical Brickell profiles on the bay side, Brickell Key and the water’s edge, by budget, with the insurance and view checks to make before buying.',
    meaning: 'These profiles are on the bay side, on Brickell Key or otherwise close to the water. A view depends on the exact unit, floor and future construction, so it must be confirmed for the specific home.',
    verify: [{ text: 'Confirm the view from the exact unit and whether planned buildings could block it.', href: '/waterfront-condos/' }, { text: 'Check the flood zone and get insurance quotes early.', href: '/condo-insurance/' }, { text: 'Ask about recent and planned building repairs near the water.', href: '/brickell-condo-special-assessments/' }],
    cta: 'Send me options near the water',
    faqs: [
      { id: 'faq-water-insure', question: 'Is insurance higher for homes near the water in Brickell?', answer: 'It can be. Flood zone, building age and construction affect insurance for both the building and the unit. Get quotes and check the flood zone before making an offer.' },
      { id: 'faq-water-view', question: 'Does near the water mean a guaranteed bay view?', answer: 'No. The view depends on the exact unit, floor and orientation, and can change with new construction. Confirm it for the specific home.' }
    ],
    test: x => waterCodes.has(x.code)
  },
  {
    slug: 'high-floor-views', need: 'I want high-floor views', needOrder: 7, icon: '🏙️', group: 'Product', label: 'High floor',
    title: 'High-floor Brickell condos and penthouses', h1: 'High-floor Brickell homes and penthouse-level profiles',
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
    slug: 'family-friendly', need: 'I need room for my family', needOrder: 2, icon: '👨‍👩‍👧', group: 'Buyer profile', label: 'Family size',
    title: 'Family-size Brickell homes: 3+ bedrooms', h1: 'Family-size homes in and around Brickell',
    description: 'Typical 3+ bedroom condos and houses in Brickell, South Brickell and The Roads by budget, with the school, space and cost checks families make.',
    meaning: 'These profiles have three or more bedrooms or are single-family houses. They suit families who need space; schools, play areas and building rules still need to be checked for the specific home.',
    verify: [{ text: 'Check school options and commute times from the exact address.', href: '/primary-residence-brickell/' }, { text: 'Review building rules on children’s use of amenities, pets and noise.', href: '/condo-documents/' }, { text: 'Compare total monthly costs, not only the price.', href: '/ownership-costs/' }],
    cta: 'Send me family-size options',
    faqs: [
      { id: 'faq-family-budget', question: 'What budget do I need for a 3-bedroom in Brickell?', answer: 'In these profiles, 3-bedroom condos start around $1M–$1.25M and houses near Brickell start around $1.25M–$1.5M. Exact options depend on area, floor and condition.' },
      { id: 'faq-family-house', question: 'Should a family choose a condo or a house near Brickell?', answer: 'A condo offers amenities and security with lower upkeep; a house in South Brickell or The Roads offers a yard and more space but more maintenance. Compare both on total monthly cost and daily routine.' }
    ],
    test: x => x.beds >= 3 || x.type === 'single-family'
  },
  {
    slug: 'first-time-buyer', need: 'I want my first home', needOrder: 1, icon: '🔑', group: 'Buyer profile', label: 'First purchase',
    title: 'First Brickell condo: profiles under $600K', h1: 'First-time buyer profiles in Brickell under $600K',
    description: 'Typical Brickell studio, 1-bedroom and 2-bedroom profiles up to $600K for first-time buyers, with the financing and cost checks to make first.',
    meaning: 'These profiles top out at $600K: studios, 1-bedrooms and entry-price 2-bedrooms. Lower prices often come with older buildings, so reserves, assessments and financing rules matter even more.',
    verify: [{ text: 'Get pre-approved and ask whether the building meets lender requirements.', href: '/brickell-condo-mortgage-requirements/' }, { text: 'Review reserves and any special assessments before an offer.', href: '/condo-reserves/' }, { text: 'Plan closing costs on top of the down payment.', href: '/closing-costs/' }],
    cta: 'Send me first-home options',
    faqs: [
      { id: 'faq-first-cheapest', question: 'What is the lowest budget for a Brickell condo in these profiles?', answer: 'The lowest profile here is a 1-bedroom on Brickell Key at $300K–$400K; studios and entry 2-bedrooms start around $400K–$500K.' },
      { id: 'faq-first-loan', question: 'Can I get a mortgage for any Brickell condo?', answer: 'Not always. Some buildings do not meet lender requirements because of reserves, litigation, rental share or ownership concentration. Ask your lender to review the building before you commit.' }
    ],
    test: x => x.priceMax <= 600_000 && x.type !== 'single-family'
  },
  {
    slug: 'investor-interest', need: 'I want rental income', needOrder: 3, icon: '📈', group: 'Buyer profile', label: 'Investor interest',
    title: 'Brickell condos investors consider, by budget', h1: 'Brickell profiles often considered by investors',
    description: 'Typical Brickell profiles that investors often consider, by budget, with the rental-rule, cost and vacancy checks to make before buying.',
    meaning: 'Investors often consider these profiles. This is not a statement that renting is allowed: minimum lease terms, rental frequency and approval rules differ by building and must be confirmed in the association documents.',
    verify: [{ text: 'Confirm minimum lease terms and rental limits in the current documents.', href: '/brickell-condo-rental-restrictions/' }, { text: 'Stress-test returns with vacancy, fees, taxes and insurance.', href: '/brickell-condo-investment/' }, { text: 'Check application and approval rules for tenants.', href: '/brickell-condo-application-approval/' }],
    cta: 'Send me investor options',
    faqs: [
      { id: 'faq-inv-str', question: 'Can I rent these Brickell condos on short-term platforms?', answer: 'Rental rules differ by building and many set minimum lease terms. Confirm the rules in the current association documents before buying; we mark verified rental information separately once confirmed.' },
      { id: 'faq-inv-return', question: 'How should I estimate rental returns in Brickell?', answer: 'Start from realistic rent, then subtract association fees, taxes, insurance, management, vacancy and repairs. Compare the result with your purchase price and financing cost.' }
    ],
    test: x => x.bestFor.includes('investment')
  },
  {
    slug: 'second-home-lock-and-leave', need: 'I want a second home', needOrder: 4, icon: '✈️', group: 'Buyer profile', label: 'Second home',
    title: 'Brickell second homes: lock-and-leave profiles', h1: 'Second-home and lock-and-leave profiles in Brickell',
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
    slug: 'house-with-yard', need: 'I want a house with a yard', needOrder: 8, icon: '🏡', group: 'Product', label: 'House with yard',
    title: 'Houses near Brickell: South Brickell and The Roads', h1: 'Single-family houses near Brickell by budget',
    description: 'Typical single-family house profiles in South Brickell and The Roads, from about $1.25M to $8M, with the flood, insurance and upkeep checks to make.',
    meaning: 'These profiles are single-family houses with their own entry and outdoor space, in South Brickell and The Roads. Houses carry different costs from condos: insurance, upkeep and flood exposure are the owner’s responsibility.',
    verify: [{ text: 'Check the flood zone and elevation, and get insurance quotes early.', href: '/condo-insurance/' }, { text: 'Order a full inspection, including roof, systems and drainage.', href: '/condo-inspections/' }, { text: 'Estimate property taxes after purchase, not the seller’s bill.', href: '/property-taxes/' }],
    cta: 'Send me house options',
    faqs: [
      { id: 'faq-house-price', question: 'How much does a house near Brickell cost?', answer: 'In these profiles, houses in The Roads start around $1.25M–$1.5M for an older 4-bedroom, while larger South Brickell homes reach $7.5M–$8M.' },
      { id: 'faq-house-vs-condo', question: 'What costs differ between a house and a condo near Brickell?', answer: 'A house has no condo association fee in most cases, but the owner pays all insurance, maintenance and repairs directly. Budget for roof, systems, landscaping and flood protection.' }
    ],
    test: x => x.type === 'single-family'
  }
];

export const MIN_TAG_PROFILES = 3;
export const tagBySlug = (slug: string) => tags.find(t => t.slug === slug);
export const profilesForTag = (t: Tag) => marketExamples.filter(t.test);
export const publishedTags = () => tags.filter(t => profilesForTag(t).length >= MIN_TAG_PROFILES);
export const tagsFor = (x: MarketExample) => publishedTags().filter(t => t.test(x));
export const tagPath = (t: Tag) => `/homes/tags/${t.slug}/`;
export const needTags = () => [...publishedTags()].sort((a, b) => a.needOrder - b.needOrder);
