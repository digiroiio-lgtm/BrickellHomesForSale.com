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
import { areaZones } from '../area-anchors';
import { areaLifestyle } from '../lifestyle/data';
import { lifestyleThemes } from '../lifestyle/themes';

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

// =============================================================================================
// Third batch (December 2026). Same rules: every number computed from the site's datasets.
// Fisher Island's walking routes cross on the ferry, so it is left out of walk-count tables.
// =============================================================================================
const walkKeys = () => areaKeys.filter(a => a !== 'fisher');
const top = <T,>(xs: T[], n: number) => xs.slice(0, n);
const walkCaption = () => `Counts are places from OpenStreetMap within a routed 10-minute walk of the best-placed public reference point in each area; times are routed on the street network (OSRM). Fisher Island is left out because its walking routes depend on the ferry. Data: ${pAsOf()}.`;

// ---------------------------------------------------------------------------------------------
// 10. Where to live in Miami by lifestyle
// ---------------------------------------------------------------------------------------------
function lifestyleGuide(): DataGuide {
  const scores = areaKeys.map(a => ({ a, themes: areaLifestyle(a)?.themes ?? [] }));
  const byTheme = lifestyleThemes.map(t => {
    const ranked = scores.flatMap(s => { const g = s.themes.find(x => x.theme.id === t.id); return g ? [{ a: s.a, score: g.score, out: g.standsOut }] : []; })
      .sort((x, y) => y.score - x.score);
    return { t, ranked, out: ranked.filter(r => r.out).length };
  }).filter(x => x.ranked.length);
  const best = (id: string) => byTheme.find(x => x.t.id === id)?.ranked ?? [];
  const names = (id: string, n = 3) => list(top(best(id), n).map(r => short(r.a)));
  const slug = 'where-to-live-in-miami-by-lifestyle';
  return {
    guide: {
      slug, title: 'Where to live in Miami by lifestyle: 12 themes compared', eyebrow: 'Lifestyle research',
      description: `Miami neighbourhoods ranked on ${byTheme.length} lifestyle themes, from dining and nightlife to parks and family life, using routed access to everyday places.`,
      intent: 'lifestyle', budget: 'any', type: 'condo', lead: 'Tell us the two or three things you do most days.',
      checks: ['Pick the two or three themes you use every week; ignore the rest.', 'Check the walk from the building you shortlist, not just the area score.', 'Visit at the time of day you would use the area most.'],
      decision: `Scores measure how many everyday places of each kind are within a short routed walk or drive. On that measure ${names('dining-coffee')} lead for dining and coffee, ${names('parks-outdoors')} for parks and outdoors, and ${names('waterfront')} for waterfront life.`,
      sourceKeys: ['osm']
    },
    findings: {
      heading: 'Highest-scoring areas by lifestyle theme', intro: 'Lifestyle access scores (0–100) from the same method on every area page. An area “stands out” when it scores above the median for that theme across all areas.',
      columns: ['Theme', 'Highest scores', 'Areas that stand out'],
      rows: byTheme.map(x => [x.t.label, top(x.ranked, 3).map(r => `${short(r.a)} (${r.score})`).join(', '), String(x.out)]),
      caption: `Scores count places from OpenStreetMap reachable by routed walk or drive from public reference points in each area (OSRM). They measure access, not quality. Data: ${pAsOf()}.`
    },
    detail: {
      headline: 'Choose the area around how you spend your week',
      intro: 'Two buyers with the same budget can want very different neighbourhoods: one wants to walk to dinner, another wants a park and a quiet street. This guide ranks every area we cover on twelve lifestyle themes, each built from routed access to the places that theme depends on.',
      sections: [
        { heading: 'Walkable city life', text: `For dining, coffee and errands on foot, ${names('dining-coffee')} score highest on dining and coffee, and ${names('everyday')} on everyday essentials such as groceries, pharmacies and banks.`, checks: ['Walk the route from the building to the nearest grocery store.', 'Check opening hours of the places you would use daily.', 'Listen for street noise at night.'] },
        { heading: 'Outdoors and active life', text: `${names('parks-outdoors')} score highest on parks and outdoors; ${names('sports-active')} on sports and active life (gyms, studios, pools and courts).`, checks: ['Check the park is open to the public, not a private club.', 'Check shade and lighting on the walking route.', 'Ask about the building’s own gym and pool.'] },
        { heading: 'Culture, nightlife and work', text: `${names('arts-culture')} score highest on arts and culture; ${names('work-business')} on work and business (coworking, banks and hotels for visitors). Nightlife scores only where enough bars and venues are within reach.`, checks: ['Visit on a weekend evening and a weekday morning.', 'Check the walk to your office or coworking space.', 'Ask whether the building has short-term rental restrictions if quiet matters to you.'] }
      ],
      brief: 'Tell us the themes that matter to you; we match profiles in the areas that score highest on them.',
      related: [{ label: 'Living in Brickell without a car', href: `/${CAR_FREE_GUIDE}/` }, { label: 'Miami neighbourhoods for parks and fitness', href: '/miami-neighbourhoods-for-parks-and-fitness/' }, { label: 'Miami neighbourhoods for arts and culture', href: '/miami-neighbourhoods-for-arts-and-culture/' }, { label: 'Where to live if you work in Brickell', href: '/where-to-live-if-you-work-in-brickell/' }]
    },
    faqs: [
      { question: 'What is the best Miami neighbourhood for dining and coffee?', answer: `On routed access to restaurants, cafés and bakeries, ${list(top(best('dining-coffee'), 3).map(r => `${short(r.a)} (${r.score})`))} score highest.` },
      { question: 'What do the lifestyle scores measure?', answer: 'How many places of each kind are within a short routed walk or drive of public reference points in an area, scaled from 0 to 100. They measure access, not quality, and do not rate any business.' },
      { question: 'Which Miami areas are best for parks and outdoor life?', answer: `${list(top(best('parks-outdoors'), 3).map(r => `${short(r.a)} (${r.score})`))} score highest for parks and outdoors.` }
    ],
    matrix: { heading: 'Lifestyle: what to compare', intro: 'Compare areas on the themes you actually use.', rows: [['Daily errands', 'Grocery and pharmacy within a short walk', 'Saves the most time each week'], ['Exercise', 'Park, gym or pool near home', 'Easier to keep a routine'], ['Evenings', 'Dining and culture nearby', 'Decides how often you go out'], ['Quiet', 'Street noise and nightlife', 'Lively areas are louder at night']] }
  };
}

