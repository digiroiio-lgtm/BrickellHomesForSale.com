// Public, dated benchmarks for the "owning it as a rental" section of investment profiles.
// Area-level baselines from official sources, not rents or taxes for a specific building or unit.
import type { AreaKey } from './market-segments';

// HUD Small Area Fair Market Rents, FY2027 (effective 1 Oct 2026), Miami-Miami Beach-Kendall HMFA.
// Monthly gross rent (incl. utilities) at about the 40th percentile of recent movers, by bedrooms 0–4.
export const safmr = {
  label: 'HUD Small Area Fair Market Rents, FY2027',
  url: 'https://www.huduser.gov/portal/datasets/fmr/smallarea/index.html',
  effective: '2026-10-01',
  zips: {
    '33131': [2930, 3190, 3850, 4920, 5630], '33129': [2450, 2660, 3220, 4120, 4710], '33130': [2120, 2300, 2780, 3550, 4060],
    '33132': [2930, 3190, 3850, 4920, 5630], '33137': [2640, 2860, 3460, 4420, 5060], '33127': [1570, 1700, 2060, 2630, 3010],
    '33138': [1750, 1900, 2300, 2940, 3360], '33133': [2400, 2610, 3150, 4030, 4610], '33134': [2180, 2370, 2860, 3660, 4180],
    '33139': [2720, 2950, 3570, 4560, 5220], '33140': [2460, 2670, 3230, 4130, 4720], '33160': [2500, 2710, 3280, 4190, 4800],
    '33180': [2890, 3140, 3800, 4860, 5560], '33149': [2780, 3030, 3660, 4680, 5350]
  } as Record<string, [number, number, number, number, number]>
};

// Miami-Dade Property Appraiser, 2026 adopted millage (all levies). Same rate for homestead and non-homestead;
// the difference is the taxable value. City of Miami's Downtown Development Authority district adds a levy.
export const millage = {
  label: 'Miami-Dade Property Appraiser, 2026 adopted millage rates',
  url: 'https://www.miamidadepa.gov/pa/property-assessments/taxing-authorities.page',
  year: 2026,
  jurisdictions: {
    'City of Miami': [19.9544, 20.3344], 'City of Miami Beach': [18.6681, 18.6681], 'City of Coral Gables': [18.1518, 18.1518],
    'City of Aventura': [16.7154, 16.7154], 'Village of Key Biscayne': [15.4636, 15.4636], 'City of Sunny Isles Beach': [16.6407, 16.6407]
  } as Record<string, [number, number]>
};

const areaBench: Record<AreaKey, { zip: string; jurisdiction: string }> = {
  core: { zip: '33131', jurisdiction: 'City of Miami' }, bay: { zip: '33131', jurisdiction: 'City of Miami' },
  key: { zip: '33131', jurisdiction: 'City of Miami' }, river: { zip: '33131', jurisdiction: 'City of Miami' },
  south: { zip: '33129', jurisdiction: 'City of Miami' }, roads: { zip: '33129', jurisdiction: 'City of Miami' },
  west: { zip: '33130', jurisdiction: 'City of Miami' }, downtown: { zip: '33132', jurisdiction: 'City of Miami' },
  edgewater: { zip: '33137', jurisdiction: 'City of Miami' }, wynwood: { zip: '33127', jurisdiction: 'City of Miami' }, midtown: { zip: '33137', jurisdiction: 'City of Miami' },
  ues: { zip: '33138', jurisdiction: 'City of Miami' }, grove: { zip: '33133', jurisdiction: 'City of Miami' },
  gables: { zip: '33134', jurisdiction: 'City of Coral Gables' }, beach: { zip: '33139', jurisdiction: 'City of Miami Beach' },
  sunny: { zip: '33160', jurisdiction: 'City of Sunny Isles Beach' }, aventura: { zip: '33180', jurisdiction: 'City of Aventura' },
  keyb: { zip: '33149', jurisdiction: 'Village of Key Biscayne' },
  sobe: { zip: '33139', jurisdiction: 'City of Miami Beach' }, venetian: { zip: '33139', jurisdiction: 'City of Miami Beach' },
  fisher: { zip: '33109', jurisdiction: 'Unincorporated Miami-Dade' }, surfside: { zip: '33154', jurisdiction: 'Town of Surfside' },
  balharbour: { zip: '33154', jurisdiction: 'Bal Harbour Village' }, nmb: { zip: '33162', jurisdiction: 'City of North Miami Beach' },
  shores: { zip: '33138', jurisdiction: 'Village of Miami Shores' }, doral: { zip: '33178', jurisdiction: 'City of Doral' },
  lakes: { zip: '33014', jurisdiction: 'Town of Miami Lakes' },
  // Broward County: outside the Miami-Dade HUD area and millage table, so no benchmark is shown.
  hallandale: { zip: '33009', jurisdiction: 'City of Hallandale Beach' }, hollywood: { zip: '33019', jurisdiction: 'City of Hollywood' }
};

export type RentBench = { zip: string; bedsUsed: number; rent: number; yieldRange: [number, number]; jurisdiction: string; mills: [number, number]; taxRange: [number, number] };

export function rentBenchmark(x: { area: AreaKey; beds: number; priceMin: number; priceMax: number }): RentBench | undefined {
  const b = areaBench[x.area];
  const row = safmr.zips[b.zip];
  const mills = millage.jurisdictions[b.jurisdiction];
  if (!row || !mills) return undefined;
  const bedsUsed = Math.min(x.beds, 4);
  const rent = row[bedsUsed];
  const pct = (price: number) => Math.round((rent * 12 / price) * 1000) / 10;
  const tax = (price: number, m: number) => Math.round(price * m / 1000 / 100) * 100;
  return { zip: b.zip, bedsUsed, rent, yieldRange: [pct(x.priceMax), pct(x.priceMin)], jurisdiction: b.jurisdiction, mills, taxRange: [tax(x.priceMin, mills[0]), tax(x.priceMax, mills[1])] };
}
