import { LineIcon } from '@/components/LineIcon';
import { imageSrc, lifestyleImages } from '@/lib/lifestyle/images';
import type { Card } from '@/lib/lifestyle/data';
import { FILTERS } from '@/lib/lifestyle/score';

// One lifestyle factor: photo, icon, title, score out of 100 with its label (never colour alone),
// a one-line description and up to three data-derived insights. Server-rendered.
type Variant = 'full' | 'compact' | 'profile';

// variant 'profile': small photo, title, score and the filter-aware headline; description and insights sit in a
// native <details> so four cards fit on a phone screen (all text stays in the HTML).
export function LifestyleCard({ c, headingLevel = 3, compact = false, variant, extra }: { c: Card; headingLevel?: 3 | 4; compact?: boolean; variant?: Variant; extra?: boolean }) {
  const v: Variant = variant ?? (compact ? 'compact' : 'full');
  const img = v === 'compact' ? undefined : lifestyleImages[c.image];
  const H = headingLevel === 3 ? 'h3' : 'h4';
  const perFilter = Object.keys(c.stats.primary).length > 1;
  const primary = perFilter
    ? FILTERS.map(f => c.stats.primary[f.key] && <span key={f.key} data-f={f.key}>{c.stats.primary[f.key]}</span>)
    : <span data-f="all">{c.stats.primary.top}</span>;
  const note = c.note && <p className="ls-note">{c.note} <a href="https://www.dadeschools.net/" target="_blank" rel="noopener noreferrer">Miami-Dade County Public Schools ↗︎</a></p>;
  const sizes = v === 'profile' ? '(max-width: 359px) 92vw, (max-width: 650px) 46vw, (max-width: 1099px) 30vw, 280px' : '(max-width: 650px) 92vw, 320px';
  return <article className={v === 'full' ? 'ls-card' : `ls-card ls-${v}`} data-card={c.id} data-extra={extra ? '' : undefined}>
    <div className="ls-media">
      {img && <picture>
        <source type="image/avif" srcSet={`${imageSrc(c.image, 480, 'avif')} 480w, ${imageSrc(c.image, 720, 'avif')} 720w`} sizes={sizes} />
        <source type="image/webp" srcSet={`${imageSrc(c.image, 480, 'webp')} 480w, ${imageSrc(c.image, 720, 'webp')} 720w`} sizes={sizes} />
        <img src={imageSrc(c.image, 480, 'webp')} alt={img.alt} width={480} height={270} loading="lazy" decoding="async" />
      </picture>}
      <span className="ls-chip"><LineIcon name={c.icon} size={18} /></span>
    </div>
    <div className="ls-body">
      <div className="ls-head">
        <H>{c.label}</H>
        <p className="ls-score" aria-label={`Score ${c.score} out of 100, ${c.classification}`}><b>{c.score}</b><small>/100</small><span>{c.classification}</span></p>
      </div>
      {v === 'profile' ? <>
        <p className="ls-primary ls-line">{primary}</p>
        <details className="ls-details">
          <summary>Details <span className="ls-sr">for {c.label}</span></summary>
          <p className="ls-desc">{c.description}</p>
          {c.stats.insights.length > 0 && <ul className="ls-insights">{c.stats.insights.map(t => <li key={t}>{t}</li>)}</ul>}
          {note}
        </details>
      </> : <>
        <p className="ls-desc">{c.description}</p>
        <ul className="ls-insights">
          <li className="ls-primary">{primary}</li>
          {c.stats.insights.map(t => <li key={t}>{t}</li>)}
        </ul>
        {note}
      </>}
    </div>
  </article>;
}
