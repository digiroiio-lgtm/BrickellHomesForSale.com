// Origin Hub market pages: buying in Miami from New York, Chicago, Canada or Türkiye.
// Framed by where the buyer lives, never by nationality or any other personal characteristic.
// Market statistics appear only where a published source states them (New York, Canada, Miami overall);
// tax and legal points cite the statute or agency and stop short of advice.
import type { DataGuide } from '../research/data-guides';
import { marketExamples } from '../market-examples';
import { isBrickellArea, dataDate, profileAsOf, usdShort } from '../research/area-access';
import { originCompare, originCompareAsOf, originComparePrice } from './compare';
import { ORIGIN_HUB_PATH } from './data';

const [LO, HI] = originComparePrice;
const r10 = (n: number) => Math.round(n / 10) * 10;
const q = (xs: number[], p: number) => { const s = [...xs].sort((a, b) => a - b); const i = (s.length - 1) * p, f = Math.floor(i); return s[f] + (s[Math.min(f + 1, s.length - 1)] - s[f]) * (i - f); };
const fmt = (n: number) => r10(n).toLocaleString('en-US');

/** Miami profiles whose price band overlaps the comparison band, by bedrooms (houses excluded). */
function miamiAt(beds: 1 | 2) {
  const xs = marketExamples.filter(x => x.beds === beds && x.type !== 'single-family' && x.type !== 'townhouse' && x.priceMin <= HI && x.priceMax >= LO);
  const mids = xs.map(x => (x.sqftMin + x.sqftMax) / 2);
  return { n: xs.length, areas: new Set(xs.map(x => x.area)).size, brickell: xs.filter(x => isBrickellArea(x.area)).length, p25: xs.length ? q(mids, 0.25) : 0, med: xs.length ? q(mids, 0.5) : 0, p75: xs.length ? q(mids, 0.75) : 0 };
}
const money = (n: number) => n >= 1e6 ? `$${+(n / 1e6).toFixed(2)}M` : usdShort(n);
const band = `${money(LO)}–${money(HI)}`;
const miamiRows = () => ([1, 2] as const).map(b => ({ b, m: miamiAt(b) })).filter(x => x.m.n)
  .map(({ b, m }) => [`Miami (${m.areas} areas, ${m.brickell} in Brickell)`, `${b}-bed`, `${m.n} typical profiles`, `${fmt(m.p25)}–${fmt(m.p75)} sq ft`, `${fmt(m.med)} sq ft`]);
const compareRows = (key: 'manhattan' | 'chicago') => {
  const a = originCompare.find(x => x.key === key);
  return a ? a.rows.map(r => [a.label, `${r.beds}-bed`, `${r.n} active listings`, `${fmt(r.sqftP25)}–${fmt(r.sqftP75)} sq ft`, `${fmt(r.sqftMedian)} sq ft`]) : [];
};
const coverage = (key: 'manhattan' | 'chicago') => (originCompare.find(x => x.key === key)?.rows ?? []).filter(r => r.sized / r.n < 0.6).map(r => ` Interior size is recorded on ${r.sized} of ${r.n} ${r.beds}-bed listings, so that range is less certain.`).join('');
const compareCaption = (city: string, key: 'manhattan' | 'chicago') => `${city}: active for-sale condo and co-op listings on Zillow, ${band}, counted inside a fixed area on ${dataDate(originCompareAsOf)}; only counts and interior-size quartiles are kept.${coverage(key)} Miami: the site’s typical banded profiles whose price band overlaps ${band}, interior taken as the middle of each 200 sq ft band; snapshot ${dataDate(profileAsOf())}. Neither side is a list of homes for sale.`;
/** One sentence comparing median interiors, or nothing when a side is missing. */
function compareSentence(key: 'manhattan' | 'chicago', place: string) {
  const a = originCompare.find(x => x.key === key);
  const parts = ([1, 2] as const).flatMap(b => {
    const r = a?.rows.find(x => x.beds === b), m = miamiAt(b);
    return r && m.n ? [`a ${b}-bed is typically about ${fmt(r.sqftMedian)} sq ft in ${place} and about ${fmt(m.med)} sq ft in Miami`] : [];
  });
  return parts.length ? `Around ${band}, ${parts.join('; ')}.` : '';
}
const miamiSentence = () => {
  const parts = ([1, 2] as const).map(b => ({ b, m: miamiAt(b) })).filter(x => x.m.n).map(({ b, m }) => `${m.n} typical ${b}-bed profiles in ${m.areas} areas (about ${fmt(m.p25)}–${fmt(m.p75)} sq ft)`);
  return parts.length ? `Around ${band}, the site’s Miami data has ${parts.join(' and ')}.` : '';
};

