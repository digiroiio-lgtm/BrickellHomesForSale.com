// Contextual links from buyer guides to the research and tool pages that answer the same question in more depth.
// Kept in one place so every research page keeps at least a few in-body links from the guides that cite it.
export type ResearchLink = { href: string; label: string; why: string };

const VALUE: ResearchLink = { href: '/value-intelligence/', label: 'Value Intelligence (coming soon)', why: 'compare what a budget buys by area, layout and total monthly cost' };
const RESEARCH: ResearchLink = { href: '/research/', label: 'original research', why: 'data reports with their method, sources and data date' };
const NY_1M: ResearchLink = { href: '/origin-hub/insights/what-1m-buys-new-york-vs-miami/', label: 'what $1M buys in New York vs Miami', why: 'space and layout at the same budget' };
const CHI_1M: ResearchLink = { href: '/origin-hub/insights/what-1m-buys-chicago-vs-miami/', label: 'what $1M buys in Chicago vs Miami', why: 'space and layout at the same budget' };

export const researchLinks: Record<string, ResearchLink[]> = {
  'what-can-you-buy-in-brickell-by-budget': [VALUE, NY_1M, CHI_1M],
  'brickell-condos-1m-2m': [CHI_1M, NY_1M, VALUE],
  'brickell-condos-under-1m': [VALUE, RESEARCH],
  'ownership-costs': [VALUE, RESEARCH],
  'luxury-condos': [VALUE, CHI_1M],
  'living-in-brickell-without-a-car': [RESEARCH],
  'where-to-live-in-miami-by-lifestyle': [RESEARCH, VALUE],
  'foreign-buyers': [RESEARCH, CHI_1M]
};
