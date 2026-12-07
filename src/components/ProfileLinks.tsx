import Link from '@/components/SmartLink';
import { marketExamples, type MarketExample } from '@/lib/market-examples';
import { isBrickellArea, type AreaKey } from '@/lib/market-segments';
import { CAR_FREE_GUIDE, carFreeArea } from '@/lib/research/car-free';
import { areaDisplay, areaPath, isAreaPublished } from '@/lib/areas';
import { budgetBand, isHouse, profileScore, railItem } from '@/lib/profiles';
import { profilesForTag, publishedTags, tagPath } from '@/lib/tags';
import { ProfileRail } from '@/components/ProfileRail';

// "Options first": a score-sorted profile rail directly under the H1 of guides and building notebooks,
// so buyer-intent pages lead with what the budget buys before the editorial framework.
// limit: area guides show a short price teaser and hand off to the area price page (avoids duplicating it).
type Picker = { heading: string; deck: string; pick: () => MarketExample[]; tag?: string; area?: AreaKey; limit?: number };

const MAX = 10;
const brickellFirst = (list: MarketExample[]) => {
  const local = list.filter(x => isBrickellArea(x.area));
  return local.length >= 3 ? local : list;
};
const byTag = (slug: string) => () => {
  const t = publishedTags().find(x => x.slug === slug);
  return t ? brickellFirst(profilesForTag(t)) : [];
};
const where = (test: (x: MarketExample) => boolean) => () => marketExamples.filter(x => isBrickellArea(x.area) && test(x));
// One condo per budget band and area, best Profile Score first: a spread of price points for cost guides.
const spread = () => {
  const best = new Map<string, MarketExample>();
  for (const x of marketExamples.filter(x => isBrickellArea(x.area) && !isHouse(x))) {
    const k = `${budgetBand(x)}-${x.area}`;
    const cur = best.get(k);
    if (!cur || profileScore(x).overall > profileScore(cur).overall) best.set(k, x);
  }
  return [...best.values()];
};
const tag = (slug: string, heading: string, deck: string): Picker => ({ heading, deck, pick: byTag(slug), tag: slug });
const area = (a: AreaKey, heading: string): Picker => ({ heading, deck: `The three highest-scoring ${areaDisplay(a)} profiles; every profile and price band is on the ${areaDisplay(a)} price page.`, pick: where(x => x.area === a), area: a, limit: 3 });
const costDeck = 'Each profile shows its price band, monthly costs to verify and a Profile Score out of 100.';