// ---------------------------------------------------------------------------------------------
// 11. Parks and fitness / 12. Arts and culture (walk-count tables)
// ---------------------------------------------------------------------------------------------
function parksFitnessGuide(): DataGuide {
  const rows = walkKeys().map(a => ({ a, parks: countWithin(a, 'walk10', 'parks'), park: nearest(a, 'parks', 'park').walk, fit: countWithin(a, 'walk10', 'fitness'), gym: nearest(a, 'fitness', 'gym').walk, well: countWithin(a, 'walk10', 'wellness') }))
    .sort((x, y) => (y.parks + y.fit) - (x.parks + x.fit) || (x.park ?? 999) - (y.park ?? 999));
  const mostParks = [...rows].sort((x, y) => y.parks - x.parks), mostFit = [...rows].sort((x, y) => y.fit - x.fit);
  const gym5 = rows.filter(r => r.gym != null && r.gym <= 5);
  const slug = 'miami-neighbourhoods-for-parks-and-fitness';
  return {
    guide: {
      slug, title: 'Miami neighbourhoods for parks and fitness, by walk time', eyebrow: 'Lifestyle research',
      description: 'How many parks, gyms, studios and healthy-living places are within a 10-minute walk in each Miami area, from routed walking data.',
      intent: 'lifestyle', budget: 'any', type: 'condo', lead: 'Tell us how you like to exercise.',
      checks: ['Walk from the building to the park or gym you would use most.', 'Check whether the gym is a public membership gym or a private club.', 'Ask what fitness facilities the building itself has.'],
      decision: `${list(top(mostParks, 3).map(r => `${short(r.a)} (${r.parks})`))} have the most parks within a 10-minute walk, and ${list(top(mostFit, 3).map(r => `${short(r.a)} (${r.fit})`))} the most gyms, studios and pools.`,
      sourceKeys: ['osm']
    },
    findings: {
      heading: 'Parks and fitness within a 10-minute walk', intro: 'Most places within a routed 10-minute walk of any one of the area’s reference points, and the fastest walk to the nearest park and gym.',
      columns: ['Area', 'Parks (10-min walk)', 'Nearest park', 'Gyms, studios, pools', 'Nearest gym', 'Healthy-living places'],
      rows: rows.map(r => [areaLabel(r.a), String(r.parks), mins(r.park), String(r.fit), mins(r.gym), String(r.well)]),
      caption: walkCaption()
    },
    detail: {
      headline: 'Exercise is easier when it starts at the door',
      intro: 'A park or gym within a few minutes’ walk makes a routine easier to keep. This guide counts parks, gyms, studios, pools and healthy-living places (organic markets, juice bars, plant-based cafés and recovery spas) within a routed 10-minute walk in each area.',
      sections: [
        { heading: 'Parks and green space', text: `${list(top(mostParks, 3).map(r => short(r.a)))} have the most parks within a 10-minute walk. Counts include small plazas and playgrounds as well as larger parks.`, checks: ['Check the size and shade of the nearest park.', 'Check dog rules if you have a pet.', 'Check lighting for early-morning or evening use.'] },
        { heading: 'Gyms, studios and pools', text: `${gym5.length ? `${list(gym5.map(r => short(r.a)))} have a gym within a 5-minute walk of a reference point.` : 'Few areas have a gym within a 5-minute walk.'} Many towers also have their own gym and pool, which this data does not count.`, checks: ['Ask what the building gym includes and its hours.', 'Compare membership costs with the building’s own facilities.', 'Check classes or courts you would use weekly.'] },
        { heading: 'Healthy-living places', text: `Organic markets, juice bars, plant-based cafés and recovery spas cluster in a few areas; ${list(top([...rows].sort((x, y) => y.well - x.well), 3).map(r => short(r.a)))} have the most within a 10-minute walk.`, checks: ['Check what is open early and late.', 'Walk the route at the time you would go.', 'Compare with what is a short drive away.'] }
      ],
      brief: 'Tell us how you exercise; we match profiles near the parks and gyms you would use.',
      related: [{ label: 'Where to live in Miami by lifestyle', href: '/where-to-live-in-miami-by-lifestyle/' }, { label: 'Living in Brickell without a car', href: `/${CAR_FREE_GUIDE}/` }, { label: 'Waterfront living in Miami', href: '/waterfront-living-in-miami/' }]
    },
    faqs: [
      { question: 'Which Miami neighbourhood has the most parks within walking distance?', answer: `${list(top(mostParks, 3).map(r => `${short(r.a)} (${r.parks})`))} have the most parks within a routed 10-minute walk of a public reference point.` },
      { question: 'Does this include building gyms?', answer: 'No. It counts public places mapped in OpenStreetMap. Many condo towers have their own gym and pool; ask each building what it offers.' },
      { question: 'Why is Fisher Island not in the table?', answer: 'Walking routes from Fisher Island to the mainland depend on the ferry, so a walking count would not be comparable with other areas.' }
    ],
    matrix: { heading: 'Parks and fitness: what to compare', intro: 'Compare homes on the exercise you will actually do.', rows: [['Park', 'Walk to the nearest park', 'Daily walks and outdoor exercise'], ['Gym', 'Building gym versus a nearby gym', 'Affects monthly costs'], ['Pool', 'Building pool and its rules', 'Rules vary between buildings'], ['Route', 'Shade, lighting and crossings', 'Decides whether you will walk']] }
  };
}