const TAX_NOTE = 'This guide is general information, not tax or legal advice; confirm your position with a qualified adviser before you buy.';
const homesteadSection = { heading: 'Homestead: only for a permanent residence', text: 'Florida’s homestead exemption, which lowers the taxable value of a home and caps yearly increases in its assessed value, applies only to a home that is your permanent residence on January 1 (Florida Statutes section 196.031). The application is filed with the county property appraiser by March 1. A second home does not qualify, so budget its property tax without the exemption.', checks: ['Decide whether Miami will be your permanent residence or a second home.', 'Estimate the property tax both with and without homestead.', 'If you move, apply by March 1 of the first year you qualify.'] };
const wireSection = { heading: 'Moving money safely', text: 'Criminals send fake emails that look like they come from the title company or agent, with new wiring instructions. Before every transfer, call the title company on a number you found yourself and confirm receipt the same day. Report fraud to your bank at once and to the FBI’s Internet Crime Complaint Center (IC3).', checks: ['Verify wiring instructions by phone before sending.', 'Treat any change of instructions as suspicious.', 'Allow time for international transfers and bank checks.'] };
const firptaSection = { heading: 'When you sell: FIRPTA withholding', text: 'If you are a foreign person for US tax purposes when you sell, the buyer generally must withhold 15% of the sale price under FIRPTA and pay it to the IRS; you then file a US return to settle the actual tax. Exceptions exist, for example when the buyer will live in the home and the price is $300,000 or less. Plan for this at purchase, because it affects how much cash a sale releases.', checks: ['Ask a US tax adviser how FIRPTA applies to your sale.', 'Keep purchase and improvement records for your US return.', 'Check whether you need an ITIN before you file.'] };
const itinSection = { heading: 'A US tax number: the ITIN', text: 'The IRS issues an Individual Taxpayer Identification Number (ITIN) to people who need a US taxpayer number for federal tax purposes but cannot get a Social Security number, for example to report rental income or a sale. An ITIN is for tax only: it does not authorise work or change immigration status.', checks: ['Ask whether you will need an ITIN to rent out or later sell the home.', 'Apply early: it is needed before your first US return.', 'Keep it separate from any visa planning.'] };

type Spec = { origin: string; title: string; eyebrow: string; description: string; lead: string; checks: string[]; decision: string; sourceKeys: NonNullable<DataGuide['guide']['sourceKeys']>; findings?: DataGuide['findings']; detail: DataGuide['detail']; faqs: DataGuide['faqs']; matrix: DataGuide['matrix'] };
const make = (s: Spec): DataGuide => ({
  guide: { slug: s.origin, title: s.title, eyebrow: s.eyebrow, description: s.description, intent: `origin-${s.origin}`, budget: 'any', type: 'condo', lead: s.lead, checks: s.checks, decision: s.decision, sourceKeys: s.sourceKeys, origin: s.origin },
  detail: s.detail, faqs: s.faqs, matrix: s.matrix, findings: s.findings
});
const sameBudgetFindings = (key: 'manhattan' | 'chicago', city: string): DataGuide['findings'] => {
  const rows = [...compareRows(key), ...miamiRows()];
  return rows.length ? { heading: `Same budget: ${city} and Miami`, intro: `Interior size around ${band}, by bedrooms. The middle half of homes falls in the range shown.`, columns: ['Where', 'Layout', 'Counted', 'Middle half', 'Median'], rows, caption: compareCaption(city, key) } : undefined;
};
const miamiFindings = (): DataGuide['findings'] => {
  const rows = miamiRows();
  return rows.length ? { heading: `What ${band} reaches in Miami`, intro: 'Interior size by bedrooms; prices are in US dollars. The middle half of profiles falls in the range shown.', columns: ['Where', 'Layout', 'Counted', 'Middle half', 'Median'], rows, caption: `The site’s typical banded profiles whose price band overlaps ${band}, interior taken as the middle of each 200 sq ft band; snapshot ${dataDate(profileAsOf())}. Not a list of homes for sale.` } : undefined;
};