const pickers: Record<string, Picker> = {
  'brickell-condos-under-1m': { heading: 'Brickell condos under $1M: typical profiles', deck: 'What a sub-$1M budget buys in Brickell, highest Profile Score first.', pick: where(x => !isHouse(x) && budgetBand(x) === 'under-1m'), tag: 'entry-under-500k' },
  'brickell-condos-1m-2m': { heading: 'Brickell condos from $1M to $2M: typical profiles', deck: 'What a $1M–$2M budget buys in Brickell, highest Profile Score first.', pick: where(x => budgetBand(x) === '1m-2m'), tag: 'luxury-1m-plus' },
  'luxury-condos': { heading: 'Brickell luxury condos above $2M: typical profiles', deck: 'Above $2M in Brickell, highest Profile Score first.', pick: where(x => !isHouse(x) && budgetBand(x) === '2m-plus'), tag: 'luxury-1m-plus' },
  'buyer-guides': { heading: 'Start with what your budget buys', deck: 'One profile per budget band and Brickell neighbourhood, highest Profile Score first.', pick: spread },
  'condos-for-sale': { heading: 'Brickell condos for sale by budget: typical profiles', deck: 'One profile per budget band and neighbourhood, highest Profile Score first.', pick: spread },
  'buying-a-home-in-brickell': { heading: 'Houses near Brickell: typical profiles', deck: 'House profiles near Brickell, highest Profile Score first.', pick: () => marketExamples.filter(isHouse), tag: 'house-with-yard' },
  'brickell-core': area('core', 'Typical prices in the Financial Core'),
  'brickell-bay-drive': area('bay', 'Typical prices on Brickell Bay Drive and the bay side'),
  'brickell-avenue': area('bay', 'Typical prices along Brickell Avenue'),
  'south-brickell': area('south', 'Typical prices in South Brickell'),
  'north-brickell-miami-river': area('river', 'Typical prices by the Miami River'),
  'brickell-key': area('key', 'Typical prices on Brickell Key'),
  'penthouses': { heading: 'Brickell and Miami penthouses: typical profiles', deck: 'Penthouse profiles in Brickell and nearby Miami, highest Profile Score first. Terrace and roof rights are checked unit by unit.', pick: () => marketExamples.filter(x => x.type === 'penthouse'), tag: 'penthouse-level' },
  'waterfront-condos': tag('waterfront-bay-views', 'Brickell waterfront condos: typical profiles', 'Profiles near the water, highest Profile Score first. View and exposure are checked unit by unit.'),
  'condo-insurance': tag('waterfront-bay-views', 'Waterfront profiles where insurance matters most', 'Bay-side profiles, where exposure drives insurance questions. ' + costDeck),
  'new-construction': tag('newly-built', 'New construction in Brickell: typical profiles', 'Newer-building profiles, highest Profile Score first.'),
  'new-construction-vs-resale': tag('newly-built', 'Newer-building profiles to compare with resale', 'Newer-building profiles to set against resale alternatives. ' + costDeck),
  'pre-construction': tag('pre-construction', 'Pre-construction in Brickell: typical profiles', 'Profiles in pre-construction projects, highest Profile Score first. Deposits and delivery are checked per contract.'),
  'branded-residences': tag('branded-residences', 'Branded residences in Brickell: typical profiles', 'Branded-building profiles, highest Profile Score first. Service rights are checked per contract.'),
  'foreign-buyers': tag('second-home-lock-and-leave', 'Lock-and-leave profiles for buyers abroad', 'Profiles that suit a second home managed from abroad, highest Profile Score first.'),
  'investment-properties-brickell': tag('investor-interest', 'Investor-interest profiles in Brickell', 'Profiles with investor interest, with rent benchmarks to verify, highest Profile Score first.'),
  'brickell-condo-rental-restrictions': tag('investor-interest', 'Profiles to check against rental rules', 'Investor-interest profiles; each building’s written rental rules decide what is possible. ' + costDeck),
  'financing': tag('first-time-buyer', 'First-purchase profiles to finance', 'First-purchase profiles, highest Profile Score first. ' + costDeck),
  'brickell-condo-mortgage-requirements': tag('first-time-buyer', 'First-purchase profiles and mortgage checks', 'First-purchase profiles where lender building approval matters. ' + costDeck),
  'hoa-fees': tag('full-service-amenities', 'Full-service building profiles and their HOA questions', 'Full-service profiles, where association fees carry the most services. ' + costDeck),
  'brickell-condo-special-assessments': { heading: 'Profiles by budget to check for assessments', deck: 'One profile per budget band and neighbourhood. ' + costDeck, pick: spread },
  'property-taxes': { heading: 'Profiles by budget to estimate property taxes', deck: 'One profile per budget band and neighbourhood, each with a tax estimate to verify. ' + costDeck, pick: spread },
  'closing-costs': { heading: 'Profiles by budget to price closing costs', deck: 'One profile per budget band and neighbourhood. ' + costDeck, pick: spread },
  [CAR_FREE_GUIDE]: { heading: 'Brickell homes where a car is optional: typical profiles', deck: 'Profiles in the Brickell areas scoring 80 or more on the Car-Free Living Index, highest Profile Score first.', pick: where(x => isBrickellArea(x.area) && (carFreeArea(x.area)?.index ?? 0) >= 80), tag: 'walkable-financial-core' },
  'brickell-vs-downtown-miami': { heading: 'Brickell and Downtown Miami profiles side by side', deck: 'Financial Core and Downtown Miami profiles, highest Profile Score first.', pick: () => marketExamples.filter(x => x.area === 'core' || x.area === 'downtown'), area: 'downtown' }
};

export const hasProfileLinks = (slug: string) => Boolean(pickers[slug]?.pick().length);

function Rail({ heading, deck, list, links, limit = MAX }: { heading: string; deck: string; list: MarketExample[]; links: { href: string; label: string }[]; limit?: number }) {
  const items = [...list].sort((a, b) => profileScore(b).overall - profileScore(a).overall).slice(0, limit);
  return <section className="wrap section pf-related pf-first" aria-labelledby="profiles-heading">
    <h2 id="profiles-heading" className="lm-h">{heading}</h2>
    <p className="pf-deck">{deck} Typical profiles banded from the public market, not specific homes.</p>
    <ProfileRail items={items.map(railItem)} ariaLabel={`${heading}, highest Profile Score first`} />
    <p className="tag-row">{links.map(l => <Link key={l.href} className="tag-chip" href={l.href}>{l.label} ↗︎</Link>)}<Link className="tag-chip" href="/homes/">All profiles by budget ↗︎</Link></p>
  </section>;
}

export function ProfileLinks({ slug }: { slug: string }) {
  const p = pickers[slug];
  const list = p ? p.pick() : [];
  if (!p || !list.length) return null;
  const links: { href: string; label: string }[] = [];
  const t = p.tag ? publishedTags().find(x => x.slug === p.tag) : undefined;
  if (t) links.push({ href: tagPath(t), label: `All ${t.label.toLowerCase()} profiles` });
  if (p.area && isAreaPublished(p.area)) {
    const all = { href: areaPath(p.area), label: p.limit ? `All ${list.length} ${areaDisplay(p.area)} homes by price` : `${areaDisplay(p.area)} by price` };
    if (p.limit) links.unshift(all); else links.push(all);
  }
  return <Rail heading={p.heading} deck={p.deck} list={list} links={links} limit={p.limit} />;
}

// Building notebooks: typical prices in the building's neighbourhood.
export function BuildingProfiles({ name, area: a }: { name: string; area: AreaKey }) {
  const list = marketExamples.filter(x => x.area === a);
  if (!list.length) return null;
  return <Rail heading={`Typical prices near ${name}`} deck={`${areaDisplay(a)} profiles, highest Profile Score first. These are not units in ${name}.`} list={list} links={[{ href: areaPath(a), label: `${areaDisplay(a)} by price` }]} />;
}