function artsGuide(): DataGuide {
  const rows = walkKeys().map(a => ({ a, arts: countWithin(a, 'walk10', 'arts'), gal: countWithin(a, 'walk10', 'arts', 'gallery'), thr: nearest(a, 'arts', 'theatre').walk, cin: nearest(a, 'arts', 'cinema').walk, din: countWithin(a, 'walk10', 'dining') }))
    .sort((x, y) => y.arts - x.arts || y.din - x.din);
  const galleries = rows.filter(r => r.gal > 0).sort((x, y) => y.gal - x.gal);
  const theatre10 = rows.filter(r => r.thr != null && r.thr <= 10);
  const slug = 'miami-neighbourhoods-for-arts-and-culture';
  return {
    guide: {
      slug, title: 'Miami neighbourhoods for arts and culture, by walk time', eyebrow: 'Lifestyle research',
      description: 'Museums, galleries, theatres, cinemas and restaurants within a 10-minute walk in each Miami area, from routed walking data, not opinion.',
      intent: 'lifestyle', budget: 'any', type: 'condo', lead: 'Tell us how you spend your evenings and weekends.',
      checks: ['Walk from the building to the venues you would use most.', 'Visit on a weekend evening to judge crowds and noise.', 'Check parking or rideshare pick-up if you will not walk.'],
      decision: `${list(top(rows, 3).map(r => `${short(r.a)} (${r.arts})`))} have the most museums, galleries, theatres and cinemas within a 10-minute walk.${galleries.length ? ` Galleries cluster in ${list(top(galleries, 3).map(r => short(r.a)))}.` : ''}`,
      sourceKeys: ['osm']
    },
    findings: {
      heading: 'Arts and culture within a 10-minute walk', intro: 'Most places within a routed 10-minute walk of any one of the area’s reference points, and the fastest walk to the nearest theatre and cinema.',
      columns: ['Area', 'Museums, galleries, theatres, cinemas', 'Galleries', 'Nearest theatre', 'Nearest cinema', 'Restaurants and cafés'],
      rows: rows.map(r => [areaLabel(r.a), String(r.arts), String(r.gal), mins(r.thr), mins(r.cin), String(r.din)]),
      caption: walkCaption()
    },
    detail: {
      headline: 'Live close to what you go out for',
      intro: 'If you go to galleries, shows and dinners often, a short walk home matters. This guide counts museums, galleries, theatres, cinemas and restaurants within a routed 10-minute walk in each area.',
      sections: [
        { heading: 'Museums and galleries', text: `${list(top(rows, 3).map(r => short(r.a)))} have the most arts venues within a 10-minute walk.${galleries.length ? ` ${list(top(galleries, 3).map(r => `${short(r.a)} (${r.gal})`))} have the most galleries.` : ''}`, checks: ['Check opening days; many galleries close early in the week.', 'Check event nights that bring crowds.', 'Walk the route after dark.'] },
        { heading: 'Theatres and cinemas', text: theatre10.length ? `${list(theatre10.map(r => `${short(r.a)} (${mins(r.thr)})`))} have a theatre within a 10-minute walk.` : 'Few areas have a theatre within a 10-minute walk.', checks: ['Check the walk or rideshare time to the venues you use.', 'Check parking near the venue if you will drive.', 'Check late-night routes home.'] },
        { heading: 'Dining around culture', text: 'Areas with many venues usually have many restaurants too, which also means more evening activity and noise. Choose a unit away from the busiest street if you want a quiet home near the action.', checks: ['Ask which side of the building is quieter.', 'Check window glazing in older towers.', 'Visit on a Friday or Saturday night.'] }
      ],
      brief: 'Tell us the venues you go to; we match profiles within a short walk.',
      related: [{ label: 'Where to live in Miami by lifestyle', href: '/where-to-live-in-miami-by-lifestyle/' }, { label: 'Brickell vs Miami Beach', href: '/brickell-vs-miami-beach/' }, { label: 'Living in Brickell without a car', href: `/${CAR_FREE_GUIDE}/` }]
    },
    faqs: [
      { question: 'Which Miami neighbourhood is best for arts and culture?', answer: `On routed walking access, ${list(top(rows, 3).map(r => `${short(r.a)} (${r.arts} venues)`))} have the most museums, galleries, theatres and cinemas within a 10-minute walk.` },
      { question: 'Does this rate museums or galleries?', answer: 'No. It counts places mapped in OpenStreetMap within a routed walk. It does not judge quality.' },
      { question: 'Are lively areas noisy?', answer: 'Often, especially on weekend nights. Check the side of the building, the floor and the glazing, and visit at night before you buy.' }
    ],
    matrix: { heading: 'Arts and culture: what to compare', intro: 'Compare homes on the evenings you will actually have.', rows: [['Venues', 'Walk to the places you visit', 'Decides how often you go'], ['Noise', 'Street side and floor', 'Lively areas are louder'], ['Late routes', 'Lighting and rideshare pick-up', 'Getting home safely'], ['Parking', 'Guest parking at the building', 'Matters when you host']] }
  };
}

