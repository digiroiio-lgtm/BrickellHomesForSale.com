// Second batch of buyer guides. Data guides compute every number from the site's own datasets at build time
// (see ./area-access.ts); the regulatory guides cite primary sources and avoid figures that change often.
// No ratings of schools, buildings or neighbourhoods; no demographics; straight-line distance is never shown as time.
import type { Guide } from '../content';
import type { AreaKey } from '../market-segments';
import type { MarketExample } from '../market-examples';
import { carFreeArea, brickellSummary, CAR_FREE_PATH, CAR_FREE_GUIDE } from './car-free';
import {
  areaKeys, areaLabel, bandText, brickellKeys, countWithin, dataDate, floodAsOf, floodPoints, isBrickellArea, isSfha, list,
  mins, nearest, pointsOf, profileAsOf, profilesIn, proximityAsOf, toDest, usdShort, zoneLabel
} from './area-access';
import { marketExamples } from '../market-examples';

type Section = { heading: string; text: string; checks: string[] };
export type Detail = { headline: string; intro: string; sections: Section[]; brief: string; related: { label: string; href: string }[] };
export type Findings = { heading: string; intro: string; columns: string[]; rows: string[][]; caption: string };
export type DataGuide = { guide: Guide; detail: Detail; faqs: { question: string; answer: string }[]; matrix: { heading: string; intro: string; rows: [string, string, string][] }; findings?: Findings };

const pAsOf = () => dataDate(proximityAsOf());
const travelCaption = () => `Routed on the street network (OSRM on OpenStreetMap) from public reference points in each area; drive times assume no traffic. Data: ${pAsOf()}.`;
const profileCaption = () => `Typical profiles banded from the public market (price bands of at least $100K, interior in 200 sq ft bands), not listings. Snapshot: ${dataDate(profileAsOf())}.`;
const short = (a: AreaKey) => areaLabel(a).replace(/^Brickell – (\w+)(?: (\w+))?$/, (_, x: string, y?: string) => `Brickell ${x.charAt(0).toUpperCase()}${x.slice(1)}${y ? ` ${y.charAt(0).toUpperCase()}${y.slice(1)}` : ''}`);
const beds = (xs: MarketExample[]) => { const b = [...new Set(xs.map(x => x.beds))].sort((a, c) => a - c); return b.map(n => n === 0 ? 'studio' : `${n}-bed`).join(', '); };
const sqft = (xs: MarketExample[]) => `${Math.min(...xs.map(x => x.sqftMin)).toLocaleString('en-US')}–${Math.max(...xs.map(x => x.sqftMax)).toLocaleString('en-US')} sq ft`;

// ---------------------------------------------------------------------------------------------
// 1. Where to live if you work in Brickell
// ---------------------------------------------------------------------------------------------
const commuteRows = () => areaKeys.map(a => {
  const core = toDest(a, 'financialCore'), cf = carFreeArea(a);
  return { a, walk: core.walk, drive: core.drive, rail: cf?.railBest ?? null, index: cf?.index ?? null, profiles: profilesIn(a) };
}).sort((x, y) => (x.walk ?? 999) - (y.walk ?? 999) || (x.drive ?? 999) - (y.drive ?? 999));

function commuteGuide(): DataGuide {
  const rows = commuteRows();
  const walk15 = rows.filter(r => r.walk != null && r.walk <= 15);
  const drive10 = rows.filter(r => (r.walk == null || r.walk > 15) && r.drive != null && r.drive <= 10);
  const far = rows.filter(r => r.drive != null && r.drive >= 20);
  const slug = 'where-to-live-if-you-work-in-brickell';
  return {
    guide: {
      slug, title: 'Where to live if you work in Brickell: commute by area', eyebrow: 'Commute guide',
      description: `Routed walk and drive times from ${rows.length} Miami areas to Brickell’s financial core, with rail access and typical price bands, from public reference points.`,
      intent: 'close-to-work', budget: 'any', type: 'condo', lead: 'Tell us where you work and how you want to get there.',
      checks: ['Time the commute from the actual building at the hour you would travel, not from the neighbourhood centre.', 'Decide whether you will walk, take Metromover or Metrorail, or drive, and check parking at the office.', 'Compare the monthly cost of a parking space with the time saved by living closer.'],
      decision: `${list(walk15.map(r => short(r.a)))} are within a 15-minute routed walk of the financial core. ${drive10.length ? `${list(drive10.map(r => short(r.a)))} are within a 10-minute drive without traffic` : ''}${far.length ? `, while ${list(far.map(r => short(r.a)))} are 20 minutes or more by car before traffic` : ''}.`,
      sourceKeys: ['osm', 'county']
    },
    findings: {
      heading: 'Commute to Brickell by area', intro: 'Fastest time from any of each area’s public reference points to Brickell City Centre, sorted by walk then drive.',
      columns: ['Area', 'Walk to the core', 'Drive (no traffic)', 'Walk to rail', 'Car-Free Index', 'Typical prices'],
      rows: rows.map(r => [areaLabel(r.a), mins(r.walk), mins(r.drive), mins(r.rail), r.index == null ? '–' : `${r.index}/100`, bandText(r.profiles)]),
      caption: travelCaption()
    },
    detail: {
      headline: 'Start with the commute you will actually make',
      intro: 'Living close to work in Miami is mostly about how you will travel at rush hour. The table uses routed times from public places in each area (parks, plazas and stations) to Brickell City Centre; drive times are measured without traffic, so treat them as the best case.',
      sections: [
        { heading: 'Walking distance: the Brickell sub-areas', text: `${list(walk15.map(r => `${short(r.a)} (${mins(r.walk)})`))} are within a 15-minute walk of the core from at least one reference point. A short walk usually matters more than a short drive, because it does not change with traffic.`, checks: ['Walk the route at commute time, including crossings and shade.', 'Check whether the building has a direct path to Brickell Avenue or the Metromover.', 'Ask how long the elevators take at peak hours in a tall building.'] },
        { heading: 'Rail and short drives', text: `Metromover is free and links Brickell with Downtown and Omni; Metrorail stops at Brickell and Vizcaya. ${drive10.length ? `${list(drive10.map(r => short(r.a)))} are within a 10-minute drive before traffic.` : ''} Read the walk-to-rail column with the drive time: an area with a short walk to a station can beat a short drive at rush hour.`, checks: ['Check Metromover and Metrorail hours for your schedule.', 'Ask the office about parking cost and availability.', 'Try the drive once at the real departure time before you commit.'] },
        { heading: 'Longer commutes and what they buy', text: `${far.length ? `${list(far.map(r => short(r.a)))} are 20 minutes or more by car from the core before traffic.` : 'Some areas are a longer drive.'} The typical price column shows what each area’s profiles span, so you can weigh time against space and budget.`, checks: ['Price the parking space and second car you may need.', 'Compare the commute on a weekday and in summer rain.', 'Check whether hybrid work changes how often you make the trip.'] }
      ],
      brief: 'Tell us where you work and how you plan to commute; we match profiles in the areas where that trip is short.',
      related: [{ label: 'Living in Brickell without a car', href: `/${CAR_FREE_GUIDE}/` }, { label: 'Miami Car-Free Living Index', href: CAR_FREE_PATH }, { label: 'Brickell vs Downtown Miami', href: '/brickell-vs-downtown-miami/' }, { label: 'Condos close to work', href: '/homes/tags/close-to-work/' }]
    },
    faqs: [
      { question: 'Which areas are walkable to Brickell offices?', answer: `${list(walk15.map(r => `${short(r.a)} (${mins(r.walk)})`))} are within a 15-minute routed walk of Brickell City Centre from at least one public reference point.` },
      { question: 'Where can I live within a short drive of Brickell?', answer: drive10.length ? `${list(drive10.map(r => `${short(r.a)} (${mins(r.drive)})`))} are within a 10-minute drive measured without traffic. Rush-hour times are longer, so test the route at your real departure time.` : 'Drive times are listed in the table; test them at your real departure time.' },
      { question: 'Are these commute times from a specific building?', answer: 'No. They are measured from public reference points such as parks, plazas and stations in each area, routed on the street network. A building a few blocks away can be faster or slower.' }
    ],
    matrix: {
      heading: 'Commute: what to compare', intro: 'Compare every home on your shortlist with the same commute evidence.',
      rows: [['Walk', 'Routed walk from the building to your office', 'A walk does not change with traffic'], ['Rail', 'Walk to Metromover or Metrorail and service hours', 'Rail can beat a short drive at rush hour'], ['Drive', 'Drive at your departure time and office parking cost', 'Free-flow drive times are a best case'], ['Budget', 'Typical prices in each area', 'Time saved is weighed against space and price']]
    }
  };
}

