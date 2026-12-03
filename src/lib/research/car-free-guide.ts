// "Living in Brickell without a car": a guide whose every figure comes from the Car-Free Living Index
// (src/lib/research/car-free.ts), so the text stays true when the monthly proximity data changes.
import type { Guide } from '../content';
import { CAR_FREE_GUIDE, CAR_FREE_PATH, brickellSummary, carFreeArea, carFreeAreas, dailyNeeds, mins } from './car-free';

const list = (xs: string[]) => xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`;
const b = brickellSummary();
const top = b.rows.filter(r => r.index >= 80);
const low = b.rows.filter(r => r.index < 70);
const downtown = carFreeArea('downtown'), edgewater = carFreeArea('edgewater');
const weakest = [...b.points].sort((x, y) => x.index - y.index)[0];
const short = (label: string) => label.replace('Brickell – ', '');

export const carFreeGuide: Guide = {
  slug: CAR_FREE_GUIDE,
  title: 'Living in Brickell without a car: what is walkable',
  eyebrow: 'Buyer intelligence guide',
  description: 'Can you live in Brickell without a car? Routed walk times to rail stations, groceries and daily needs from public reference points, by area.',
  intent: 'car-free',
  budget: 'any',
  type: 'condo',
  lead: 'Tell us which trips you make on foot and which you would still drive.',
  checks: [
    'Walk the route from the building entrance to the nearest Metromover or Metrorail station at the hours you would use it.',
    'List your weekly trips (groceries, pharmacy, gym, work) and time each one from the actual address, not the neighbourhood name.',
    'Ask whether the unit has a parking space, whether it is deeded or assigned, and what it costs if you decide not to keep a car.'
  ],
  decision: `In much of Brickell, yes. Across ${b.points.length} public reference points in Brickell, ${b.railIn10} are within a 10-minute routed walk of a rail station and ${b.allNeeds} reach all ${dailyNeeds.length} daily needs on foot within 10 minutes. ${list(top.map(r => short(r.label)))} score highest on our Car-Free Living Index${low.length ? `; ${list(low.map(r => short(r.label)))} score lower because rail or daily needs are a longer walk` : ''}.`,
  sourceKeys: ['osm', 'county', 'dda']
};

export const carFreeDetail = {
  headline: 'Start with the exact route: living in Brickell without a car',
  intro: `Brickell is one of the few parts of Miami where a car can be optional, but it depends on the block. We measured routed walk times (OSRM on OpenStreetMap, not straight-line distance) from ${b.points.length} public reference points such as parks, plazas and stations, to rail stations and six daily needs. The scores describe those public points, not a specific building or unit.`,
  sections: [
    { heading: 'Rail within a short walk', text: `Metromover is free and loops through the Financial Core, the bay side and Downtown; Metrorail stops at Brickell and Vizcaya on its way to the airport and Dadeland. From the best-connected Brickell reference points the nearest station is ${mins(b.rows[0].railBest)} on foot; from ${weakest.name} it is ${weakest.rail ? mins(weakest.rail.minutes) : 'beyond walking range'}.`, checks: ['Time the walk to the station you would actually use, in summer heat and after dark.', 'Check service hours and frequency on the Miami-Dade Transit site for your commute times.', 'Confirm covered or shaded routes if you will walk daily.'] },
    { heading: 'Daily needs on foot', text: `The index counts six needs: ${list(dailyNeeds.map(d => d.label.toLowerCase()))}. ${b.allNeeds} of ${b.points.length} Brickell reference points have all six within a 10-minute walk. Counts come from OpenStreetMap and Miami-Dade County Open Data, so a newly opened shop may be missing until the next monthly refresh.`, checks: ['Visit the nearest grocery and pharmacy and check opening hours.', 'Check whether deliveries are accepted by the building and where packages are held.', 'Look for a gym or park you would use within the same walk.'] },
    { heading: 'Parking, costs and the trips you will still drive', text: 'Going car-free changes ownership costs: a parking space may be deeded, assigned or leased, and some buildings charge for extra spaces. Airport trips, beach days and suburban errands may still need a ride-hail, a rental or car-share, so budget for them instead of assuming zero transport cost.', checks: ['Ask the association how parking spaces are assigned and whether they can be sold or leased.', 'Compare the monthly cost of a space with expected ride-hail and rental spending.', 'Check bike storage and whether e-bikes or scooters are allowed in the building.'] }
  ],
  brief: 'Share the trips you make each week and your budget; we match profiles in the areas where those trips are a short walk.',
  related: [
    { label: 'Miami Car-Free Living Index: all 18 areas', href: CAR_FREE_PATH },
    { label: 'Living in Brickell’s Financial Core', href: '/brickell-core/' },
    { label: 'Brickell vs Downtown Miami', href: '/brickell-vs-downtown-miami/' },
    { label: 'Walkable Brickell condos by budget', href: '/homes/tags/walkable-financial-core/' }
  ]
};

export const carFreeFaqs = (() => {
  const cmp = [downtown, edgewater].filter(Boolean).map(r => `${r!.label} ${r!.index}/100`);
  return [
    { question: 'Can you live in Brickell without a car?', answer: `In much of Brickell, yes. ${b.railIn10} of ${b.points.length} Brickell reference points are within a 10-minute routed walk of a rail station and ${b.allNeeds} reach all six daily needs on foot within 10 minutes. Brickell as a whole scores ${b.index}/100 on our Car-Free Living Index; it varies by block, so time your own routes.` },
    { question: 'Which part of Brickell is best without a car?', answer: `${list(top.map(r => `${short(r.label)} (${r.index}/100)`))} score highest, with rail ${mins(top[0]?.railBest ?? null)} away at best.${low.length ? ` ${list(low.map(r => `${short(r.label)} (${r.index}/100)`))} score lower because rail or some daily needs are a longer walk.` : ''}` },
    { question: 'How does Brickell compare with Downtown and Edgewater?', answer: `On the same index, Brickell scores ${b.index}/100${cmp.length ? `, ${list(cmp)}` : ''}. All three are measured the same way from public reference points; see the full ranking of ${carFreeAreas().length} areas in the report.` },
    { question: 'Is the Car-Free Living Index a rating of a building?', answer: 'No. It scores public reference points in each neighbourhood from routed walk times to rail and six daily needs. It is not a rating of any building, home or neighbourhood’s quality, and it does not include safety, noise or price.' }
  ];
})();

export const carFreeMatrix = {
  heading: 'Car or no car: what to compare',
  intro: 'Use the same evidence for every home on your shortlist before deciding to give up a car.',
  rows: [
    ['Rail access', 'Routed walk to the nearest Metromover or Metrorail station', 'A 5-minute walk is used daily; a 20-minute walk often is not'],
    ['Daily needs', 'Grocery, pharmacy, gym and park within a 10-minute walk', 'Short errands decide whether a car sits unused or is needed every day'],
    ['Parking rights', 'Deeded, assigned or leased space and its monthly cost', 'An unused space may be sold, leased or never needed'],
    ['Trips you still drive', 'Airport, beach, school and suburban errands per month', 'Budget ride-hail, rental or car-share instead of assuming zero']
  ] as [string, string, string][]
};