// ---------------------------------------------------------------------------------------------
// 13. Most affordable near Brickell / 14. Buying a house near Brickell (profiles + drive)
// ---------------------------------------------------------------------------------------------
const NEAR_DRIVE = 15;
function affordableGuide(): DataGuide {
  const rows = areaKeys.map(a => { const xs = profilesIn(a), d = toDest(a, 'financialCore').drive; const lo = [...xs].sort((x, y) => x.priceMin - y.priceMin)[0]; return { a, xs, d, lo, under: xs.filter(x => x.priceMin < 500_000).length }; })
    .filter(r => r.lo && r.d != null && r.d <= NEAR_DRIVE).sort((x, y) => x.lo.priceMin - y.lo.priceMin || (x.d ?? 99) - (y.d ?? 99));
  const lead = top(rows, 4);
  const slug = 'most-affordable-neighbourhoods-near-brickell';
  return {
    guide: {
      slug, title: 'Most Affordable Neighborhoods Near Brickell, Miami', eyebrow: 'Budget research',
      description: [`Within ${NEAR_DRIVE} minutes of Brickell, typical bands start at ${list(lead.slice(0, 3).map(r => `${usdShort(r.lo.priceMin)} in ${short(r.a)}`))}. Layouts and drive times compared.`, `Areas within a ${NEAR_DRIVE}-minute drive of Brickell ranked by their lowest typical price band, with the layout at that price and the drive time.`].find(t => t.length <= 160)!,
      intent: 'budget', budget: 'any', type: 'condo', lead: 'Tell us your budget and how you will get to work.',
      checks: ['Compare the all-in monthly cost, not just the price: fees, taxes and insurance differ by building.', 'Check the drive at rush hour, not only the no-traffic time.', 'Ask for current availability; typical bands are not homes on offer today.'],
      decision: `Within a ${NEAR_DRIVE}-minute drive of Brickell City Centre, the lowest typical bands start in ${list(lead.map(r => `${short(r.a)} (from ${usdShort(r.lo.priceMin)})`))}. Entry bands are usually studios and one-bedroom condos.`,
      sourceKeys: ['osm']
    },
    findings: {
      heading: `Lowest typical price band within ${NEAR_DRIVE} minutes of Brickell`, intro: 'The lowest-priced typical profile in each area, with its layout, the number of profiles starting under $500K, and the drive to Brickell City Centre without traffic.',
      columns: ['Area', 'Lowest band', 'Layout', 'Profiles from under $500K', 'Drive to Brickell City Centre'],
      rows: rows.map(r => [areaLabel(r.a), `${usdShort(r.lo.priceMin)}–${usdShort(r.lo.priceMax)}`, `${r.lo.beds === 0 ? 'Studio' : `${r.lo.beds}-bed`} ${r.lo.type.replace('-', ' ')}`, `${r.under} of ${r.xs.length}`, mins(r.d)]),
      caption: `${profileCaption()} ${travelCaption()}`
    },
    detail: {
      headline: 'Lower entry prices, a short drive from Brickell',
      intro: 'If Brickell itself is above budget, nearby areas can offer a lower entry price with a short commute. This guide lists every area within a short drive of Brickell City Centre by its lowest typical price band.',
      sections: [
        { heading: 'Where entry prices start lowest', text: `${list(lead.map(r => `${short(r.a)} (${usdShort(r.lo.priceMin)}–${usdShort(r.lo.priceMax)})`))} have the lowest typical bands within ${NEAR_DRIVE} minutes.`, checks: ['Check the building’s age and recent assessments.', 'Check financing: some lower-priced buildings are non-warrantable.', 'Compare association fees per square foot.'] },
        { heading: 'What the lower price buys', text: 'Entry bands are usually studios or one-bedroom condos, often in older buildings. Older towers can mean higher fees, milestone repairs or special assessments that offset a lower price.', checks: ['Ask for the milestone inspection and reserve study.', 'Ask about approved or proposed assessments.', 'Check the insurance cost for the unit.'] },
        { heading: 'The commute trade-off', text: 'Drive times here assume no traffic. Bridges and the Brickell grid slow down at rush hour; areas on Metrorail or the Metromover can be quicker at peak times without a car.', checks: ['Drive the route at rush hour.', 'Check parking cost at your office.', 'Check the walk to the nearest rail station.'] }
      ],
      brief: 'Tell us your budget and commute; we match the lowest-cost profiles that still fit your day.',
      related: [{ label: 'What can you buy in Brickell by budget', href: '/what-can-you-buy-in-brickell-by-budget/' }, { label: 'Where to live if you work in Brickell', href: '/where-to-live-if-you-work-in-brickell/' }, { label: 'Warrantable vs non-warrantable condos', href: '/warrantable-vs-non-warrantable-condos/' }, { label: 'Condo milestone inspections and reserve studies', href: '/condo-milestone-inspections-and-reserve-studies/' }]
    },
    faqs: [
      { question: 'What is the cheapest area near Brickell?', answer: `By lowest typical price band within a ${NEAR_DRIVE}-minute drive of Brickell City Centre: ${list(lead.map(r => `${short(r.a)} (from ${usdShort(r.lo.priceMin)})`))}.` },
      { question: 'Are these homes for sale now?', answer: 'No. They are typical profiles banded from the public market at the snapshot date, not listings. Ask us for current availability.' },
      { question: 'Is a cheaper building always cheaper to own?', answer: 'No. Older buildings can carry higher association fees, insurance and special assessments. Compare the all-in monthly cost.' }
    ],
    matrix: { heading: 'Affordable areas: what to compare', intro: 'Compare all-in costs and the commute, not just the price.', rows: [['Price', 'Entry band and layout', 'Sets the down payment'], ['Fees', 'Association fee per square foot', 'Often higher in older towers'], ['Building', 'Inspections, reserves, assessments', 'Hidden future costs'], ['Commute', 'Rush-hour drive or rail', 'Time cost every day']] }
  };
}

function houseGuide(): DataGuide {
  const rows = areaKeys.map(a => ({ a, xs: profilesIn(a).filter(x => x.type === 'single-family'), d: toDest(a, 'financialCore').drive }))
    .filter(r => r.xs.length).sort((x, y) => (x.d ?? 99) - (y.d ?? 99));
  const near = rows.filter(r => r.d != null && r.d <= NEAR_DRIVE);
  const all = rows.flatMap(r => r.xs);
  const slug = 'buying-a-house-near-brickell';
  return {
    guide: {
      slug, title: 'Buying a house near Brickell: areas, prices and drive', eyebrow: 'Single-family homes',
      description: 'Where to find single-family houses near Brickell: typical price bands, bedrooms and interior sizes by area, with the drive to Brickell City Centre.',
      intent: 'house', budget: 'any', type: 'single-family home', lead: 'Tell us the size of house and the commute you want.',
      checks: ['Get a wind-mitigation and four-point inspection; they drive insurance cost.', 'Check the flood zone and elevation certificate for the lot.', 'Check the roof age and permits with the building department.'],
      decision: `Brickell is mostly condominium towers; typical house profiles within a ${NEAR_DRIVE}-minute drive of Brickell City Centre are in ${list(near.map(r => `${short(r.a)} (${mins(r.d)} drive)`))}. Across ${rows.length} areas, typical house bands span ${bandText(all)}.`,
      sourceKeys: ['osm', 'countyFlood']
    },
    findings: {
      heading: 'Typical single-family profiles by area', intro: 'Single-family profiles in each area, their price span, layouts and interior sizes, sorted by the drive to Brickell City Centre without traffic.',
      columns: ['Area', 'Drive to Brickell City Centre', 'Profiles', 'Price span', 'Bedrooms', 'Interior'],
      rows: rows.map(r => [areaLabel(r.a), mins(r.d), String(r.xs.length), bandText(r.xs), beds(r.xs), sqft(r.xs)]),
      caption: `${profileCaption()} ${travelCaption()}`
    },
    detail: {
      headline: 'A house and a yard, close to the towers',
      intro: 'Brickell is almost entirely condominiums. Buyers who want a house, a yard and no association building usually look at the neighbourhoods around it. This guide shows where typical house profiles sit and how far each area is by car.',
      sections: [
        { heading: 'Closest to Brickell', text: `${list(near.map(r => `${short(r.a)} (${bandText(r.xs)})`))} are within a ${NEAR_DRIVE}-minute drive of Brickell City Centre without traffic.`, checks: ['Drive the route at rush hour.', 'Check street parking and guest parking rules.', 'Check the homeowners’ association, if any, and its rules.'] },
        { heading: 'Costs that differ from a condo', text: 'A house has no condo association fee, but the owner pays the roof, the exterior, the yard, the pool and the full insurance policy, including windstorm cover. Flood insurance is often required by lenders in high-risk zones.', checks: ['Get insurance quotes before you make an offer.', 'Budget for roof and exterior upkeep.', 'Check whether the house has impact windows and shutters.'] },
        { heading: 'Lot and flood checks', text: 'Elevation and drainage vary from street to street. Ask for the elevation certificate and check the FEMA flood zone for the exact lot; see the flood zone guide for each area’s reference points.', checks: ['Request the elevation certificate.', 'Ask the seller about past flooding and claims.', 'Check permits for additions and pools.'] }
      ],
      brief: 'Tell us the size of house and commute you want; we match house profiles that fit.',
      related: [{ label: 'Miami flood zones by neighbourhood', href: '/miami-flood-zones-by-neighbourhood/' }, { label: 'Coral Gables vs Coconut Grove', href: '/coral-gables-vs-coconut-grove/' }, { label: 'Most affordable neighbourhoods near Brickell', href: '/most-affordable-neighbourhoods-near-brickell/' }, { label: 'Where to live if you work in Brickell', href: '/where-to-live-if-you-work-in-brickell/' }]
    },
    faqs: [
      { question: 'Are there houses in Brickell?', answer: `A few, mainly in ${list(near.filter(r => isBrickellArea(r.a)).map(r => short(r.a)))}; most of Brickell is condominium towers. Other nearby house profiles are in ${list(near.filter(r => !isBrickellArea(r.a)).map(r => short(r.a)))}.` },
      { question: 'How much does a house near Brickell cost?', answer: `Typical single-family bands within a ${NEAR_DRIVE}-minute drive span ${bandText(near.flatMap(r => r.xs))}. These are typical profiles, not listings.` },
      { question: 'What inspections should I get for a Miami house?', answer: 'A general inspection, a four-point inspection and a wind-mitigation inspection, plus a roof inspection and a check of permits. Insurers often ask for the four-point and wind-mitigation reports.' }
    ],
    matrix: { heading: 'Houses: what to compare', intro: 'Compare houses on the costs a condo association would otherwise carry.', rows: [['Insurance', 'Windstorm and flood quotes', 'Often the largest running cost'], ['Roof', 'Age and permits', 'Affects insurance and repairs'], ['Lot', 'Elevation and drainage', 'Flood risk varies by street'], ['Commute', 'Rush-hour drive to work', 'Time cost every day']] }
  };
}