// ---------------------------------------------------------------------------------------------
// 2. What $500K, $1M or $2M buys
// ---------------------------------------------------------------------------------------------
const BUDGETS = [500_000, 1_000_000, 2_000_000];
/** Profiles a budget reaches: the band starts at or below the budget and ends no lower than 80% of it. */
export const budgetMatches = (b: number) => marketExamples.filter(x => x.priceMin <= b && x.priceMax >= 0.8 * b);

function budgetGuide(): DataGuide {
  const rows = BUDGETS.flatMap(b => {
    const m = budgetMatches(b);
    const byArea = new Map<AreaKey, MarketExample[]>();
    for (const x of m) byArea.set(x.area, [...(byArea.get(x.area) ?? []), x]);
    return [...byArea.entries()].sort((x, y) => Number(isBrickellArea(y[0])) - Number(isBrickellArea(x[0])) || areaLabel(x[0]).localeCompare(areaLabel(y[0])))
      .map(([a, xs]) => [usdShort(b), areaLabel(a), beds(xs), sqft(xs), String(xs.length)]);
  });
  const summary = (b: number) => {
    const m = budgetMatches(b), br = m.filter(x => isBrickellArea(x.area));
    return { b, n: m.length, br: br.length, beds: beds(m), brBeds: br.length ? beds(br) : '', areas: new Set(m.map(x => x.area)).size };
  };
  const s = BUDGETS.map(summary);
  const slug = 'what-can-you-buy-in-brickell-by-budget';
  return {
    guide: {
      slug, title: 'What $500K, $1M or $2M buys in Brickell and Miami', eyebrow: 'Budget guide',
      description: 'Layouts, interior sizes and areas that $500K, $1M and $2M typically reach in Brickell and nearby Miami, from banded market profiles.',
      intent: 'budget', budget: 'any', type: 'condo', lead: 'Tell us your budget and the layout you need.',
      checks: ['Set the budget as the all-in monthly cost, including association fees, taxes and insurance, not just the price.', 'Decide which matters more at your budget: bedrooms, interior size, floor or area.', 'Ask for current availability: typical bands describe the market, not homes on offer today.'],
      decision: s.map(x => `${usdShort(x.b)} typically reaches ${x.beds} homes in ${x.areas} areas${x.br ? ` (${x.br} Brickell profiles: ${x.brBeds})` : ''}`).join('; ') + '.',
      sourceKeys: ['tax', 'condo']
    },
    findings: {
      heading: 'What each budget reaches, by area', intro: 'A profile counts for a budget when its price band starts at or below the budget and ends at no less than 80% of it. Brickell areas are listed first.',
      columns: ['Budget', 'Area', 'Layouts', 'Interior', 'Profiles'], rows, caption: profileCaption()
    },
    detail: {
      headline: 'Read a budget as a layout, a size and an area',
      intro: 'The same budget buys very different homes across Brickell and Miami. This guide groups the site’s typical profiles by three common budgets so you can see the layouts, interior sizes and areas each one reaches before you shortlist buildings.',
      sections: s.map(x => ({
        heading: `Around ${usdShort(x.b)}`,
        text: `${x.n} typical profiles reach ${usdShort(x.b)}, across ${x.areas} areas, with ${x.beds} layouts.${x.br ? ` In Brickell, ${x.br} profiles reach this budget (${x.brBeds}).` : ' No Brickell profile sits in this band at the snapshot date.'}`,
        checks: x.b <= 500_000 ? ['Check the minimum lease term and rental rules if you may rent the home.', 'Compare association fees per month, which weigh more at this price.', 'Ask about special assessments and the reserve study.'] : x.b <= 1_000_000 ? ['Compare interior size and bedroom count across areas at the same price.', 'Check the building’s insurance and reserve position before comparing finishes.', 'Ask about parking: a space may be extra.'] : ['Compare floor band and outlook, which drive price at this level.', 'Ask for the building’s inspection and reserve records.', 'Check whether a larger home in another area fits your routine better.']
      })),
      brief: 'Tell us your budget and the layout you need; we match the profiles in the areas where it goes furthest.',
      related: [{ label: 'Brickell condos under $1M', href: '/brickell-condos-under-1m/' }, { label: 'Brickell condos $1M–$2M', href: '/brickell-condos-1m-2m/' }, { label: 'Ownership costs', href: '/ownership-costs/' }, { label: 'All profiles by budget', href: '/homes/' }]
    },
    faqs: s.map(x => ({ question: `What does ${usdShort(x.b)} buy in Brickell?`, answer: x.br ? `${x.br} typical Brickell profiles reach ${usdShort(x.b)} (${x.brBeds}); across Miami, ${x.n} profiles in ${x.areas} areas do. Profiles are typical banded descriptions of the public market, not homes for sale.` : `At the snapshot date no Brickell profile sits in this band; across Miami ${x.n} profiles in ${x.areas} areas do. Profiles are typical banded descriptions, not homes for sale.` })),
    matrix: {
      heading: 'Budget: what to compare', intro: 'Compare homes at the same budget on what they cost to own, not only the price.',
      rows: [['Layout', 'Bedrooms and bathrooms', 'The same price buys different layouts by area'], ['Interior', 'Interior size band', 'Size per dollar varies widely across Miami'], ['Monthly cost', 'Association fees, taxes and insurance', 'Two homes at one price can differ by hundreds a month'], ['Building', 'Reserves, inspections and assessments', 'A lower price can hide a large future cost']]
    }
  };
}