// ---------------------------------------------------------------------------------------------
// New York
// ---------------------------------------------------------------------------------------------
const newYork = (): DataGuide => make({
  origin: 'new-york', title: 'Buying a home in Miami from New York', eyebrow: 'Buying from New York',
  description: 'What changes when a New Yorker buys in Miami: how far the same budget goes, New York and Florida residency, homestead and condo approvals.',
  lead: 'Tell us where in New York you live now and whether Miami will be a full move or a second home.',
  checks: ['Decide early whether Miami will be your permanent home or a second home: taxes and homestead depend on it.', 'Compare monthly costs, not only price: association fees, insurance and property tax differ from a New York co-op or condo.', 'Ask each building about its approval process and rental rules before you make an offer.'],
  decision: `New York has been the top source state of South Florida’s out-of-state buyers for six years running, at 24% of out-of-state buyers in 2025 (MIAMI REALTORS); Manhattan was also the largest out-of-state source of tax returns moving to Miami-Dade in 2022–2023 (IRS data). ${compareSentence('manhattan', 'Manhattan')} Florida does not levy a state personal income tax, but whether you stop owing New York tax depends on New York’s own residency rules.`.replace(/\s+/g, ' ').trim(),
  sourceKeys: ['miamiIntl', 'nyResidency', 'flConstitution', 'fl196', 'tax', 'ic3'],
  findings: sameBudgetFindings('manhattan', 'Manhattan'),
  detail: {
    headline: 'Same budget, different home: and different paperwork',
    intro: 'Many Miami buyers come from New York, so the path is well worn. The differences that matter are how much home a budget reaches, which state treats you as a resident for tax, and how buildings approve buyers.',
    sections: [
      { heading: 'How far the same budget goes', text: `${compareSentence('manhattan', 'Manhattan') || miamiSentence()} Interior size is only part of the picture: compare monthly association fees, insurance and the building’s reserves as well.`, checks: ['Compare price per square foot within one area, not across cities.', 'Add association fees and insurance to the monthly cost.', 'Ask what the fee covers: some include internet, cable or amenities.'] },
      { heading: 'Residency: Florida and New York', text: `Florida does not levy a state personal income tax; Article VII, Section 5 of its constitution limits such a tax on residents. New York decides separately whether you are still its resident. Its tax department treats you as a New York resident if your domicile is New York, or if you keep a permanent place of abode there for substantially all of the year and spend 184 days or more in the state. Keeping a New York home while moving to Miami can therefore keep you taxable in New York. ${TAX_NOTE}`, checks: ['Ask a tax adviser how New York will view your move.', 'Keep records of the days you spend in each state.', 'Decide what happens to your New York home.'] },
      homesteadSection,
      { heading: 'Condo approvals instead of co-op boards', text: 'Most Miami apartments are condominiums: you own the unit, and the association can still require an application, a background check and approval before closing, and set rental and pet rules. The process is usually lighter than a New York co-op board, but each building sets its own rules.', checks: ['Ask for the application, fees and timeline early.', 'Read the rental and pet rules before you offer.', 'Ask for the budget, reserves and any special assessments.'] }
    ],
    brief: 'Tell us your New York budget and whether this is a full move or a second home; we match the Miami profiles where it goes furthest.',
    related: [{ label: 'The Origin Hub: where Miami buyers come from', href: ORIGIN_HUB_PATH }, { label: 'What $1M buys in New York vs Miami', href: '/origin-hub/insights/what-1m-buys-new-york-vs-miami/' }, { label: 'Moving to Florida vs Miami-Dade: state origins', href: '/origin-hub/insights/moving-to-florida-vs-miami-dade-state-origins/' }, { label: 'What $500K, $1M or $2M buys', href: '/what-can-you-buy-in-brickell-by-budget/' }, { label: 'Buying a Miami condo remotely', href: '/buying-a-miami-condo-remotely/' }, { label: 'Property taxes', href: '/property-taxes/' }, { label: 'Condo application approval', href: '/brickell-condo-application-approval/' }]
  },
  faqs: [
    { question: 'Do many New Yorkers buy in Miami?', answer: 'Yes. MIAMI REALTORS reports New York as the top source state of South Florida’s out-of-state buyers for six years running, at 24% of out-of-state buyers in 2025.' },
    { question: 'Does buying in Miami stop New York income tax?', answer: 'Not by itself. Florida has no state personal income tax, but New York can still treat you as a resident if your domicile stays in New York, or if you keep a permanent home there and spend 184 days or more in the state. Ask a tax adviser.' },
    { question: 'Can I get Florida’s homestead exemption on a second home?', answer: 'No. Homestead applies only to a home that is your permanent residence on January 1, and you apply to the county property appraiser by March 1.' },
    { question: 'Can I buy without flying to Miami?', answer: 'Yes. Florida allows remote online notarization, and viewing, inspection and approvals can be done remotely. See the remote buying guide.' }
  ],
  matrix: { heading: 'From New York: what to compare', intro: 'Compare a Miami home on the points that differ most from New York.', rows: [['Space', 'Interior size at your budget', 'The same budget often buys more space'], ['Residency', 'Where your domicile and days fall', 'Decides which state taxes your income'], ['Homestead', 'Permanent residence on January 1', 'Lowers property tax only for a primary home'], ['Building', 'Approval, rental and pet rules', 'Set by each association']] }
});