// ---------------------------------------------------------------------------------------------
// 15. Living near Miami International Airport
// ---------------------------------------------------------------------------------------------
function airportGuide(): DataGuide {
  const rows = areaKeys.map(a => ({ a, mia: toDest(a, 'mia').drive, fll: toDest(a, 'fll').drive, core: toDest(a, 'financialCore').drive }))
    .sort((x, y) => (x.mia ?? 999) - (y.mia ?? 999));
  const q = top(rows, 5), fllFirst = rows.filter(r => r.fll != null && r.mia != null && r.fll < r.mia).sort((x, y) => (x.fll ?? 99) - (y.fll ?? 99));
  const both = rows.filter(r => r.mia != null && r.mia <= 15 && r.core != null && r.core <= 15);
  const slug = 'living-near-miami-international-airport';
  return {
    guide: {
      slug, title: 'Living near Miami International Airport: drive times', eyebrow: 'Access research',
      description: 'Drive times from every Miami area to Miami International (MIA) and Fort Lauderdale (FLL) airports and to Brickell, routed on the street network.',
      intent: 'travel', budget: 'any', type: 'condo', lead: 'Tell us how often you fly and from which airport.',
      checks: ['Drive the route at the times you usually fly.', 'Check flight paths and aircraft noise over the building.', 'Compare rideshare and parking costs at each airport.'],
      decision: `${list(q.map(r => `${short(r.a)} (${mins(r.mia)})`))} are the shortest drives to MIA without traffic. ${fllFirst.length ? `From ${list(fllFirst.map(r => short(r.a)))}, Fort Lauderdale’s airport is the closer one.` : ''}`.trim(),
      sourceKeys: ['osm']
    },
    findings: {
      heading: 'Drive times to the airports and Brickell', intro: 'Fastest routed drive from any of the area’s reference points, without traffic, sorted by the drive to MIA.',
      columns: ['Area', 'Drive to MIA', 'Drive to FLL', 'Drive to Brickell City Centre'],
      rows: rows.map(r => [areaLabel(r.a), mins(r.mia), mins(r.fll), mins(r.core)]),
      caption: travelCaption()
    },
    detail: {
      headline: 'For frequent flyers, the airport run is part of the commute',
      intro: 'If you fly every week, the drive to the airport matters as much as the drive to the office. This guide routes every area we cover to Miami International (MIA) and Fort Lauderdale-Hollywood International (FLL).',
      sections: [
        { heading: 'Closest to MIA', text: `${list(q.map(r => `${short(r.a)} (${mins(r.mia)})`))} have the shortest no-traffic drives to MIA.${both.length ? ` ${list(both.map(r => short(r.a)))} are within 15 minutes of both MIA and Brickell City Centre.` : ''}`, checks: ['Drive to the terminal at your usual flight times.', 'Check the route’s highway access and tolls.', 'Compare rideshare costs.'] },
        { heading: 'When Fort Lauderdale is closer', text: fllFirst.length ? `From ${list(fllFirst.map(r => `${short(r.a)} (${mins(r.fll)} to FLL)`))}, FLL is a shorter drive than MIA. Compare the airlines and routes you fly from each.` : 'From every area we cover, MIA is closer than FLL.', checks: ['Check which airport serves your usual routes.', 'Compare parking and rideshare costs.', 'Check I-95 traffic at your travel times.'] },
        { heading: 'Aircraft noise', text: 'Being close to an airport can also mean being under a flight path. Noise depends on runway use and wind, not only distance. This guide does not measure noise.', checks: ['Visit the home at different times of day.', 'Ask the airport about flight paths over the address.', 'Check window glazing and insulation.'] }
      ],
      brief: 'Tell us how often you fly; we match profiles with a short airport run.',
      related: [{ label: 'Where to live if you work in Brickell', href: '/where-to-live-if-you-work-in-brickell/' }, { label: 'Second homes in Brickell', href: '/second-home-brickell/' }, { label: 'Buying a Miami condo remotely', href: '/buying-a-miami-condo-remotely/' }]
    },
    faqs: [
      { question: 'Which Miami neighbourhood is closest to the airport?', answer: `${list(q.slice(0, 3).map(r => `${short(r.a)} (${mins(r.mia)})`))} have the shortest routed drives to Miami International without traffic.` },
      { question: 'How long is the drive from Brickell to MIA?', answer: `About ${mins(Math.min(...brickellKeys.map(a => toDest(a, 'mia').drive ?? 999)))} without traffic from the closest Brickell reference point. Allow much longer at rush hour.` },
      { question: 'Does this guide measure aircraft noise?', answer: 'No. Check flight paths with the airport and visit the home at different times of day.' }
    ],
    matrix: { heading: 'Airport access: what to compare', intro: 'Compare homes on the trips you make most.', rows: [['Airport', 'MIA or FLL for your routes', 'Decides which drive matters'], ['Drive', 'Peak-time drive to the terminal', 'No-traffic times are a floor'], ['Noise', 'Flight paths over the building', 'Varies with runway and wind'], ['Parking', 'Airport parking or rideshare cost', 'Adds up for frequent flyers']] }
  };
}