// ---------------------------------------------------------------------------------------------
// 3. Brickell vs Edgewater
// ---------------------------------------------------------------------------------------------
function compareGuide(): DataGuide {
  const B = brickellKeys, E: AreaKey = 'edgewater';
  const best = (f: (a: AreaKey) => number | null, keys: AreaKey[]) => { const v = keys.map(f).filter((x): x is number => x != null); return v.length ? Math.min(...v) : null; };
  const most = (f: (a: AreaKey) => number, keys: AreaKey[]) => Math.max(...keys.map(f));
  const bs = brickellSummary(), ecf = carFreeArea(E);
  const bProfiles = B.flatMap(profilesIn), eProfiles = profilesIn(E);
  const zones = (keys: AreaKey[]) => { const f = keys.flatMap(floodPoints); return { sfha: f.filter(p => isSfha(p.floodZone)).length, n: f.length, evac: [...new Set(f.map(p => p.evacZone).filter(Boolean))].sort().join(', ') || 'none' }; };
  const bz = zones(B), ez = zones([E]);
  const two = (xs: MarketExample[]) => { const t = xs.filter(x => x.beds === 2); return t.length ? `${bandText(t)} (${t.length})` : 'none'; };
  const rows: string[][] = [
    ['Public reference points', String(B.reduce((n, a) => n + pointsOf(a).length, 0)), String(pointsOf(E).length)],
    ['Car-Free Living Index', `${bs.index}/100`, ecf ? `${ecf.index}/100` : '–'],
    ['Walk to nearest rail station', mins(best(a => carFreeArea(a)?.railBest ?? null, B)), mins(ecf?.railBest ?? null)],
    ['Drive to Brickell City Centre (no traffic)', mins(best(a => toDest(a, 'financialCore').drive, B)), mins(toDest(E, 'financialCore').drive)],
    ['Grocery stores within a 10-minute walk', String(most(a => countWithin(a, 'walk10', 'groceries'), B)), String(countWithin(E, 'walk10', 'groceries'))],
    ['Parks within a 10-minute walk', String(most(a => countWithin(a, 'walk10', 'parks'), B)), String(countWithin(E, 'walk10', 'parks'))],
    ['Walk to nearest marina', mins(best(a => nearest(a, 'waterfront', 'marina').walk, B)), mins(nearest(E, 'waterfront', 'marina').walk)],
    ['Reference points in a FEMA high-risk flood zone', `${bz.sfha} of ${bz.n}`, `${ez.sfha} of ${ez.n}`],
    ['Hurricane evacuation zones at those points', bz.evac, ez.evac],
    ['Typical profiles and price span', `${bProfiles.length}, ${bandText(bProfiles)}`, `${eProfiles.length}, ${bandText(eProfiles)}`],
    ['2-bedroom profiles', two(bProfiles), two(eProfiles)]
  ];
  const slug = 'brickell-vs-edgewater';
  const railB = best(a => carFreeArea(a)?.railBest ?? null, B), railE = ecf?.railBest ?? null;
  return {
    guide: {
      slug, title: 'Brickell vs Edgewater: commute, access, flood and price', eyebrow: 'Neighbourhood comparison',
      description: 'Brickell and Edgewater compared on walk access, rail, commute, flood zones and typical prices, from the same public data for both.',
      intent: 'compare-areas', budget: 'any', type: 'condo', lead: 'Tell us which daily routine matters most to you.',
      checks: ['Compare the walk to rail and groceries from each building you shortlist, not the neighbourhood average.', 'Check the FEMA flood zone and elevation certificate for each building.', 'Compare all-in monthly costs at the same layout in both areas.'],
      decision: `Brickell scores ${bs.index}/100 on the Car-Free Living Index against ${ecf ? `${ecf.index}/100 for Edgewater` : 'Edgewater'}, with rail ${mins(railB)} away at best versus ${mins(railE)}. Edgewater is ${mins(toDest(E, 'financialCore').drive)} by car from Brickell City Centre without traffic. Typical prices span ${bandText(bProfiles)} in Brickell and ${bandText(eProfiles)} in Edgewater.`,
      sourceKeys: ['osm', 'county', 'countyFlood', 'flood']
    },
    findings: { heading: 'Brickell and Edgewater side by side', intro: 'Brickell combines its seven sub-areas: best value across their reference points, or the most found from any one point.', columns: ['Measure', 'Brickell', 'Edgewater'], rows, caption: `${travelCaption()} Flood zones from Miami-Dade County Open Data (${dataDate(floodAsOf())}). ${profileCaption()}` },
    detail: {
      headline: 'Compare the two areas on the same evidence',
      intro: 'Brickell and Edgewater are both bayfront high-rise neighbourhoods close to Downtown Miami. They differ most in rail access, distance to the financial core and the mix of homes. Every figure here is measured the same way for both.',
      sections: [
        { heading: 'Daily access', text: `Brickell’s reference points reach rail in ${mins(railB)} at best, Edgewater’s in ${mins(railE)}. Grocery and park counts show what is reachable on foot from the best-placed point in each area.`, checks: ['Walk from each shortlisted building to the nearest grocery and station.', 'Check shade and crossings on Biscayne Boulevard and Brickell Avenue.', 'List the trips you would still drive.'] },
        { heading: 'Flood zones and storms', text: `${bz.sfha} of ${bz.n} Brickell reference points and ${ez.sfha} of ${ez.n} in Edgewater fall in a FEMA Special Flood Hazard Area. Zones change block by block, so check each address on the FEMA map.`, checks: ['Ask for the building’s elevation certificate.', 'Check the master flood insurance policy and its deductible.', 'Confirm the hurricane evacuation zone for the address.'] },
        { heading: 'What the money buys', text: `Typical profiles span ${bandText(bProfiles)} in Brickell and ${bandText(eProfiles)} in Edgewater. Compare the same layout in both areas, then the monthly costs.`, checks: ['Compare 2-bedroom bands in both areas.', 'Compare association fees and what they include.', 'Ask about new construction versus resale in each area.'] }
      ],
      brief: 'Tell us your routine and budget; we match profiles in Brickell and Edgewater side by side.',
      related: [{ label: 'Brickell vs Downtown Miami', href: '/brickell-vs-downtown-miami/' }, { label: 'Miami flood zones by neighbourhood', href: '/miami-flood-zones-by-neighbourhood/' }, { label: 'Miami Car-Free Living Index', href: CAR_FREE_PATH }, { label: 'Where to live if you work in Brickell', href: '/where-to-live-if-you-work-in-brickell/' }]
    },
    faqs: [
      { question: 'Is Brickell or Edgewater more walkable?', answer: `On the Car-Free Living Index Brickell scores ${bs.index}/100 and Edgewater ${ecf ? `${ecf.index}/100` : 'is not scored'}. The index weighs daily needs within a 10-minute walk and the walk to rail, from public reference points.` },
      { question: 'How far is Edgewater from Brickell?', answer: `From Edgewater’s reference points Brickell City Centre is ${mins(toDest(E, 'financialCore').drive)} by car without traffic${toDest(E, 'financialCore').walk == null ? ' and beyond a comfortable walk' : ''}. Metromover’s Omni loop and buses also connect the two.` },
      { question: 'Which area has more flood risk?', answer: `${bz.sfha} of ${bz.n} Brickell reference points and ${ez.sfha} of ${ez.n} Edgewater points sit in a FEMA high-risk zone. Risk depends on the exact address and building elevation, so check both for each home.` }
    ],
    matrix: { heading: 'Brickell or Edgewater: what to compare', intro: 'Use the same checks for homes in both areas.', rows: [['Rail', 'Walk to Metromover or Metrorail', 'Decides whether a car is optional'], ['Commute', 'Trip to your office at rush hour', 'Edgewater adds a drive or a transfer for Brickell jobs'], ['Flood', 'FEMA zone and elevation certificate', 'Drives insurance and resale'], ['Price', 'Same layout, all-in monthly cost', 'Compares like with like']] }
  };
}