// ---------------------------------------------------------------------------------------------
// Chicago
// ---------------------------------------------------------------------------------------------
const chicago = (): DataGuide => make({
  origin: 'chicago', title: 'Moving from Chicago to Miami: a buyer’s guide', eyebrow: 'Buying from Chicago',
  description: 'For Chicago buyers moving to or wintering in Miami: how far the same budget goes, flood and insurance checks, building inspections, homestead and residency.',
  lead: 'Tell us whether you are moving full time or wintering in Miami, and your budget.',
  checks: ['Check the flood zone and the building’s insurance before comparing prices: both differ from Chicago.', 'Ask for the building’s milestone inspection and reserve study, which Florida requires for older condos.', 'Decide whether Miami will be your permanent home: homestead and taxes depend on it.'],
  decision: `Illinois accounted for 4% of South Florida’s out-of-state buyers in 2025 (MIAMI REALTORS). ${compareSentence('chicago', 'downtown Chicago') || miamiSentence()} The bigger differences are flood risk, insurance and Florida’s condo inspection and reserve rules, which a Chicago buyer may not have met before. Florida does not levy a state personal income tax, but leaving Illinois for tax purposes follows Illinois’ own rules.`.replace(/\s+/g, ' ').trim(),
  sourceKeys: ['flood', 'fl553', 'fl718', 'flConstitution', 'fl196', 'tax'],
  findings: sameBudgetFindings('chicago', 'downtown Chicago'),
  detail: {
    headline: 'Trading winters for hurricanes: what to check',
    intro: 'Chicago buyers usually come for the climate, either full time or for the winter. The checks that matter are the ones Chicago does not prepare you for: flood zones, insurance, and Florida’s condo safety rules.',
    sections: [
      { heading: 'How far the same budget goes', text: `${compareSentence('chicago', 'downtown Chicago') || miamiSentence()} Compare monthly costs too: association fees and insurance in Miami can weigh more than in Chicago.`, checks: ['Compare interior size within one area.', 'Add association fees and insurance to the monthly cost.', 'Ask what the association fee covers.'] },
      { heading: 'Flood, wind and insurance', text: 'Miami homes face hurricane wind and flood risk. Check the address on FEMA’s flood map and ask for the building’s current insurance and the cost of your own unit policy before you compare prices.', checks: ['Look up the flood zone of the address.', 'Get an insurance quote before the offer.', 'Ask how the building prepares for storms.'] },
      { heading: 'Older buildings: inspections and reserves', text: 'Florida requires milestone structural inspections for condo buildings three stories or taller as they age (Florida Statutes section 553.899) and structural integrity reserve studies with funded reserves (section 718.112). These can lead to large special assessments, so ask for the reports before you buy.', checks: ['Ask for the milestone inspection report.', 'Ask for the reserve study and current reserves.', 'Ask about planned or recent special assessments.'] },
      homesteadSection,
      { heading: 'Residency: Florida and Illinois', text: `Florida does not levy a state personal income tax; Article VII, Section 5 of its constitution limits such a tax on residents. Illinois decides separately when you stop being its resident, so keeping a Chicago home, or spending much of the year there, can matter. ${TAX_NOTE}`, checks: ['Ask a tax adviser how Illinois will view your move.', 'Keep records of where you spend your days.', 'Decide what happens to your Chicago home.'] }
    ],
    brief: 'Tell us whether you are moving or wintering, and your budget; we match Miami profiles and flag the building checks.',
    related: [{ label: 'The Origin Hub: where Miami buyers come from', href: ORIGIN_HUB_PATH }, { label: 'Miami flood zones by neighbourhood', href: '/miami-flood-zones-by-neighbourhood/' }, { label: 'Milestone inspections and reserve studies', href: '/condo-milestone-inspections-and-reserve-studies/' }, { label: 'Condo insurance', href: '/condo-insurance/' }, { label: 'Second homes in Brickell', href: '/second-home-brickell/' }]
  },
  faqs: [
    { question: 'Is a Miami condo bigger than a Chicago condo at the same price?', answer: compareSentence('chicago', 'downtown Chicago') || 'It depends on the area. The table on this page compares interior sizes at the same budget.' },
    { question: 'What should a Chicago buyer check first in Miami?', answer: 'The flood zone and insurance cost of the address, and, for an older condo, the milestone inspection and reserve study that Florida requires.' },
    { question: 'Can I get homestead if I only winter in Miami?', answer: 'No. Florida’s homestead exemption applies only to a permanent residence on January 1.' }
  ],
  matrix: { heading: 'From Chicago: what to compare', intro: 'Compare a Miami home on the points that differ most from Chicago.', rows: [['Flood', 'Flood zone of the address', 'Drives insurance cost'], ['Insurance', 'Building and unit policy quotes', 'Can change the monthly cost a lot'], ['Building', 'Milestone inspection and reserves', 'Signals future assessments'], ['Residency', 'Permanent home or winter home', 'Decides homestead and taxes']] }
});

