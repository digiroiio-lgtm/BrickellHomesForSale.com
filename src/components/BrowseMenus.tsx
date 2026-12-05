'use client';
import { useEffect } from 'react';
import Link from '@/components/SmartLink';
import { areaInfo, areaPath, publishedAreas } from '@/lib/areas';
import { groupAreas } from '@/lib/area-regions';
import { publishedTags, tagPath } from '@/lib/tags';
import { groupNeeds } from '@/lib/need-groups';
import { event } from './Analytics';

// Two collapsed menus instead of long rows of chips. The links stay in the HTML (inside <details>), so every
// neighbourhood and need page is still linked from /homes/ for crawlers.
export function BrowseMenus() {
  const areaGroups = groupAreas(publishedAreas());
  const needGroups = groupNeeds(publishedTags());
  // The header's "Neighbourhoods" link points at #neighbourhoods: open that menu when it is the target.
  useEffect(() => {
    const open = () => { const el = document.getElementById(window.location.hash.slice(1)); if (el instanceof HTMLDetailsElement) el.open = true; };
    open(); window.addEventListener('hashchange', open);
    return () => window.removeEventListener('hashchange', open);
  }, []);
  return <div className="bm">
    <details className="bm-menu" id="neighbourhoods" onToggle={e => (e.currentTarget as HTMLDetailsElement).open && event('browse_open', { menu: 'neighbourhoods' })}>
      <summary>Browse by neighbourhood <small>{publishedAreas().length}</small></summary>
      <div className="bm-cols">{areaGroups.map(g => <section key={g.label}><h3>{g.label}</h3><ul>{g.areas.map(a => <li key={a}><Link href={areaPath(a)} onClick={() => event('browse_click', { menu: 'neighbourhoods', target: a })}>{areaInfo[a].name}</Link></li>)}</ul></section>)}</div>
    </details>
    <details className="bm-menu" id="needs-browse" onToggle={e => (e.currentTarget as HTMLDetailsElement).open && event('browse_open', { menu: 'needs' })}>
      <summary>Browse by need <small>{publishedTags().length}</small></summary>
      <div className="bm-cols">{needGroups.map(g => <section key={g.key}><h3>{g.label}</h3><ul>{g.tags.map(t => <li key={t.slug}><Link href={tagPath(t)} onClick={() => event('tag_click', { tag: t.slug, from: 'homes-browse' })}>{t.label}</Link></li>)}</ul></section>)}</div>
    </details>
  </div>;
}