// ---------------------------------------------------------------------------------------------
// 4. Waterfront living
// ---------------------------------------------------------------------------------------------
const settings: Record<NonNullable<MarketExample['water']>, string> = { bay: 'on the bay', ocean: 'on the ocean', 'near-ocean': 'a few blocks from the ocean', river: 'on the river', waterway: 'on a canal or the Intracoastal' };
function waterGuide(): DataGuide {
  const withWater = marketExamples.filter(x => x.water);
  const rows = areaKeys.map(a => ({ a, xs: withWater.filter(x => x.area === a), f: floodPoints(a) })).filter(r => r.xs.length)
    .sort((x, y) => y.xs.length - x.xs.length || areaLabel(x.a).localeCompare(areaLabel(y.a)));
  const bySetting = (Object.keys(settings) as (keyof typeof settings)[]).map(k => ({ k, xs: withWater.filter(x => x.water === k) })).filter(s => s.xs.length);
  const slug = 'waterfront-living-in-miami';
  return {
    guide: {
      slug, title: 'Waterfront living in Miami: bay, ocean and river by area', eyebrow: 'Waterfront guide',
      description: 'Where Miami’s waterfront homes sit (bay, ocean, river or canal), what they typically cost by area and the flood zones to check, from banded profiles.',
      intent: 'waterfront', budget: 'any', type: 'waterfront condo', lead: 'Tell us which water you want to live on.',
      checks: ['Decide which water you want: open bay views, ocean beach, a river or a canal with dockage.', 'Check the FEMA flood zone, elevation certificate and master insurance policy for each building.', 'Ask whether the view is protected or could be blocked by a planned tower.'],
      decision: `${withWater.length} of ${marketExamples.length} typical profiles sit on or near the water: ${list(bySetting.map(s => `${s.xs.length} ${settings[s.k]}`))}. ${list(rows.slice(0, 3).map(r => short(r.a)))} have the most waterfront profiles.`,
      sourceKeys: ['flood', 'countyFlood', 'condo']
    },
    findings: {
      heading: 'Waterfront profiles by area', intro: 'Each profile’s water setting was checked by hand; flood zones are looked up at the area’s public reference points, not at the homes.',
      columns: ['Area', 'Waterfront profiles', 'Setting', 'Typical prices', 'Flood zones at reference points'],
      rows: rows.map(r => [areaLabel(r.a), String(r.xs.length), [...new Set(r.xs.map(x => settings[x.water!]))].join('; '), bandText(r.xs), [...new Set(r.f.map(zoneLabel))].join(', ') || '–']),
      caption: `${profileCaption()} Flood zones: Miami-Dade County Open Data, FEMA layer (${dataDate(floodAsOf())}).`
    },
    detail: {
      headline: 'Choose the water first, then the building',
      intro: 'Waterfront in Miami means different things: open Biscayne Bay views from Brickell and Edgewater, ocean beachfront in Miami Beach and Sunny Isles, the Miami River, or canals and the Intracoastal in Aventura. Each comes with its own price, view and flood questions.',
      sections: bySetting.slice(0, 3).map(s => ({ heading: `Homes ${settings[s.k]}`, text: `${s.xs.length} typical profiles are ${settings[s.k]}, spanning ${bandText(s.xs)} across ${list([...new Set(s.xs.map(x => short(x.area)))])}.`, checks: ['Check the FEMA flood zone and the elevation certificate.', 'Ask how the building protects windows and balconies from storms.', 'Check what the association fee covers for seawalls, docks or beach access.'] })),
      brief: 'Tell us which water you want to live on and your budget; we match waterfront profiles by area.',
      related: [{ label: 'Waterfront condos in Brickell', href: '/waterfront-condos/' }, { label: 'Waterfront vs inland Brickell', href: '/waterfront-vs-inland-brickell/' }, { label: 'Living near a marina in Miami', href: '/living-near-a-marina-in-miami/' }, { label: 'Miami flood zones by neighbourhood', href: '/miami-flood-zones-by-neighbourhood/' }]
    },
    faqs: [
      { question: 'Where are waterfront homes in Miami?', answer: `In the site’s typical profiles, ${list(rows.slice(0, 4).map(r => `${short(r.a)} (${r.xs.length})`))} have the most homes on or near the water.` },
      { question: 'Do waterfront homes cost more?', answer: 'Usually, but it depends on the setting and the building. Compare a waterfront home with an inland home of the same layout in the same area, then compare monthly costs including flood insurance.' },
      { question: 'Is every waterfront home in a high-risk flood zone?', answer: 'No. Zones vary block by block and with ground elevation. Check the exact address on the FEMA Flood Map Service Center and ask for the building’s elevation certificate.' }
    ],
    matrix: { heading: 'Waterfront: what to compare', intro: 'Compare waterfront homes on the water itself and on what it costs to own.', rows: [['Setting', 'Bay, ocean, river or canal', 'Decides view, beach and boating'], ['Flood', 'FEMA zone and elevation certificate', 'Drives insurance cost'], ['View', 'Protected or could be blocked', 'A view is part of the price'], ['Building', 'Seawall, windows and reserves', 'Salt air raises upkeep']] }
  };
}

