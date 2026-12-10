import Link from '@/components/SmartLink';
import { areaPath, isAreaPublished } from '@/lib/areas';
import type { AreaKey } from '@/lib/market-segments';
import { areaIdentity, headlineIdentities } from '@/lib/area-identity';
import { cardSrcSet } from '@/lib/banner-images';

// Two cards per row on phones, three (about 390px each) from tablet up.
const CARD_SIZES = '(max-width: 650px) 46vw, 390px';

// "Identity first" entry points: a lifestyle the buyer picks for themselves, then an area that suits it.
// Cards describe what the buyer values, never who lives in an area. No scores, counts or demographic claims.
// Photos are the site's own area images.
const identities: { id: { identity: string; value: string }; tagline: string; area: AreaKey; place: string; image: string }[] = [
  { id: headlineIdentities.brickell, tagline: 'Ambition meets elevated living.', area: 'core', place: 'Brickell', image: 'brickell-financial-core' },
  { id: headlineIdentities.wynwood, tagline: 'Life beyond the conventional.', area: 'wynwood', place: 'Wynwood', image: 'wynwood-buena-vista' },
  { id: headlineIdentities.sobe, tagline: 'Live without boundaries.', area: 'sobe', place: 'South Beach', image: 'miami-beach' },
  { id: headlineIdentities.grove, tagline: 'Refinement in perfect harmony.', area: 'grove', place: 'Coconut Grove', image: 'coconut-grove' },
  { id: headlineIdentities.gables, tagline: 'Build something that outlasts you.', area: 'gables', place: 'Coral Gables', image: 'coral-gables' },
  { id: areaIdentity.sunny, tagline: 'A world beyond the ordinary.', area: 'sunny', place: 'Sunny Isles Beach', image: 'sunny-isles-beach' }
];

export function IdentityCards({ id = 'identity' }: { id?: string }) {
  const cards = identities.filter(c => isAreaPublished(c.area));
  if (cards.length < 3) return null;
  return <section id={id} className="wrap section idc-section" aria-labelledby={`${id}-heading`}>
    <div className="section-heading"><div><span className="eyebrow">START WITH HOW YOU LIVE</span><h2 id={`${id}-heading`}>Which way of living<br/>sounds like you?</h2></div><p>Pick the lifestyle you want, then explore an area that suits it. These are starting points, not rules — every area is open to every buyer.</p></div>
    <ul className="idc-grid">{cards.map(c => <li key={c.id.identity}><Link className="idc-card" href={areaPath(c.area)}>
      <picture><source type="image/avif" srcSet={cardSrcSet(c.image, 'avif')} sizes={CARD_SIZES} /><img src={`/areas/${c.image}-card-400.webp`} srcSet={cardSrcSet(c.image, 'webp')} sizes={CARD_SIZES} alt="" width={600} height={667} loading="lazy" decoding="async" /></picture>
      <span className="idc-body"><span className="idc-label">{c.id.value.toUpperCase()}</span><span className="idc-title">{c.id.identity}</span><span className="idc-tag">{c.tagline}</span><span className="idc-place">{c.place} <span aria-hidden="true">→</span></span></span>
    </Link></li>)}</ul>
  </section>;
}
