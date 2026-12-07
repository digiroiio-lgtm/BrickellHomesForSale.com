import Link from '@/components/SmartLink';
import { LifestyleCard } from './LifestyleCard';
import { LifestyleFilters } from './LifestyleFilters';
import { NeedFirst } from './NeedFirst';
import type { Card, ThemeGroup } from '@/lib/lifestyle/data';
import { LineIcon } from '@/components/LineIcon';
import { proximity, proximityDate } from '@/lib/lifestyle/data';
import { lifestyleImages } from '@/lib/lifestyle/images';

type Props = {
  id: string; eyebrow: string; title: string; subtitle: string; topLabel: string;
  cards: Card[]; more?: Card[]; moreLabel?: string;
  themes?: ThemeGroup[]; themesIntro?: string;
  panelTitle: string; measuredFrom: string;
  variant?: 'full' | 'profile';
};

// Header, filter pills, card grid, optional expandable cards and a "Why … stands out" panel.
// variant 'profile' (home-profile pages): compact cards, reference note folded into "About these scores", a one-line "stands out"
// summary instead of the side panel.
// Everything is in the server HTML; the filter island only toggles which pre-rendered count is visible.
export function LifestyleIntelligenceSection(p: Props) {
  if (!p.cards.length) return null;
  const top = [...p.cards, ...(p.more ?? [])].sort((a, b) => b.score - a.score).slice(0, 4);
  const shown = [...p.cards, ...(p.more ?? []), ...(p.themes ?? []).filter(g => g.theme.id === 'healthy-living').flatMap(g => g.cards)];
  const credits = [...new Set(shown.map(c => c.image))].map(k => lifestyleImages[k]).filter(Boolean);
  const foot = <p className="micro ls-foot">Scores (0–100) measure access to places, not quality, safety or demand, and are not reviews or ratings. Counts and times are routed on the road and path network ({proximity.attribution}); driving excludes live traffic. Places as of {proximityDate()}; businesses open and close, so confirm before relying on any one place. <Link href="/methodology/">How the scores work</Link>. Photos are illustrative ({credits.map((c, i) => <span key={c.url}>{i > 0 && ', '}<a href={c.url} target="_blank" rel="noopener noreferrer">{c.author}</a></span>)} on Unsplash).</p>;
  const profile = p.variant === 'profile';
  const head = <div className="ls-top">
    <div>
      <span className="eyebrow">{p.eyebrow}</span>
      <h2 id={`${p.id}-heading`}>{p.title}</h2>
      {!profile && <p className="ls-sub">{p.subtitle}</p>}
    </div>
    <LifestyleFilters target={p.id} topLabel={p.topLabel} />
  </div>;
  if (profile) return <section className="ls-section ls-profile wrap" id={p.id} data-filter="top" aria-labelledby={`${p.id}-heading`}>
    {head}
    <div className="ls-grid">{[...p.cards, ...(p.more ?? [])].map((c, i) => <LifestyleCard key={c.id} c={c} variant="profile" extra={i >= p.cards.length} />)}</div>
    {p.more && p.more.length > 0 && <details className="ls-more"><summary>{p.moreLabel} <span>({p.more.length})</span></summary></details>}
    <NeedFirst target={p.id} visible={p.cards.length} />
    <p className="micro ls-foot-short">Scores measure access to places, not quality. <Link href="/methodology/">How the scores work</Link></p>
    <details className="ls-about"><summary>About these scores and photos</summary>
      <p className="micro ls-measured">{p.measuredFrom}</p>
      {foot}
    </details>
  </section>;
  return <section className="ls-section wrap" id={p.id} data-filter="top" aria-labelledby={`${p.id}-heading`}>
    {head}
    <div className="ls-layout">
      <div>
        <div className="ls-grid">{p.cards.map(c => <LifestyleCard key={c.id} c={c} />)}</div>
        {p.more && p.more.length > 0 && <details className="ls-more">
          <summary>{p.moreLabel} <span>({p.more.length})</span></summary>
          <div className="ls-grid">{p.more.map(c => <LifestyleCard key={c.id} c={c} />)}</div>
        </details>}
        {p.themes && p.themes.length > 0 && <div className="ls-themes" aria-labelledby={`${p.id}-themes`}>
          <h3 id={`${p.id}-themes`}>Lifestyle themes</h3>
          {p.themesIntro && <p className="ls-sub">{p.themesIntro}</p>}
          {p.themes.map((g, i) => <details className="ls-theme" key={g.theme.id} open={i < 4}>
            <summary>
              <LineIcon name={g.theme.icon} size={18} />
              <span className="ls-theme-name">{g.theme.label}</span>
              <span className="ls-theme-score" aria-label={`Theme score ${g.score} out of 100`}>{g.score}/100</span>
              {g.standsOut && <span className="ls-theme-flag">Stands out</span>}
            </summary>
            <p className="ls-theme-desc">{g.theme.description}</p>
            <div className="ls-grid">{g.cards.map(c => <LifestyleCard key={c.id} c={c} headingLevel={4} compact={g.theme.id !== 'healthy-living'} />)}</div>
          </details>)}
        </div>}
      </div>
      <aside className="ls-panel" aria-labelledby={`${p.id}-panel`}>
        <h3 id={`${p.id}-panel`}>{p.panelTitle}</h3>
        <ol>{top.map(c => <li key={c.id}><b>{c.label}</b><span className="ls-panel-score">{c.score}/100 · {c.classification}</span><span>{c.stats.primary.top}.</span></li>)}</ol>
        <p className="micro">{p.measuredFrom}</p>
      </aside>
    </div>
    {foot}
  </section>;
}