// ---------------------------------------------------------------------------------------------
// Canada
// ---------------------------------------------------------------------------------------------
const canada = (): DataGuide => make({
  origin: 'canada', title: 'Buying property in Miami from Canada', eyebrow: 'Buying from Canada',
  description: 'For Canadian buyers: how US day-count rules and Form 8840 work, FIRPTA when you sell, ITINs, paying in US dollars, and what a Miami budget reaches.',
  lead: 'Tell us how many months a year you plan to spend in Miami and your budget in US dollars.',
  checks: ['Count your US days: long winters can make you a US tax resident unless you file Form 8840.', 'Set your budget in US dollars, including fees, insurance and property tax, which are all paid in US dollars.', 'Plan for FIRPTA withholding when you sell, and whether you will need an ITIN.'],
  decision: 'Canada is the largest source country of Florida’s international buyers, at 24% of international purchases between August 2025 and July 2026 (Florida Realtors), but only 3% of Miami-Dade’s foreign buyers in 2025 (MIAMI REALTORS): most Canadians buy elsewhere in Florida. For a Canadian who winters in Miami, the key US rules are the substantial presence test, with the Form 8840 closer connection exception, and FIRPTA withholding when the home is sold.',
  sourceKeys: ['flIntl', 'irsPresence', 'firpta', 'itin', 'fl196', 'ic3'],
  findings: miamiFindings(),
  detail: {
    headline: 'Wintering or moving: count your days',
    intro: 'Canadians are the largest group of international buyers in Florida, many of them spending the winter. Buying is open to non-US residents; the rules that need planning are about time in the US, tax filings and selling later.',
    sections: [
      { heading: 'Days in the US and Form 8840', text: `The IRS treats you as a US resident for tax under the substantial presence test if you are in the US at least 31 days this year and 183 days over three years, counting all days this year, one third of last year’s and one sixth of the year before. If you meet the test but keep a closer connection to Canada, you can claim the closer connection exception on Form 8840. ${TAX_NOTE}`, checks: ['Track your US days each year.', 'Ask a cross-border tax adviser whether you should file Form 8840.', 'Check how long you can stay under your entry status.'] },
      { heading: 'Miami or elsewhere in Florida?', text: 'Canadian buyers concentrate outside Miami: Canada leads Florida’s international purchases but accounts for 3% of Miami-Dade’s foreign buyers and 2% of foreign buyers of Miami-area new construction (MIAMI REALTORS). Choosing Miami means a city market with high-rise condos, transit and year-round activity rather than a resort town, and association rules that matter more if the home sits empty for months.', checks: ['Compare Miami with the Florida areas you already know on monthly cost, not price alone.', 'Ask each building about minimum rental terms and rules for absent owners.', 'Check what the association fee covers while you are away.'] },
      { heading: 'Paying in US dollars', text: `Prices, association fees, insurance and property tax are all in US dollars. ${miamiSentence()} Set the budget in US dollars with room for exchange-rate moves before closing.`, checks: ['Fix the budget in US dollars.', 'Plan how and when you convert currency.', 'Add closing costs and the first year of fees.'] },
      itinSection,
      firptaSection,
      wireSection
    ],
    brief: 'Tell us how many months you plan to spend in Miami and your US-dollar budget; we match lock-and-leave profiles that fit.',
    related: [{ label: 'The Origin Hub: where Miami buyers come from', href: ORIGIN_HUB_PATH }, { label: 'Foreign buyers', href: '/foreign-buyers/' }, { label: 'Second homes in Brickell', href: '/second-home-brickell/' }, { label: 'Lock-and-leave homes', href: '/homes/tags/second-home-lock-and-leave/' }, { label: 'Buying a Miami condo remotely', href: '/buying-a-miami-condo-remotely/' }]
  },
  faqs: [
    { question: 'Can Canadians buy property in Miami?', answer: 'Yes. Non-US residents can buy property in Florida. Florida Realtors reports Canada as the largest source country of international buyers in Florida, at 24% of international purchases between August 2025 and July 2026.' },
    { question: 'Will wintering in Miami make me a US tax resident?', answer: 'It can. Under the IRS substantial presence test, long stays over three years can make you a US resident for tax; if you keep a closer connection to Canada, you may claim an exception on Form 8840. Ask a cross-border tax adviser.' },
    { question: 'What is FIRPTA?', answer: 'When a foreign person sells US property, the buyer generally withholds 15% of the price for the IRS. The seller then files a US return to settle the actual tax. Some exceptions apply.' },
    { question: 'Do I need an ITIN?', answer: 'Often, if you will report US rental income or file a US return after a sale. An ITIN is a US tax number for people who cannot get a Social Security number.' }
  ],
  matrix: { heading: 'From Canada: what to plan', intro: 'Plan these before you buy, not after.', rows: [['US days', 'Days in the US over three years', 'Can make you a US tax resident'], ['Form 8840', 'Closer connection to Canada', 'Exception to US residency'], ['Currency', 'Budget in US dollars', 'All costs are paid in US dollars'], ['Selling', 'FIRPTA withholding', 'Affects the cash a sale releases']] }
});

