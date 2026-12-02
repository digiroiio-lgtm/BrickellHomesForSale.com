import Link from 'next/link';
import { marketExamples, type MarketExample } from '@/lib/market-examples';
import { isBrickellArea, type AreaKey } from '@/lib/market-segments';
import { areaInfo, areaPath, isAreaPublished } from '@/lib/areas';
import { budgetBand, isHouse, profilePath, profileScore, profileTitle } from '@/lib/profiles';

// Guide slug → typical profiles to link from that guide (budget and area guides only).
const pickers: Record<string, { heading: string; pick: (x: MarketExample) => boolean }> = {
  'brickell-condos-under-1m': { heading: 'Typical profiles under $1M', pick: x => !isHouse(x) && budgetBand(x) === 'under-1m' },
  'brickell-condos-1m-2m': { heading: 'Typical profiles from $1M to $2M', pick: x => budgetBand(x) === '1m-2m' },
  'brickell-condos-2m-plus': { heading: 'Typical profiles above $2M', pick: x => !isHouse(x) && budgetBand(x) === '2m-plus' },
  'brickell-core': { heading: 'Typical profiles in the financial core', pick: x => x.area === 'core' },
  'brickell-bay-drive': { heading: 'Typical profiles on the bay side', pick: x => x.area === 'bay' },
  'south-brickell': { heading: 'Typical profiles in South Brickell', pick: x => x.area === 'south' },
  'north-brickell-miami-river': { heading: 'Typical profiles on the river side', pick: x => x.area === 'river' },
  'brickell-key': { heading: 'Typical profiles on Brickell Key', pick: x => x.area === 'key' },
  'buying-a-home-in-brickell': { heading: 'Typical house profiles near Brickell', pick: isHouse },
  'condos-for-sale': { heading: 'Typical condo profiles by budget', pick: x => !isHouse(x) && ['BHM-01', 'BHM-04', 'BHM-07', 'BHM-08', 'BHM-09', 'BHM-29'].includes(x.code) }
};

// Brickell area guides link to their neighbourhood page.
const guideArea: Record<string, AreaKey | undefined> = { 'brickell-core': 'core', 'brickell-bay-drive': 'bay', 'south-brickell': 'south', 'north-brickell-miami-river': 'river', 'brickell-key': 'key' };

export function ProfileLinks({ slug }: { slug: string }) {
  const picker = pickers[slug];
  // Brickell guides only link Brickell-area profiles.
  const list = picker ? marketExamples.filter(x => isBrickellArea(x.area) && picker.pick(x)).slice(0, 8) : [];
  if (!list.length) return null;
  return <section className="property-paths" aria-label={picker.heading}>
    <span className="eyebrow">WHAT YOUR BUDGET BUYS</span>
    <h2>{picker.heading}</h2>
    <p>Typical profiles banded from the public market, each with a Profile Score out of 100. They are not specific homes.</p>
    <div className="index-links">{list.map(x => <Link key={x.code} href={profilePath(x)}><b>{profileTitle(x)} · {profileScore(x).overall}/100 ↗</b></Link>)}{guideArea[slug] && isAreaPublished(guideArea[slug]!) && <Link href={areaPath(guideArea[slug]!)}><b>{areaInfo[guideArea[slug]!].name}: all condos and homes by price ↗</b></Link>}<Link href="/homes/"><b>All Brickell and Miami profiles by budget ↗</b></Link></div>
  </section>;
}
