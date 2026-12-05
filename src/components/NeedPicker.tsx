'use client';
import { useMemo, useState } from 'react';
import type { Tag } from '@/lib/tags';
import { groupNeeds, type NeedGroupKey } from '@/lib/need-groups';
import { LineIcon } from './LineIcon';
import { event } from './Analytics';

// Needs grouped under a few headings, one open at a time, with the chosen needs always listed on top
// so the buyer never has to scroll back to see what they picked.
export function NeedPicker({ needs, selected, onToggle, onClear, from }: { needs: Tag[]; selected: string[]; onToggle: (slug: string) => void; onClear: () => void; from: string }) {
  const groups = useMemo(() => groupNeeds(needs), [needs]);
  const [open, setOpen] = useState<NeedGroupKey | null>(groups[0]?.key ?? null);
  const label = (slug: string) => needs.find(t => t.slug === slug)?.need ?? slug;
  const cur = groups.find(g => g.key === open);
  return <div className="np">
    {selected.length > 0 && <div className="np-picked" aria-live="polite"><b>Your needs ({selected.length}):</b>
      {selected.map(s => <button key={s} type="button" className="np-chip" onClick={() => onToggle(s)} aria-label={`Remove: ${label(s)}`}>{label(s)} <span aria-hidden="true">×</span></button>)}
      <button type="button" className="np-clear" onClick={() => { onClear(); event('need_clear', { from }); }}>Clear all</button>
    </div>}
    <div className="np-tabs" role="tablist" aria-label="Need groups">
      {groups.map(g => { const n = g.tags.filter(t => selected.includes(t.slug)).length; return <button key={g.key} type="button" role="tab" id={`np-tab-${from}-${g.key}`} aria-selected={open === g.key} aria-controls={`np-panel-${from}`} className="np-tab" onClick={() => { setOpen(open === g.key ? null : g.key); event('need_group_open', { group: g.key, from }); }}>
        {g.label}{n > 0 && <span className="np-count">{n}</span>}
      </button>; })}
    </div>
    {cur && <div className="nm-needs np-panel" role="tabpanel" id={`np-panel-${from}`} aria-labelledby={`np-tab-${from}-${cur.key}`}>
      {cur.tags.map(t => <button key={t.slug} type="button" className={`nm-need nm-static${t.slug === 'beach-life' ? ' nm-beach' : t.slug === 'arts-design-districts' ? ' nm-arts' : ''}`} aria-pressed={selected.includes(t.slug)} onClick={() => onToggle(t.slug)}><LineIcon name={t.icon} />{t.need}</button>)}
    </div>}
  </div>;
}