// ---------------------------------------------------------------------------------------------
// 5. Schools near Brickell (distance only)
// ---------------------------------------------------------------------------------------------
function schoolGuide(): DataGuide {
  const rows = areaKeys.map(a => {
    const pub = nearest(a, 'schools', 'public-school');
    return { a, pub, nPub: countWithin(a, 'walk15', 'schools', 'public-school'), nCh: countWithin(a, 'walk15', 'schools', 'charter-school'), nPr: countWithin(a, 'walk15', 'schools', 'private-school'), care: nearest(a, 'schools', 'childcare') };
  }).sort((x, y) => Number(isBrickellArea(y.a)) - Number(isBrickellArea(x.a)) || (x.pub.walk ?? 999) - (y.pub.walk ?? 999));
  const br = rows.filter(r => isBrickellArea(r.a));
  const walk10 = br.filter(r => r.pub.walk != null && r.pub.walk <= 10);
  const slug = 'schools-near-brickell';
  return {
    guide: {
      slug, title: 'Schools near Brickell: distance to schools by area', eyebrow: 'Family guide',
      description: 'Routed walk and drive times to the nearest public school and counts of schools within a 15-minute walk, by area. Distance only: no school ratings.',
      intent: 'family', budget: 'any', type: 'condo', lead: 'Tell us the ages of your children and the schools you are considering.',
      checks: ['Confirm the assigned public school for the exact address with Miami-Dade County Public Schools; boundaries follow addresses, not neighbourhoods.', 'Time the school run at drop-off hour, including the building’s garage exit.', 'Ask the building about school-bus stops and family rules for common areas.'],
      decision: `${walk10.length} of ${br.length} Brickell areas have a public school within a 10-minute routed walk of a reference point${walk10.length ? ` (${list(walk10.map(r => short(r.a)))})` : ''}. Distances describe access only; this guide does not rate schools.`,
      sourceKeys: ['osm', 'mdcps']
    },
    findings: {
      heading: 'Distance to schools by area', intro: 'Fastest routed time from any of the area’s reference points, and the most schools found within a 15-minute walk of one point. Schools come from OpenStreetMap and may be incomplete.',
      columns: ['Area', 'Nearest public school (walk)', 'Drive', 'Public / charter / private within 15-min walk', 'Nearest childcare (walk)'],
      rows: rows.map(r => [areaLabel(r.a), mins(r.pub.walk), mins(r.pub.drive), `${r.nPub} / ${r.nCh} / ${r.nPr}`, mins(r.care.walk)]),
      caption: travelCaption()
    },
    detail: {
      headline: 'Start with the assigned school, then the trip',
      intro: 'In Miami-Dade, the public school a child attends depends on the home’s address, with magnet and choice programmes on top. This guide shows only how far schools are from each area, so you can plan the daily trip. It does not rate or rank any school.',
      sections: [
        { heading: 'Public schools on foot', text: `From Brickell reference points the nearest public school is a ${mins(Math.min(...br.map(r => r.pub.walk ?? 999)))} walk at best. The closest school is not always the assigned one.`, checks: ['Use the district’s school locator for the exact address.', 'Ask about magnet and choice application deadlines.', 'Walk the route at drop-off time.'] },
        { heading: 'Private, charter and childcare', text: 'Counts within a 15-minute walk show how many options are reachable on foot from one point; admission, cost and waiting lists vary and are not shown here.', checks: ['Contact schools directly about places and transport.', 'Check childcare hours against your commute.', 'Ask whether schools run buses from your area.'] },
        { heading: 'Living with children in a high-rise', text: 'Building rules matter as much as distance: pool hours, play areas, stroller storage and how quickly you can get from the unit to the street.', checks: ['Read the rules on children in common areas.', 'Check elevator wait times at school-run hours.', 'Ask about storage for strollers and bikes.'] }
      ],
      brief: 'Tell us the schools you are considering and your budget; we match profiles with the shortest trip.',
      related: [{ label: 'Primary residence in Brickell', href: '/primary-residence-brickell/' }, { label: 'Buying a home in Brickell', href: '/buying-a-home-in-brickell/' }, { label: 'Where to live if you work in Brickell', href: '/where-to-live-if-you-work-in-brickell/' }, { label: 'Brickell condo pet rules', href: '/brickell-condo-pet-rules/' }]
    },
    faqs: [
      { question: 'Are there public schools within walking distance of Brickell?', answer: `${walk10.length ? `Yes: ${list(walk10.map(r => `${short(r.a)} (${mins(r.pub.walk)})`))} have a public school within a 10-minute routed walk of a reference point.` : 'The nearest public schools are listed by area in the table.'} The assigned school depends on the exact address.` },
      { question: 'Does this guide rate schools?', answer: 'No. It shows routed distances and counts only. Check school information directly with Miami-Dade County Public Schools and each school.' },
      { question: 'How do I find the assigned school for a condo?', answer: 'Enter the building’s exact address in the Miami-Dade County Public Schools locator. Boundaries can change, so confirm before you buy.' }
    ],
    matrix: { heading: 'Schools: what to compare', intro: 'Compare homes on the school trip, not only the distance.', rows: [['Assignment', 'Assigned school for the exact address', 'Boundaries follow addresses'], ['Trip', 'Walk or drive at drop-off hour', 'Garage exits and traffic add minutes'], ['Options', 'Private, charter and choice programmes nearby', 'Admission and cost vary'], ['Building', 'Family rules and storage', 'Daily life with children']] }
  };
}