// ---------------------------------------------------------------------------------------------
// Türkiye
// ---------------------------------------------------------------------------------------------
const turkiye = (): DataGuide => make({
  origin: 'turkiye', title: 'Buying property in Miami from Türkiye', eyebrow: 'Buying from Türkiye',
  description: 'For buyers living in Türkiye: the steps of a Miami purchase from abroad, from a US-dollar budget and remote closing to ITINs, FIRPTA and safe wires.',
  lead: 'Tell us your budget in US dollars and whether the home is for your own use or for renting.',
  checks: ['Set the budget in US dollars, including association fees, insurance and property tax.', 'Plan a remote closing early: notary, power of attorney and wire transfers.', 'Ask a US tax adviser about FIRPTA and an ITIN before buying, and a Türkiye-qualified adviser about rules at home.'],
  decision: 'Buyers from Türkiye made up 4% of foreign buyers of Miami-area new construction in the 22 months to November 2025 (MIAMI REALTORS). Buyers living outside the US can buy in Miami and close without travelling, using remote online notarization or a power of attorney. The US rules to plan for are an ITIN if you will rent the home or file a US return, and FIRPTA withholding when you sell. Rules in Türkiye on moving money and declaring assets abroad are outside this guide.',
  sourceKeys: ['fl117', 'fl709', 'itin', 'firpta', 'ic3', 'cfpb'],
  findings: miamiFindings(),
  detail: {
    headline: 'Buying from abroad, step by step',
    intro: 'Buying from Türkiye means a purchase across time zones and currencies. Each step can be done remotely if it is planned: the budget, the viewing, the closing, the money transfer and the tax numbers.',
    sections: [
      { heading: 'Budget in US dollars', text: `Prices, association fees, insurance and property tax are all in US dollars. ${miamiSentence()} Keep a margin for exchange-rate moves and transfer costs before closing.`, checks: ['Fix the budget in US dollars.', 'Add closing costs and the first year of fees.', 'Ask your bank about transfer limits and timing.'] },
      { heading: 'Closing without travelling', text: 'Florida allows remote online notarization by registered Florida online notaries (Florida Statutes chapter 117). A power of attorney is the alternative; under chapter 709 it must be signed before two witnesses and a notary. Lenders and title companies set their own rules, so confirm early.', checks: ['Ask the title company how they handle remote closings.', 'If you use a power of attorney, get its wording approved first.', 'Plan signings around the time difference.'] },
      { heading: 'New construction: deposits and timing', text: 'Buyers from Türkiye appear most clearly in Miami’s new-construction data. Pre-construction purchases usually take staged deposits years before completion, under a contract and offering documents set by the developer. Read the deposit schedule, how deposits are held, and what happens if the project is delayed or changed, with a Florida attorney.', checks: ['Read the deposit schedule and how deposits are held.', 'Check the completion date and the developer’s rights to change the plans.', 'Compare with a completed resale home you can inspect now.'] },
      { heading: 'Financing as a non-US resident', text: 'Some US lenders offer loans to buyers living abroad, usually with a larger down payment and more documents than for US residents. Many buyers from abroad pay cash. Ask lenders early what they need.', checks: ['Ask lenders about down payment and documents.', 'Check whether the building is eligible for the loan.', 'Compare with a cash purchase.'] },
      itinSection,
      firptaSection,
      wireSection
    ],
    brief: 'Tell us your US-dollar budget and how you will use the home; we match Miami profiles and plan a remote purchase.',
    related: [{ label: 'The Origin Hub: where Miami buyers come from', href: ORIGIN_HUB_PATH }, { label: 'Foreign buyers', href: '/foreign-buyers/' }, { label: 'Buying a Miami condo remotely', href: '/buying-a-miami-condo-remotely/' }, { label: 'Financing', href: '/financing/' }, { label: 'Pre-construction buying process', href: '/pre-construction-buying-process/' }, { label: 'Investment properties', href: '/investment-properties-brickell/' }]
  },
  faqs: [
    { question: 'Can someone living in Türkiye buy property in Miami?', answer: 'Yes. People living outside the US can buy property in Florida, and the purchase can be closed remotely with remote online notarization or a power of attorney.' },
    { question: 'Do I need to travel to Miami to close?', answer: 'No. Florida allows remote online notarization, and a power of attorney is an alternative. Confirm early that your lender and title company accept the method you choose.' },
    { question: 'What US taxes apply when I sell?', answer: 'Under FIRPTA the buyer generally withholds 15% of the price for the IRS when a foreign person sells, and the seller files a US return to settle the actual tax. Ask a US tax adviser.' },
    { question: 'Does this guide cover rules in Türkiye?', answer: 'No. Rules in Türkiye on transferring money abroad, declaring foreign assets and taxes there are outside this guide; ask a Türkiye-qualified adviser.' }
  ],
  matrix: { heading: 'From Türkiye: what to plan', intro: 'Plan these before you make an offer.', rows: [['Budget', 'All costs in US dollars', 'Exchange rates move before closing'], ['Closing', 'Online notary or approved POA', 'Lets you close without travelling'], ['Tax numbers', 'ITIN for US filings', 'Needed to rent out or sell'], ['Wires', 'Phone-verified instructions', 'Stops the most common fraud']] }
});