// ---------------------------------------------------------------------------------------------
// 16. Brickell vs Miami Beach / 17. Coral Gables vs Coconut Grove (shared comparison)
// ---------------------------------------------------------------------------------------------
function compareAreas(A: AreaKey[], B: AreaKey[]) {
  const best = (f: (a: AreaKey) => number | null, keys: AreaKey[]) => { const v = keys.map(f).filter((x): x is number => x != null); return v.length ? Math.min(...v) : null; };
  const most = (f: (a: AreaKey) => number, keys: AreaKey[]) => Math.max(...keys.map(f));
  const zones = (keys: AreaKey[]) => { const f = keys.flatMap(floodPoints); return { sfha: f.filter(p => isSfha(p.floodZone)).length, n: f.length, evac: [...new Set(f.map(p => p.evacZone).filter(Boolean))].sort().join(', ') || 'none' }; };
  const two = (xs: MarketExample[]) => { const t = xs.filter(x => x.beds === 2); return t.length ? `${bandText(t)} (${t.length})` : 'none'; };
  const sf = (xs: MarketExample[]) => { const t = xs.filter(x => x.type === 'single-family'); return t.length ? `${bandText(t)} (${t.length})` : 'none'; };
  const pA = A.flatMap(profilesIn), pB = B.flatMap(profilesIn), zA = zones(A), zB = zones(B);
  const cnt = (cat: string) => [String(most(a => countWithin(a, 'walk10', cat), A)), String(most(a => countWithin(a, 'walk10', cat), B))];
  const drv = (dest: string) => [mins(best(a => toDest(a, dest).drive, A)), mins(best(a => toDest(a, dest).drive, B))];
  const rows: string[][] = [
    ['Public reference points', String(A.reduce((n, a) => n + pointsOf(a).length, 0)), String(B.reduce((n, a) => n + pointsOf(a).length, 0))],
    ['Drive to Brickell City Centre (no traffic)', ...drv('financialCore')],
    ['Drive to Miami International (no traffic)', ...drv('mia')],
    ['Grocery stores within a 10-minute walk', ...cnt('groceries')],
    ['Restaurants and cafés within a 10-minute walk', ...cnt('dining')],
    ['Parks within a 10-minute walk', ...cnt('parks')],
    ['Gyms, studios and pools within a 10-minute walk', ...cnt('fitness')],
    ['Museums, galleries, theatres within a 10-minute walk', ...cnt('arts')],
    ['Walk to nearest marina', mins(best(a => nearest(a, 'waterfront', 'marina').walk, A)), mins(best(a => nearest(a, 'waterfront', 'marina').walk, B))],
    ['Reference points in a FEMA high-risk flood zone', `${zA.sfha} of ${zA.n}`, `${zB.sfha} of ${zB.n}`],
    ['Hurricane evacuation zones at those points', zA.evac, zB.evac],
    ['Typical profiles and price span', `${pA.length}, ${bandText(pA)}`, `${pB.length}, ${bandText(pB)}`],
    ['2-bedroom profiles', two(pA), two(pB)],
    ['Single-family profiles', sf(pA), sf(pB)]
  ];
  return { rows, pA, pB, zA, zB, core: drv('financialCore'), din: cnt('dining'), parks: cnt('parks') };
}

function brickellBeachGuide(): DataGuide {
  const MB: AreaKey[] = ['beach', 'sobe'];
  const c = compareAreas(brickellKeys, MB);
  const slug = 'brickell-vs-miami-beach';
  return {
    guide: {
      slug, title: 'Brickell vs Miami Beach: access, flood and price', eyebrow: 'Neighbourhood comparison',
      description: 'Brickell and Miami Beach compared on drive times, walkable dining and parks, flood zones and typical prices, from the same public data for both.',
      intent: 'compare-areas', budget: 'any', type: 'condo', lead: 'Tell us whether work or the beach matters more day to day.',
      checks: ['Drive the causeway at rush hour if you will commute to Brickell.', 'Check the FEMA flood zone and elevation certificate for each building.', 'Check short-term rental rules; Miami Beach restricts them in many zones.'],
      decision: `Miami Beach (including South Beach) is ${c.core[1]} by car from Brickell City Centre without traffic. Up to ${c.din[0]} restaurants and cafés are within a 10-minute walk in Brickell and ${c.din[1]} in Miami Beach. Typical prices span ${bandText(c.pA)} in Brickell and ${bandText(c.pB)} in Miami Beach.`,
      sourceKeys: ['osm', 'countyFlood']
    },
    findings: { heading: 'Brickell and Miami Beach side by side', intro: 'Best value across each side’s public reference points: the most places within a 10-minute walk and the fastest routed times. Miami Beach includes South Beach.', columns: ['Measure', 'Brickell', 'Miami Beach'], rows: c.rows, caption: `${travelCaption()} Flood and evacuation zones: Miami-Dade County layers (${dataDate(floodAsOf())}). ${profileCaption()}` },
    detail: {
      headline: 'Work on the mainland or live by the ocean',
      intro: 'Brickell is the financial district on the mainland; Miami Beach is a barrier island across Biscayne Bay. Both are walkable and dense. The trade-off is usually the commute and the setting.',
      sections: [
        { heading: 'Commute and access', text: `From Miami Beach, Brickell City Centre is ${c.core[1]} by car without traffic over the causeways, which slow down at peak times. Brickell has Metrorail and Metromover; Miami Beach relies on buses, trolleys and cars.`, checks: ['Drive the causeway at your commute time.', 'Check parking at your office.', 'Check bus or trolley routes near the building.'] },
        { heading: 'Daily life', text: `Both sides are dense: up to ${c.din[0]} restaurants and cafés within a 10-minute walk in Brickell and ${c.din[1]} in Miami Beach, and up to ${c.parks[0]} versus ${c.parks[1]} parks.`, checks: ['Walk from the building to groceries.', 'Visit on a weekend night for noise.', 'Check event and tourist seasons.'] },
        { heading: 'Flood and buildings', text: `${c.zA.sfha} of ${c.zA.n} Brickell reference points and ${c.zB.sfha} of ${c.zB.n} Miami Beach points are in a FEMA high-risk flood zone. Elevation, garage flood barriers and the building’s storm plan matter on both sides.`, checks: ['Request the elevation certificate.', 'Ask about flood barriers and garage flooding.', 'Read the milestone inspection and reserve study.'] }
      ],
      brief: 'Tell us how you split your week between work and the beach; we match profiles on the side that fits.',
      related: [{ label: 'Brickell vs Edgewater', href: '/brickell-vs-edgewater/' }, { label: 'Miami flood zones by neighbourhood', href: '/miami-flood-zones-by-neighbourhood/' }, { label: 'Brickell condo rental restrictions', href: '/brickell-condo-rental-restrictions/' }, { label: 'Waterfront living in Miami', href: '/waterfront-living-in-miami/' }]
    },
    faqs: [
      { question: 'How far is Miami Beach from Brickell?', answer: `About ${c.core[1]} by car from Brickell City Centre without traffic, from the closest Miami Beach reference point. Causeway traffic can add a lot at peak times.` },
      { question: 'Is Brickell or Miami Beach more expensive?', answer: `Typical profiles span ${bandText(c.pA)} in Brickell and ${bandText(c.pB)} in Miami Beach. Compare the same layout and the all-in monthly cost.` },
      { question: 'Which has more flood risk?', answer: `${c.zA.sfha} of ${c.zA.n} Brickell reference points and ${c.zB.sfha} of ${c.zB.n} Miami Beach points are in a FEMA high-risk zone. Check the exact building’s zone and elevation certificate.` }
    ],
    matrix: { heading: 'Brickell vs Miami Beach: what to compare', intro: 'Compare the same layout on both sides.', rows: [['Commute', 'Causeway drive versus rail', 'Peak traffic changes the picture'], ['Rentals', 'Short-term rental rules', 'Miami Beach restricts many zones'], ['Flood', 'Zone, elevation, garage barriers', 'Affects insurance and access'], ['Setting', 'Bay and city versus ocean', 'Decides daily life']] }
  };
}

