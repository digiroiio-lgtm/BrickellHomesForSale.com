// Miami Lifestyle Orbit: an original architectural illustration with measured lifestyle cards floating around it,
// placed under a home profile's headline. Server-rendered; card details open in native popovers (no JavaScript
// needed), and a tiny client island adds analytics, matcher personalisation and off-screen animation pausing.
import Link from '@/components/SmartLink';
import { LineIcon } from '@/components/LineIcon';
import { LifestyleOrbitIllustration } from './LifestyleOrbitIllustration';
import { LifestyleOrbitClient } from './LifestyleOrbitClient';
import type { OrbitCard } from '@/lib/lifestyle/data';
import type { Illustration } from '@/lib/lifestyle/orbit';

export type OrbitLink = { href: string; label: string };
type Props = {
  code: string; area: string; areaKey: string; type: string; priceBand: string;
  illustration: Illustration; cards: OrbitCard[];
  referenceNote: string; sourceNote: string;
  tagLinks: Record<string, OrbitLink | undefined>; areaLink?: OrbitLink; sectionId?: string;
};

export function LifestyleOrbit(p: Props) {
  const id = `lo-${p.code.toLowerCase()}`;
  return <section className="lo" id={id} aria-label={`Lifestyle around this ${p.area} profile`} data-count={p.cards.length}>
    <div className="lo-stage">
      <div className="lo-glow" aria-hidden="true" />
      <svg className="lo-orbits lo-back" viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <defs><linearGradient id={`${id}-g`} x1="0" x2="1"><stop offset="0" stopColor="#A879F5" /><stop offset=".22" stopColor="#C1A1FF" /><stop offset=".55" stopColor="#50DCD4" /><stop offset=".75" stopColor="#27C7BE" /><stop offset="1" stopColor="#A1E6A6" /></linearGradient></defs>
        <path d="M110 250 A390 120 0 0 1 890 250" className="lo-ring" stroke={`url(#${id}-g)`} pathLength={1000} />
        <path d="M200 205 A300 80 -6 0 1 820 175" className="lo-ring lo-ring-2" stroke={`url(#${id}-g)`} pathLength={1000} />
      </svg>
      <div className="lo-building"><LifestyleOrbitIllustration kind={p.illustration} /></div>
      <svg className="lo-orbits lo-front" viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path d="M110 250 A390 120 0 0 0 890 250" className="lo-ring" stroke={`url(#${id}-g)`} pathLength={1000} />
        <path d="M110 250 A390 120 0 0 0 890 250" className="lo-trail" stroke={`url(#${id}-g)`} pathLength={1000} />
      </svg>
      <ul className="lo-cards">
        {p.cards.map((c, i) => <li key={c.id} className="lo-slot" data-slot={i} data-orbit={c.entry.id} data-tags={c.entry.tags.join(' ')}>
          <button type="button" className="lo-card" popoverTarget={`${id}-${c.entry.id}`} style={{ ['--d' as string]: `${(i * 0.45) % 1.2 + 0.3}s`, ['--t' as string]: `${5 + (i % 4) * 0.8}s` }}>
            <span className="lo-icon"><LineIcon name={c.entry.icon} size={22} /></span>
            <span className="lo-label"><span className="lo-long">{c.entry.label}</span><span className="lo-short" aria-hidden="true">{c.entry.short}</span></span>
          </button>
        </li>)}
      </ul>
    </div>
    <p className="lo-caption">Illustrative property concept · Neighborhood-level lifestyle information.</p>
    {p.cards.map(c => {
      const tag = p.tagLinks[c.entry.id];
      return <div key={c.id} id={`${id}-${c.entry.id}`} popover="auto" className="lo-pop" data-orbit={c.entry.id} aria-labelledby={`${id}-${c.entry.id}-t`}>
        <div className="lo-pop-head">
          <span className="lo-icon"><LineIcon name={c.entry.icon} size={22} /></span>
          <p className="lo-pop-title" id={`${id}-${c.entry.id}-t`}><strong>{c.entry.label}</strong><span>{c.score}/100 · {c.classification}</span></p>
          <button type="button" className="lo-close" popoverTarget={`${id}-${c.entry.id}`} popoverTargetAction="hide" aria-label="Close">×</button>
        </div>
        <p className="lo-pop-desc">{c.description}</p>
        <ul className="lo-pop-list">
          <li>{c.stats.primary.top}</li>
          {c.stats.insights.map(t => <li key={t}>{t}</li>)}
        </ul>
        {c.note && <p className="lo-pop-note">{c.note}</p>}
        <p className="lo-pop-note">{p.referenceNote} {p.sourceNote}</p>
        <p className="lo-pop-links">
          {p.sectionId && <a href={`#${p.sectionId}`} data-lo="details">All lifestyle factors ↓</a>}
          {tag && <Link href={tag.href} data-lo="tag">{tag.label} ↗︎</Link>}
          {p.areaLink && <Link href={p.areaLink.href} data-lo="neighborhood">{p.areaLink.label} ↗︎</Link>}
          <a href="#inquiry" data-lo="inquiry">Ask about homes like this ↓</a>
        </p>
      </div>;
    })}
    <LifestyleOrbitClient rootId={id} params={{ profile_code: p.code, neighborhood: p.areaKey, property_type: p.type, price_band: p.priceBand, page_placement: 'profile_header' }} />
  </section>;
}