// ---------------------------------------------------------------------------------------------
// Colombia
// ---------------------------------------------------------------------------------------------
const colombia = (): DataGuide => make({
  origin: 'colombia', title: 'Buying property in Miami from Colombia', eyebrow: 'Buying from Colombia',
  description: 'For buyers living in Colombia: what the data says about demand from Colombia, new-construction deposits, US-dollar budgets, remote closing, ITIN and FIRPTA.',
  lead: 'Tell us your budget in US dollars, whether you want a finished home or new construction, and how you will use it.',
  checks: ['Decide between a finished home and new construction: deposits, timing and risks differ.', 'Set the budget in US dollars, including association fees, insurance and property tax.', 'Ask a US tax adviser about an ITIN and FIRPTA before buying, and a Colombia-qualified adviser about rules at home.'],
  decision: 'Colombia is the largest source of foreign buyers in Miami: 18% of Miami-Dade’s foreign buyers and 15% of South Florida’s in 2025, and 23% of foreign buyers of Miami-area new construction in the 22 months to November 2025 (MIAMI REALTORS). Buyers living in Colombia can buy and close remotely; the US rules to plan for are an ITIN and FIRPTA withholding when they sell.',
  sourceKeys: ['fl117', 'fl709', 'law', 'itin', 'firpta', 'ic3'],
  findings: miamiFindings(),
  detail: {
    headline: 'Miami’s largest foreign buyer market, and what that means for you',
    intro: 'Colombia leads Miami’s foreign buyers, and its buyers are especially active in new construction. That makes the choice between a finished home and a pre-construction contract the first decision, before the building or the view.',
    sections: [
      { heading: 'What the data shows', text: 'MIAMI REALTORS reports Colombia as the top country among Miami-Dade’s foreign buyers in 2025, at 18%, and as the largest group of foreign buyers of new construction in the Miami area, at 23%. Florida-wide, Colombia was 6% of international purchases (Florida Realtors, August 2025 to July 2026). Interest is high too: Colombia led international searches on MiamiRealtors.com in June 2025 with 13.3%, and Bogotá was the top international city searching. Searches show interest, not purchases.', checks: ['Treat market share as context, not as a reason to buy a specific home.', 'Compare finished homes and new construction at your budget.', 'Ask how long homes like yours have taken to sell or rent.'] },
      { heading: 'New construction: deposits and timing', text: 'Pre-construction purchases usually take staged deposits years before completion, under a contract and offering documents set by the developer; Florida law sets disclosure rules for condominium sales (Florida Statutes section 718.503). Read the deposit schedule, how deposits are held, and what happens if the project is delayed or changed, with a Florida attorney.', checks: ['Read the deposit schedule and how deposits are held.', 'Check the completion date and the developer’s rights to change the plans.', 'Compare with a completed resale home you can inspect now.'] },
      { heading: 'Budget in US dollars', text: `Prices, association fees, insurance and property tax are all in US dollars. ${miamiSentence()} Keep a margin for exchange-rate moves and transfer costs, especially across staged deposits.`, checks: ['Fix the budget in US dollars.', 'Plan currency conversion for each deposit date.', 'Add closing costs and the first year of fees.'] },
      { heading: 'Closing without travelling', text: 'Florida allows remote online notarization by registered Florida online notaries (Florida Statutes chapter 117). A power of attorney is the alternative; under chapter 709 it must be signed before two witnesses and a notary. Confirm early that your lender and title company accept the method.', checks: ['Ask the title company how they handle remote closings.', 'If you use a power of attorney, get its wording approved first.', 'Plan signings with the title company in advance.'] },
      itinSection,
      firptaSection,
      wireSection
    ],
    brief: 'Tell us your US-dollar budget and whether you prefer a finished home or new construction; we match Miami profiles and plan a remote purchase.',
    related: [{ label: 'The Origin Hub: where Miami buyers come from', href: ORIGIN_HUB_PATH }, { label: 'Pre-construction buying process', href: '/pre-construction-buying-process/' }, { label: 'New construction vs resale', href: '/new-construction-vs-resale/' }, { label: 'Foreign buyers', href: '/foreign-buyers/' }, { label: 'Buying a Miami condo remotely', href: '/buying-a-miami-condo-remotely/' }]
  },
  faqs: [
    { question: 'Do many Colombians buy property in Miami?', answer: 'Yes. MIAMI REALTORS reports Colombia as the top country among Miami-Dade’s foreign buyers in 2025, at 18%, and 23% of foreign buyers of Miami-area new construction in the 22 months to November 2025.' },
    { question: 'Can I buy in Miami from Colombia without travelling?', answer: 'Yes. Florida allows remote online notarization, and a power of attorney is an alternative. Confirm early that your lender and title company accept the method you choose.' },
    { question: 'Is new construction a good choice from abroad?', answer: 'It can suit buyers who can wait and pay staged deposits, but the deposit terms, completion date and the developer’s right to change plans need review by a Florida attorney. A finished resale home can be inspected and closed now.' },
    { question: 'What US taxes apply when I sell?', answer: 'Under FIRPTA the buyer generally withholds 15% of the price for the IRS when a foreign person sells, and the seller files a US return to settle the actual tax. Ask a US tax adviser.' }
  ],
  matrix: { heading: 'From Colombia: what to plan', intro: 'Plan these before you sign.', rows: [['Home type', 'Finished home or new construction', 'Decides deposits, timing and risk'], ['Budget', 'All costs in US dollars', 'Exchange rates move across deposits'], ['Closing', 'Online notary or approved POA', 'Lets you close without travelling'], ['Selling', 'FIRPTA withholding', 'Affects the cash a sale releases']] }
});

/** Legal and tax figures quoted on the pages, each tied to its primary source (checked by scripts/check-origin.cjs). */
export const legalFacts: { text: string; sourceKey: string }[] = [{ text: '15%', sourceKey: 'firpta' }];
/** Published market pages by market key; a market without one stays "researching" on the hub. */
export const originPages = (): Record<string, DataGuide> => Object.fromEntries([newYork(), chicago(), canada(), colombia(), turkiye()].map(d => [d.guide.origin as string, d]));