// Straight-line distance between the closest public reference points of two areas (never a drive time).
function nearestPair(a: AreaKey, b: AreaKey) {
  const rad = (d: number) => d * Math.PI / 180;
  const miles = (p: { lat: number; lon: number }, q: { lat: number; lon: number }) => {
    const h = Math.sin(rad(q.lat - p.lat) / 2) ** 2 + Math.cos(rad(p.lat)) * Math.cos(rad(q.lat)) * Math.sin(rad(q.lon - p.lon) / 2) ** 2;
    return 3958.8 * 2 * Math.asin(Math.sqrt(h));
  };
  return areaZones[a].flatMap(p => areaZones[b].map(q => ({ p, q, mi: miles(p, q) }))).sort((x, y) => x.mi - y.mi)[0];
}

function gablesGroveGuide(): DataGuide {
  const c = compareAreas(['gables'], ['grove']);
  const gap = nearestPair('gables', 'grove');
  const slug = 'coral-gables-vs-coconut-grove';
  return {
    guide: {
      slug, title: 'Coral Gables vs Coconut Grove: access, flood and price', eyebrow: 'Neighbourhood comparison',
      description: 'Coral Gables and Coconut Grove compared on drive times, walkable places, flood zones and typical condo and house prices, from the same public data.',
      intent: 'compare-areas', budget: 'any', type: 'single-family home', lead: 'Tell us whether you want a house or a condo, and where you work.',
      checks: ['Compare the commute to Brickell at rush hour from each.', 'Check the FEMA flood zone and elevation for the exact lot.', 'Check city rules: Coral Gables has strict design and renovation reviews.'],
      decision: `Coral Gables is ${c.core[0]} and Coconut Grove ${c.core[1]} by car from Brickell City Centre without traffic. Typical prices span ${bandText(c.pA)} in Coral Gables and ${bandText(c.pB)} in Coconut Grove.`,
      sourceKeys: ['osm', 'countyFlood']
    },
    findings: { heading: 'Coral Gables and Coconut Grove side by side', intro: 'Best value across each area’s public reference points: the most places within a 10-minute walk and the fastest routed times.', columns: ['Measure', 'Coral Gables', 'Coconut Grove'], rows: c.rows, caption: `${travelCaption()} Flood and evacuation zones: Miami-Dade County layers (${dataDate(floodAsOf())}). ${profileCaption()}` },
    detail: {
      headline: 'Two leafy neighbourhoods, two different feels',
      intro: 'Coral Gables is a planned city with its own government and design rules. Coconut Grove is a bayfront neighbourhood of the City of Miami. Both offer houses and condos a short drive from Brickell.',
      sections: [
        { heading: 'Commute and access', text: `Coral Gables is ${c.core[0]} and Coconut Grove ${c.core[1]} from Brickell City Centre by car without traffic. Both have Metrorail stations along US-1.`, checks: ['Drive to work at rush hour.', 'Check the walk to the nearest Metrorail station.', 'Check parking at your office.'] },
        { heading: 'Daily life', text: `Up to ${c.din[0]} restaurants and cafés are within a 10-minute walk in Coral Gables and ${c.din[1]} in Coconut Grove; up to ${c.parks[0]} versus ${c.parks[1]} parks.`, checks: ['Walk from the home to groceries.', 'Check school options you are considering.', 'Visit on weekends and weekday evenings.'] },
        { heading: 'Houses, rules and flood', text: `${c.zA.sfha} of ${c.zA.n} Coral Gables reference points and ${c.zB.sfha} of ${c.zB.n} Coconut Grove points are in a FEMA high-risk flood zone. Coral Gables reviews exterior changes, colours and renovations; check the rules before you plan work.`, checks: ['Check renovation permits and design review rules.', 'Request the elevation certificate.', 'Check tree and landscape rules for the lot.'] }
      ],
      brief: 'Tell us whether you want a house or a condo; we match profiles in the area that fits.',
      related: [{ label: 'Buying a house near Brickell', href: '/buying-a-house-near-brickell/' }, { label: 'Schools near Brickell', href: '/schools-near-brickell/' }, { label: 'Miami flood zones by neighbourhood', href: '/miami-flood-zones-by-neighbourhood/' }, { label: 'Property taxes', href: '/property-taxes/' }]
    },
    faqs: [
      { question: 'Is Coral Gables or Coconut Grove closer to Brickell?', answer: `By car without traffic, Coral Gables is ${c.core[0]} and Coconut Grove ${c.core[1]} from Brickell City Centre, measured from the closest reference point in each.` },
      { question: 'Which is more expensive?', answer: `Typical profiles span ${bandText(c.pA)} in Coral Gables and ${bandText(c.pB)} in Coconut Grove. Compare the same home type and size.` },
      { question: 'Which has more flood risk?', answer: `${c.zA.sfha} of ${c.zA.n} Coral Gables reference points and ${c.zB.sfha} of ${c.zB.n} Coconut Grove points are in a FEMA high-risk zone. Check the exact lot’s zone and elevation.` },
      { question: 'How far is Coconut Grove from Coral Gables?', answer: `They are neighbours: in a straight line, ${gap.p.name} in Coral Gables and ${gap.q.name} in Coconut Grove are about ${gap.mi.toFixed(1)} miles apart. The drive is longer than the straight line and depends on the route and traffic.` }
    ],
    matrix: { heading: 'Coral Gables vs Coconut Grove: what to compare', intro: 'Compare the same home type in both.', rows: [['Rules', 'City design and renovation reviews', 'Affects what you can change'], ['Flood', 'Lot elevation and zone', 'Bayfront streets sit lower'], ['Commute', 'US-1 and Metrorail', 'Peak traffic on US-1'], ['Home type', 'House versus condo supply', 'Shapes the shortlist']] }
  };
}

