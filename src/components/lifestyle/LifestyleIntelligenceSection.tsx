import Link from 'next/link';
import { LifestyleCard } from './LifestyleCard';
import { LifestyleFilters } from './LifestyleFilters';
import type { Card } from '@/lib/lifestyle/data';
import { proximity, proximityDate } from '@/lib/lifestyle/data';
import { lifestyleImages } from '@/lib/lifestyle/images';

type Props = {
  id: string; eyebrow: string; title: string; subtitle: string; topLabel: string;
  cards: Card[]; more?: Card[]; moreLabel?: string;
  group?: { title: string; subtitle: string; cards: Card[] };
  panelTitle: string; measuredFrom: string;
};

// Header, filter pills, card grid, optional expandable cards and a "Why … stands out" panel.
// Everything is in the server HTML; the filter island only toggles which pre-rendered count is visible.
export function LifestyleIntelligenceSection(p: Props) {
  if (!p.cards.length) return null;
  const top = [...p.cards, ...(p.more ?? [])].sort((a, b) => b.score - a.score).slice(0, 4);
  const shown = [...p.cards, ...(p.more ?? []), ...(p.group?.cards ?? [])];
  const credits = [...new Set(shown.map(c => c.image))].map(k => lifestyleImages[k]).filter(Boolean);
  return <section className="ls-section wrap" id={p.id} data-filter="top" aria-labelledby={`${p.id}-heading`}>
    <div className="ls-top">
      <div>
        <span className="eyebrow">{p.eyebrow}</span>
        <h2 id={`${p.id}-heading`}>{p.title}</h2>
        <p className="ls-sub">{p.subtitle}</p>
      </div>
      <LifestyleFilters target={p.id} topLabel={p.topLabel} />
    </div>
    <div className="ls-layout">
      <div>
        <div className="ls-grid">{p.cards.map(c => <LifestyleCard key={c.id} c={c} />)}</div>
        {p.more && p.more.length > 0 && <details className="ls-more">
          <summary>{p.moreLabel} <span>({p.more.length})</span></summary>
          <div className="ls-grid">{p.more.map(c => <LifestyleCard key={c.id} c={c} />)}</div>
        </details>}
        {p.group && p.group.cards.length > 0 && <div className="ls-group" aria-labelledby={`${p.id}-group`}>
          <h3 id={`${p.id}-group`}>{p.group.title}</h3>
          <p className="ls-sub">{p.group.subtitle}</p>
          <div className="ls-grid">{p.group.cards.map(c => <LifestyleCard key={c.id} c={c} />)}</div>
        </div>}
      </div>
      <aside className="ls-panel" aria-labelledby={`${p.id}-panel`}>
        <h3 id={`${p.id}-panel`}>{p.panelTitle}</h3>
        <ol>{top.map(c => <li key={c.id}><b>{c.label}</b><span className="ls-panel-score">{c.score}/100 · {c.classification}</span><span>{c.stats.primary.top}.</span></li>)}</ol>
        <p className="micro">{p.measuredFrom}</p>
      </aside>
    </div>
    <p className="micro ls-foot">Scores (0–100) measure access to places, not quality, safety or demand, and are not reviews or ratings. Counts and times are routed on the road and path network ({proximity.attribution}); driving excludes live traffic. Places as of {proximityDate()}; businesses open and close, so confirm before relying on any one place. <Link href="/methodology/">How the scores work</Link>. Photos are illustrative ({credits.map((c, i) => <span key={c.url}>{i > 0 && ', '}<a href={c.url} target="_blank" rel="noopener noreferrer">{c.author}</a></span>)} on Unsplash).</p>
  </section>;
}
