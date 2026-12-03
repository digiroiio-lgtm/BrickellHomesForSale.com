import { LineIcon } from '@/components/LineIcon';
import { imageSrc, lifestyleImages } from '@/lib/lifestyle/images';
import type { Card } from '@/lib/lifestyle/data';
import { FILTERS } from '@/lib/lifestyle/score';

// One lifestyle factor: photo, icon, title, score out of 100 with its label (never colour alone),
// a one-line description and up to three data-derived insights. Server-rendered.
export function LifestyleCard({ c, headingLevel = 3, compact = false }: { c: Card; headingLevel?: 3 | 4; compact?: boolean }) {
  const img = compact ? undefined : lifestyleImages[c.image];
  const H = headingLevel === 3 ? 'h3' : 'h4';
  const perFilter = Object.keys(c.stats.primary).length > 1;
  return <article className={compact ? 'ls-card ls-compact' : 'ls-card'} data-card={c.id}>
    <div className="ls-media">
      {img && <picture>
        <source type="image/avif" srcSet={`${imageSrc(c.image, 480, 'avif')} 480w, ${imageSrc(c.image, 720, 'avif')} 720w`} sizes="(max-width: 650px) 92vw, 320px" />
        <source type="image/webp" srcSet={`${imageSrc(c.image, 480, 'webp')} 480w, ${imageSrc(c.image, 720, 'webp')} 720w`} sizes="(max-width: 650px) 92vw, 320px" />
        <img src={imageSrc(c.image, 480, 'webp')} alt={img.alt} width={480} height={270} loading="lazy" decoding="async" />
      </picture>}
      <span className="ls-chip"><LineIcon name={c.icon} size={18} /></span>
    </div>
    <div className="ls-body">
      <div className="ls-head">
        <H>{c.label}</H>
        <p className="ls-score" aria-label={`Score ${c.score} out of 100, ${c.classification}`}><b>{c.score}</b><small>/100</small><span>{c.classification}</span></p>
      </div>
      <p className="ls-desc">{c.description}</p>
      <ul className="ls-insights">
        <li className="ls-primary">{perFilter
          ? FILTERS.map(f => c.stats.primary[f.key] && <span key={f.key} data-f={f.key}>{c.stats.primary[f.key]}</span>)
          : <span data-f="all">{c.stats.primary.top}</span>}</li>
        {c.stats.insights.map(t => <li key={t}>{t}</li>)}
      </ul>
      {c.note && <p className="ls-note">{c.note} <a href="https://www.dadeschools.net/" target="_blank" rel="noopener noreferrer">Miami-Dade County Public Schools ↗</a></p>}
    </div>
  </article>;
}