// ---------------------------------------------------------------------------------------------
// 18. Buying a Miami condo remotely (process, sourced)
// ---------------------------------------------------------------------------------------------
const remoteGuide = (): DataGuide => ({
  guide: {
    slug: 'buying-a-miami-condo-remotely', title: 'Buying a Miami condo remotely: notary, POA and wires', eyebrow: 'Transaction guide',
    description: 'How out-of-town buyers buy a Miami condo without flying in: video tours, inspections, remote online notarization, power of attorney and wire-fraud checks.',
    intent: 'remote', budget: 'any', type: 'condo', lead: 'Tell us where you live and how you plan to close.',
    checks: ['Confirm early that your lender and title company accept remote online notarization.', 'If you use a power of attorney, have the title company approve its wording before you sign.', 'Confirm wiring instructions by phone, using a number you verified yourself, before sending money.'],
    decision: 'Florida law allows remote online notarization by registered online notaries, so many buyers close without travelling. Where a power of attorney is used instead, Florida requires it to be signed before two witnesses and a notary. The largest avoidable risk is wire fraud: never act on emailed wiring instructions alone.',
    sourceKeys: ['fl117', 'fl709', 'ic3', 'cfpb']
  },
  detail: {
    headline: 'You can buy without flying in, if every step is checked',
    intro: 'Many Miami condos are bought by people living elsewhere. Every step can be done remotely: viewing, inspection, association approval, financing and closing. Each one needs a check that a buyer on site would make in person.',
    sections: [
      { heading: 'Viewing and inspection', text: 'Ask for a live video tour, not a recorded one, so you can direct the camera: views, noise, corridors, the garage and the amenities. Hire your own licensed inspector and ask for photos and a video walk-through of the report.', checks: ['Ask to see the view and listen at the window during the tour.', 'Hire your own inspector, not one chosen by the seller.', 'Ask the inspector to check windows, the AC and signs of water.'] },
      { heading: 'Signing remotely', text: 'Florida Statutes chapter 117 allows remote online notarization by registered Florida online notaries over audio-video, and documents notarized this way can be recorded. Lenders and title companies set their own rules, so confirm early. A power of attorney is the alternative: under chapter 709 it must be signed by the buyer, two witnesses and a notary, and title companies often want to approve its wording.', checks: ['Ask the title company how they handle remote closings.', 'Check your lender allows remote signing for your loan.', 'If you use a power of attorney, get its wording approved first.'] },
      { heading: 'Moving money safely', text: 'Criminals send fake emails that look like they come from the title company or agent, with new wiring instructions. The FBI’s Internet Crime Complaint Center (IC3) collects reports of this fraud. Call the title company on a number you found yourself before every wire, and confirm receipt the same day.', checks: ['Verify wiring instructions by phone before sending.', 'Treat any change of instructions as suspicious.', 'If money is misdirected, call your bank at once and report to IC3.'] }
    ],
    brief: 'Tell us where you live and your timeline; we plan a remote purchase with checks at each step.',
    related: [{ label: 'Brickell condo closing process', href: '/brickell-condo-closing-process/' }, { label: 'Foreign buyers', href: '/foreign-buyers/' }, { label: 'Brickell condo application approval', href: '/brickell-condo-application-approval/' }, { label: 'Closing costs', href: '/closing-costs/' }]
  },
  faqs: [
    { question: 'Can I buy a Miami condo without being there?', answer: 'Yes. Viewing, inspection, association approval, financing and closing can all be done remotely, using remote online notarization or a power of attorney for the signing.' },
    { question: 'Does Florida allow remote online notarization?', answer: 'Yes. Florida Statutes chapter 117 allows registered Florida online notaries to notarize documents over audio-video communication. Your lender and title company must also accept it.' },
    { question: 'How do I avoid wire fraud when closing?', answer: 'Confirm wiring instructions by phone with the title company, using a number you verified yourself, before every transfer. Never act on emailed changes. Report fraud to your bank and to the FBI’s IC3.' }
  ],
  matrix: { heading: 'Remote purchase: what to check', intro: 'Each step needs a check you would otherwise make in person.', rows: [['Tour', 'Live video, not recorded', 'You choose what to see'], ['Inspection', 'Your own licensed inspector', 'Independent of the seller'], ['Signing', 'Online notary or approved POA', 'Lender and title must accept it'], ['Wires', 'Phone-verified instructions', 'Stops the most common fraud']] }
});

let cache: DataGuide[] | null = null;
export const dataGuides = (): DataGuide[] => cache ??= [commuteGuide(), budgetGuide(), compareGuide(), waterGuide(), schoolGuide(), milestoneGuide(), warrantableGuide(), floodGuide(), marinaGuide(),
  lifestyleGuide(), parksFitnessGuide(), artsGuide(), affordableGuide(), houseGuide(), airportGuide(), brickellBeachGuide(), gablesGroveGuide(), remoteGuide()];
export const dataGuideBySlug = (slug: string) => dataGuides().find(d => d.guide.slug === slug);
