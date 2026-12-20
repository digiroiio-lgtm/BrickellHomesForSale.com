'use client';
import Link from '@/components/SmartLink';
import type { NearMiss } from '@/lib/near-miss';
import { profilePath } from '@/lib/profiles';
import { layout, priceRange } from '@/lib/market-segments';
import { SaveButton } from './SaveButton';
import { event } from './Analytics';

const money = (n: number) => n >= 1_000_000 ? `$${+(n / 1_000_000).toFixed(2)}M` : `$${Math.round(n / 1000)}K`;

// Profiles that give up one chosen need for a lower price: shown under the matches, never instead of them.
export function NearMissList({ items, query, from }: { items: NearMiss[]; query: string; from: string }) {
  if (!items.length) return null;
  return <div className="nmiss" aria-labelledby={`nmiss-${from}`}>
    <h3 id={`nmiss-${from}`}>Almost a match: worth a look</h3>
    <p className="nm-note">Each meets every need you chose but one.{items.some(m => m.saving) ? ' Price bands are compared by where they start.' : ''}</p>
    <ul>{items.map(m => <li key={m.x.code} className="nmiss-card">
      <span className="hm-code">Missing: {m.missing}</span>
      <Link href={`${profilePath(m.x)}${query}`} rel={query ? 'nofollow' : undefined} onClick={() => event('near_miss_click', { code: m.x.code, missing: m.missing, from })}><strong>{m.x.headline}</strong></Link>
      <span className="hm-facts">{priceRange(m.x)} · {layout(m.x)}{m.tradeoff ? ` · ${m.tradeoff}` : ''}</span>
      {m.saving ? <span className="nmiss-save">Starts {money(m.saving)} lower than the cheapest full match</span> : <span className="nmiss-save">No profile meets all your needs in this budget</span>}
      <SaveButton code={m.x.code} from={`near-miss-${from}`} />
    </li>)}</ul>
  </div>;
}