// ---------------------------------------------------------------------------------------------
// 6. Milestone inspections and reserve studies (regulatory, sourced)
// ---------------------------------------------------------------------------------------------
const milestoneGuide = (): DataGuide => ({
  guide: {
    slug: 'condo-milestone-inspections-and-reserve-studies', title: 'Florida condo milestone inspections and reserve studies', eyebrow: 'Building due diligence',
    description: 'What Florida’s milestone inspections and structural integrity reserve studies are, what they mean for buyers and which documents to request before you buy.',
    intent: 'due-diligence', budget: 'any', type: 'condo', lead: 'Tell us which buildings you are considering.',
    checks: ['Request the latest milestone inspection report (phase one and, if required, phase two) and the structural integrity reserve study.', 'Ask whether repairs are planned, how they will be funded and whether a special assessment has been approved or proposed.', 'Check the building’s recertification and inspection status with the local building department.'],
    decision: 'Under Florida law, condominium buildings of three or more habitable stories need a milestone inspection once they reach about 30 years (earlier where the local building official requires it) and every 10 years after, plus a structural integrity reserve study at least every 10 years. Buyers should read both, because they show the repairs a building expects and whether reserves can pay for them.',
    sourceKeys: ['dbprInspections', 'fl553', 'fl718', 'condo']
  },
  detail: {
    headline: 'Read the building’s health before the unit’s finishes',
    intro: 'After the 2021 Surfside collapse, Florida added two requirements for condominium buildings: milestone inspections of the structure and structural integrity reserve studies (SIRS) that plan and fund major repairs. For a buyer, these documents are the clearest view of what a building will cost to maintain.',
    sections: [
      { heading: 'Milestone inspections', text: 'A licensed architect or engineer inspects the building’s structure. Phase one is a visual inspection; if it finds substantial structural deterioration, a phase two inspection follows with a plan for repairs. Florida Statutes section 553.899 sets the timing and lets local building officials require the first inspection earlier, for example near salt water.', checks: ['Ask for the phase one report and any phase two report.', 'Ask what repairs were recommended and their status.', 'Check with the building department whether the inspection was submitted.'] },
      { heading: 'Structural integrity reserve studies', text: 'A SIRS lists the building’s major structural and safety components (such as the roof, structure, fireproofing, plumbing, electrical, waterproofing and windows), estimates their remaining life and sets the reserves needed to replace them. Florida Statutes section 718.112 requires associations to fund those reserves; the 2025 law (HB 913) added limited, temporary relief for associations that have just completed a milestone inspection.', checks: ['Request the latest SIRS and the current budget.', 'Compare the reserves the study recommends with what the budget funds.', 'Ask whether the association has used any temporary funding relief.'] },
      { heading: 'What it means for your purchase', text: 'Buildings catching up on repairs or reserves often raise association fees or levy special assessments. Lenders also review inspection and repair status, which can affect financing (see warrantable vs non-warrantable condos).', checks: ['Ask the seller to disclose approved or proposed assessments in writing.', 'Budget for a fee increase if reserves are underfunded.', 'Ask your lender early whether the building qualifies.'] }
    ],
    brief: 'Tell us the buildings you are considering; we help you request the right documents before you commit.',
    related: [{ label: 'Brickell condo special assessments', href: '/brickell-condo-special-assessments/' }, { label: 'Warrantable vs non-warrantable condos', href: '/warrantable-vs-non-warrantable-condos/' }, { label: 'HOA fees in Brickell', href: '/hoa-fees/' }, { label: 'Brickell condo mortgage requirements', href: '/brickell-condo-mortgage-requirements/' }]
  },
  faqs: [
    { question: 'Which Florida condos need a milestone inspection?', answer: 'Condominium and cooperative buildings of three or more habitable stories, once they reach about 30 years from their certificate of occupancy (earlier where the local building official requires it), and every 10 years after. See Florida Statutes section 553.899.' },
    { question: 'What is a structural integrity reserve study?', answer: 'A study of a building’s major structural and safety components that estimates their remaining life and the reserves needed to repair or replace them. Florida Statutes section 718.112 requires it at least every 10 years for buildings of three or more habitable stories.' },
    { question: 'What should a buyer ask for?', answer: 'The latest milestone inspection reports, the SIRS, the current budget and reserve schedule, board minutes discussing repairs, and written disclosure of any approved or proposed special assessment.' }
  ],
  matrix: { heading: 'Inspections and reserves: what to compare', intro: 'Ask every building on your shortlist for the same documents.', rows: [['Milestone inspection', 'Phase one and phase two reports', 'Shows structural condition and required repairs'], ['Reserve study', 'Latest SIRS and funding schedule', 'Shows whether reserves can pay for repairs'], ['Budget', 'Reserve line items versus the study', 'Underfunding leads to fee rises or assessments'], ['Assessments', 'Approved or proposed special assessments', 'A future cost the buyer may owe']] }
});

// ---------------------------------------------------------------------------------------------
// 7. Warrantable vs non-warrantable condos (regulatory, sourced)
// ---------------------------------------------------------------------------------------------
const warrantableGuide = (): DataGuide => ({
  guide: {
    slug: 'warrantable-vs-non-warrantable-condos', title: 'Warrantable vs non-warrantable condos in Brickell', eyebrow: 'Financing guide',
    description: 'What makes a condo building warrantable for conventional loans, common reasons Brickell buildings are not, and how buyers check before they make an offer.',
    intent: 'financing', budget: 'any', type: 'condo', lead: 'Tell us how you plan to finance the purchase.',
    checks: ['Ask your lender to confirm the building’s eligibility before you make an offer, not after.', 'Request the association’s lender questionnaire answers, insurance certificates and any repair or litigation disclosures.', 'If the building is non-warrantable, compare portfolio or non-QM loan terms, or a cash purchase.'],
    decision: 'A “warrantable” condo is in a building that meets Fannie Mae or Freddie Mac project standards, so it can be financed with a conventional loan. Buildings commonly fall outside the standards because of unfinished critical repairs or inspections, insufficient insurance, pending litigation, high ownership by one entity, a large commercial share or hotel-style rental operations. Non-warrantable buildings can still be financed, usually with larger down payments and higher rates.',
    sourceKeys: ['fannie', 'fannieIneligible', 'cfpb']
  },
  detail: {
    headline: 'Check the building before you check the rate',
    intro: 'In a condo purchase, the lender approves the building as well as the buyer. Fannie Mae’s Selling Guide sets project standards and lists characteristics that make a project ineligible; Freddie Mac’s are similar. Rules change several times a year, so the lender’s current review is what counts.',
    sections: [
      { heading: 'Why buildings become non-warrantable', text: 'Common reasons include critical repairs or failed inspections that are not resolved, master insurance below requirements, litigation involving the association, one entity owning a large share of units, a high share of commercial space, and condo-hotel features such as rental desks or mandatory rental pools. Fannie Mae reports critical repairs and insufficient insurance as frequent reasons.', checks: ['Ask the association for its lender questionnaire.', 'Ask about current litigation and repair projects.', 'Check the master insurance certificate and deductibles.'] },
      { heading: 'Financing a non-warrantable condo', text: 'Portfolio and non-QM lenders lend on some non-warrantable buildings, typically with larger down payments, higher rates or shorter terms. Foreign buyers often use these loans anyway. Compare full Loan Estimates before choosing.', checks: ['Request Loan Estimates from at least two lenders.', 'Ask about down payment, rate, term and prepayment rules.', 'Check whether a cash purchase changes the price you can negotiate.'] },
      { heading: 'Resale and timing', text: 'Eligibility can change after repairs, insurance renewals or a lawsuit settlement, in either direction. A non-warrantable building can narrow your future buyer pool when you sell.', checks: ['Ask when major repairs will finish.', 'Ask whether the building expects to regain eligibility.', 'Factor resale financing into your price.'] }
    ],
    brief: 'Tell us how you plan to finance and which buildings you like; we help you check eligibility early.',
    related: [{ label: 'Brickell condo mortgage requirements', href: '/brickell-condo-mortgage-requirements/' }, { label: 'Cash vs financing a Brickell condo', href: '/cash-vs-financing-brickell-condo/' }, { label: 'Milestone inspections and reserve studies', href: '/condo-milestone-inspections-and-reserve-studies/' }, { label: 'Foreign buyers', href: '/foreign-buyers/' }]
  },
  faqs: [
    { question: 'What does warrantable mean for a condo?', answer: 'The building meets Fannie Mae or Freddie Mac project standards, so a conventional loan can be sold to them. Warrantability is about the building, not the buyer.' },
    { question: 'Can I get a mortgage on a non-warrantable condo?', answer: 'Often yes, through portfolio or non-QM lenders, usually with a larger down payment and a higher rate. Compare Loan Estimates from more than one lender.' },
    { question: 'How do I know if a Brickell building is warrantable?', answer: 'Ask your lender to review the building before you make an offer. The lender uses the association’s questionnaire, insurance documents and its own project review; Fannie Mae’s Condo Project Manager status is one input.' }
  ],
  matrix: { heading: 'Warrantable or not: what to compare', intro: 'Check eligibility before you negotiate.', rows: [['Repairs', 'Critical repairs and inspection status', 'Unresolved items make a project ineligible'], ['Insurance', 'Master policy and deductibles', 'Insufficient coverage is a frequent cause'], ['Ownership', 'Share owned by one entity and commercial share', 'High shares fail project standards'], ['Use', 'Rental desk, hotel services, litigation', 'Condo-hotel features and lawsuits limit loans']] }
});

// ---------------------------------------------------------------------------------------------
// 8. Flood zones by neighbourhood
// ---------------------------------------------------------------------------------------------
function floodGuide(): DataGuide {
  const rows = areaKeys.map(a => ({ a, f: floodPoints(a) })).filter(r => r.f.length)
    .map(r => ({ ...r, sfha: r.f.filter(p => isSfha(p.floodZone)).length, evac: [...new Set(r.f.map(p => p.evacZone ?? 'none'))].sort() }))
    .sort((x, y) => Number(isBrickellArea(y.a)) - Number(isBrickellArea(x.a)) || areaLabel(x.a).localeCompare(areaLabel(y.a)));
  const total = rows.reduce((n, r) => n + r.f.length, 0), sfha = rows.reduce((n, r) => n + r.sfha, 0);
  const br = rows.filter(r => isBrickellArea(r.a)), brN = br.reduce((n, r) => n + r.f.length, 0), brS = br.reduce((n, r) => n + r.sfha, 0);
  const allHigh = rows.filter(r => r.sfha === r.f.length).map(r => short(r.a)), noneHigh = rows.filter(r => r.sfha === 0).map(r => short(r.a));
  const slug = 'miami-flood-zones-by-neighbourhood';
  return {
    guide: {
      slug, title: 'Miami flood zones by neighbourhood: what buyers check', eyebrow: 'Flood guide',
      description: `FEMA flood zones and hurricane evacuation zones at ${total} public reference points in ${rows.length} Miami areas, and what to check for each home.`,
      intent: 'flood', budget: 'any', type: 'condo', lead: 'Tell us which areas you are comparing.',
      checks: ['Look up the exact address on the FEMA Flood Map Service Center; zones change block by block.', 'Ask for the building’s elevation certificate and the master flood insurance policy.', 'Confirm the hurricane evacuation zone for the address with Miami-Dade County.'],
      decision: `${sfha} of ${total} public reference points sit in a FEMA Special Flood Hazard Area (zones starting with A or V), including ${brS} of ${brN} in Brickell. ${allHigh.length ? `Every point in ${list(allHigh)} is in one` : ''}${allHigh.length && noneHigh.length ? '; ' : ''}${noneHigh.length ? `none in ${list(noneHigh)} is` : ''}. Zones describe the public points, not specific buildings.`,
      sourceKeys: ['flood', 'countyFlood']
    },
    findings: {
      heading: 'Flood and evacuation zones at reference points', intro: 'Each area’s public reference points (parks, plazas and stations) looked up on the county-published FEMA flood zone and hurricane evacuation zone layers.',
      columns: ['Area', 'Points in a high-risk zone', 'FEMA zones at the points', 'Evacuation zones'],
      rows: rows.map(r => [areaLabel(r.a), `${r.sfha} of ${r.f.length}`, [...new Set(r.f.map(zoneLabel))].join(', '), r.evac.join(', ')]),
      caption: `Miami-Dade County Open Data: FEMA Flood Zone and Hurricane Evacuation Zone layers, looked up in ${dataDate(floodAsOf())}. Reference points are public places, not homes; evacuation zone “none” means the point is outside the county’s zones.`
    },
    detail: {
      headline: 'Check the zone, the elevation and the policy',
      intro: 'Flood risk in Miami varies street by street. FEMA flood zones decide whether lenders require flood insurance; elevation decides how much it costs; and the hurricane evacuation zone tells you when you may need to leave in a storm. This guide shows the zones at public places in each area as a starting point.',
      sections: [
        { heading: 'Reading FEMA zones', text: 'Zones starting with A or V are Special Flood Hazard Areas with a 1% annual chance of flooding; V zones also face wave action. Federally backed mortgages on homes in these zones require flood insurance. Zone X is lower risk, but floods still happen there.', checks: ['Look up the address on the FEMA map.', 'Ask for the elevation certificate.', 'Get a flood insurance quote before you make an offer.'] },
        { heading: 'Condo flood insurance', text: 'In a condo, the association’s master policy covers the building, and an HO-6 policy covers your unit’s interior. Check the master policy’s flood coverage and deductible, because owners can be assessed for the gap after a storm.', checks: ['Read the master policy declarations.', 'Ask about deductibles and past claims.', 'Check whether your lender needs separate flood coverage.'] },
        { heading: 'Storms and evacuation', text: 'Miami-Dade assigns hurricane evacuation zones A to E; zone A is evacuated first. A high floor reduces flood damage to your unit but not to the building’s garage, lobby or electrical rooms.', checks: ['Confirm the evacuation zone for the address.', 'Ask where the building’s electrical equipment sits.', 'Ask how the garage was protected in past storms.'] }
      ],
      brief: 'Tell us the areas you are comparing; we match profiles and help you request flood documents early.',
      related: [{ label: 'Condo insurance in Brickell', href: '/condo-insurance/' }, { label: 'Waterfront living in Miami', href: '/waterfront-living-in-miami/' }, { label: 'Brickell vs Edgewater', href: '/brickell-vs-edgewater/' }, { label: 'Milestone inspections and reserve studies', href: '/condo-milestone-inspections-and-reserve-studies/' }]
    },
    faqs: [
      { question: 'Is Brickell in a flood zone?', answer: `Parts of it. ${brS} of ${brN} public reference points in Brickell sit in a FEMA Special Flood Hazard Area; the rest are in zone X. Check the exact address, because zones change block by block.` },
      { question: 'Do I need flood insurance for a Miami condo?', answer: 'If the building is in a zone starting with A or V and you use a federally backed mortgage, the lender requires flood insurance. The association’s master policy covers the building; ask whether your unit needs its own coverage.' },
      { question: 'What is the difference between a flood zone and an evacuation zone?', answer: 'A FEMA flood zone describes flood risk for insurance; a hurricane evacuation zone (A to E in Miami-Dade) tells residents when to leave before a storm, based on surge risk.' }
    ],
    matrix: { heading: 'Flood risk: what to compare', intro: 'Ask the same flood questions about every home.', rows: [['FEMA zone', 'Zone for the exact address', 'Decides whether flood insurance is required'], ['Elevation', 'Elevation certificate', 'Drives insurance cost'], ['Master policy', 'Flood coverage and deductible', 'Owners may be assessed after a storm'], ['Evacuation', 'Evacuation zone and building plan', 'Decides when you must leave']] }
  };
}

// ---------------------------------------------------------------------------------------------
// 9. Living near a marina
// ---------------------------------------------------------------------------------------------
function marinaGuide(): DataGuide {
  const rows = areaKeys.map(a => ({ a, m: nearest(a, 'waterfront', 'marina'), n: countWithin(a, 'drive10', 'waterfront', 'marina'), ramp: nearest(a, 'waterfront', 'boat-ramp'), xs: profilesIn(a).filter(x => x.water === 'bay' || x.water === 'waterway' || x.water === 'river') }))
    .sort((x, y) => (x.m.walk ?? 999) - (y.m.walk ?? 999) || (x.m.drive ?? 999) - (y.m.drive ?? 999));
  const walk15 = rows.filter(r => r.m.walk != null && r.m.walk <= 15);
  const br = rows.filter(r => isBrickellArea(r.a));
  const slug = 'living-near-a-marina-in-miami';
  return {
    guide: {
      slug, title: 'Living near a marina in Miami: access by area', eyebrow: 'Boating guide',
      description: 'Routed walk and drive times to the nearest marina and boat or kayak launch from each Miami area, with waterfront profiles, for buyers who keep a boat.',
      intent: 'waterfront', budget: 'any', type: 'waterfront condo', lead: 'Tell us about your boat and how often you use it.',
      checks: ['Ask the marina directly about slip availability, waiting lists and size limits; this guide does not track slips.', 'Check whether a building’s dock is deeded, assigned or leased, and the boat sizes it allows.', 'Check bridge clearances between the marina and open water for your boat.'],
      decision: `${list(walk15.map(r => `${short(r.a)} (${mins(r.m.walk)})`))} are within a 15-minute walk of a marina from a reference point. From Brickell, the nearest marina is a ${mins(Math.min(...br.map(r => r.m.walk ?? 999)))} walk at best.`,
      sourceKeys: ['osm']
    },
    findings: {
      heading: 'Marina access by area', intro: 'Fastest routed time from any of the area’s reference points; marinas and launches come from OpenStreetMap and include private clubs. Waterfront profiles are those on the bay, the river or a canal.',
      columns: ['Area', 'Walk to a marina', 'Drive', 'Marinas within a 10-min drive', 'Boat or kayak launch (drive)', 'Waterfront profiles'],
      rows: rows.map(r => [areaLabel(r.a), mins(r.m.walk), mins(r.m.drive), String(r.n), mins(r.ramp.drive), String(r.xs.length)]),
      caption: travelCaption()
    },
    detail: {
      headline: 'Match the home to the boat',
      intro: 'For boat owners, the right home depends on where the boat lives: a private dock in the building, a slip at a nearby marina, or a trailer and a public launch. This guide shows how close each area is to marinas and launches so you can plan the trip to the water.',
      sections: [
        { heading: 'Walking to the boat', text: `${list(walk15.map(r => short(r.a)))} have a marina within a 15-minute walk of a reference point. Being able to walk to the boat changes how often you use it.`, checks: ['Ask about slip availability and waiting lists.', 'Check the marina’s maximum boat length and draft.', 'Ask about storm plans and haul-out rules.'] },
        { heading: 'Building docks', text: 'Some bayfront and canal buildings have their own docks. Dock rights vary: some are deeded with a unit, some assigned by the association, some leased. Fees, size limits and insurance rules differ.', checks: ['Read the association documents on dock rights.', 'Ask what the dock fee covers.', 'Check seawall condition and the reserve study.'] },
        { heading: 'Launches and open water', text: 'Public boat ramps and kayak launches suit smaller boats and paddlers. Bridges, depth and no-wake zones affect how long it takes to reach open water from each marina.', checks: ['Check bridge clearances on your route.', 'Check parking for trailers at the ramp.', 'Time the run from the marina to open water.'] }
      ],
      brief: 'Tell us about your boat and budget; we match waterfront profiles close to marinas.',
      related: [{ label: 'Waterfront living in Miami', href: '/waterfront-living-in-miami/' }, { label: 'Waterfront condos in Brickell', href: '/waterfront-condos/' }, { label: 'Brickell Key', href: '/brickell-key/' }, { label: 'Miami flood zones by neighbourhood', href: '/miami-flood-zones-by-neighbourhood/' }]
    },
    faqs: [
      { question: 'Which Miami areas are closest to a marina?', answer: `${list(walk15.map(r => `${short(r.a)} (${mins(r.m.walk)})`))} have a marina within a 15-minute routed walk of a public reference point.` },
      { question: 'Does this guide show slip availability?', answer: 'No. It shows routed access only. Ask each marina about slips, waiting lists, size limits and rates.' },
      { question: 'Can I keep a boat at a Brickell condo?', answer: 'Only some buildings have docks, and rights vary. Read the association documents for dock rules and ask whether a dock is deeded, assigned or leased.' }
    ],
    matrix: { heading: 'Boat owners: what to compare', intro: 'Compare homes on where the boat will live.', rows: [['Dock', 'Deeded, assigned or leased dock', 'Rights affect cost and resale'], ['Marina', 'Slip availability and size limits', 'Waiting lists can be long'], ['Route', 'Bridges and no-wake zones to open water', 'Decides time on the water'], ['Storms', 'Haul-out and storm plan', 'Protects the boat and the dock']] }
  };
}

let cache: DataGuide[] | null = null;
export const dataGuides = (): DataGuide[] => cache ??= [commuteGuide(), budgetGuide(), compareGuide(), waterGuide(), schoolGuide(), milestoneGuide(), warrantableGuide(), floodGuide(), marinaGuide()];
export const dataGuideBySlug = (slug: string) => dataGuides().find(d => d.guide.slug === slug);
