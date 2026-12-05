'use client';
import { useMemo, useState } from 'react';
import type { Tag } from '@/lib/tags';
import { groupNeeds, type NeedGroupKey } from '@/lib/need-groups';
import { isWorkZip, workZipArea } from '@/lib/work-distance';
import { LineIcon } from './LineIcon';
import { event } from './Analytics';

// Needs grouped under a few headings, one open at a time, with the chosen needs always listed on top
// so the buyer never has to scroll back to see what they picked. "Close to work" asks for an optional work ZIP.
export function NeedPicker({ needs, selected, onToggle, onClear, work, onWork, from }: { needs: Tag[]; selected: string[]; onToggle: (slug: string) => void; onClear: () => void; work?: string; onWork?: (zip: string | undefined) => void; from: string }) {
  const groups = useMemo(() => groupNeeds(needs), [needs]);
  const [open, setOpen] = useState<NeedGroupKey | null>(groups[0]?.key ?? null);
  const [zip, setZip] = useState(work ?? '');
  const label = (slug: string) => needs.find(t => t.slug === slug)?.need ?? slug;
  const cur = groups.find(g => g.key === open);
  const wantsWork = selected.includes('close-to-work') && !!onWork;
  const typeZip = (v: string) => {
    const z = v.replace(/\D/g, '').slice(0, 5);
    setZip(z);
    const ok = isWorkZip(z);
    onWork?.(ok ? z : undefined);
    if (ok) event('work_zip_set', { from });
  };
  const zipBad = zip.length === 5 && !isWorkZip(zip);
  return <div className="np">
    {selected.length > 0 && <div className="np-picked" aria-live="polite"><b>Your needs ({selected.length}):</b>
      {selected.map(s => <button key={s} type="button" className="np-chip" onClick={() => onToggle(s)} aria-label={`Remove: ${label(s)}`}>{label(s)} <span aria-hidden="true">×</span></button>)}
      <button type="button" className="np-clear" onClick={() => { onClear(); onWork?.(undefined); setZip(''); event('need_clear', { from }); }}>Clear all</button>
    </div>}
    {wantsWork && <div className="np-work">
      <label htmlFor={`np-work-${from}`}><LineIcon name="briefcase" />Work ZIP code <small>(optional)</small></label>
      <input id={`np-work-${from}`} inputMode="numeric" autoComplete="off" pattern="[0-9]{5}" maxLength={5} placeholder="e.g. 33131" value={zip} onChange={e => typeZip(e.target.value)} aria-describedby={`np-work-note-${from}`} aria-invalid={zipBad} />
      <small id={`np-work-note-${from}`}>{zipBad ? `We cover ${workZipArea} ZIP codes.` : isWorkZip(zip) ? 'Matches now rank by distance to this ZIP (straight line from each area’s reference point).' : 'Add it to rank homes by distance to your work.'}</small>
    </div>}
    <div className="np-tabs" role="tablist" aria-label="Need groups">
      {groups.map(g => { const n = g.tags.filter(t => selected.includes(t.slug)).length; return <button key={g.key} type="button" role="tab" id={`np-tab-${from}-${g.key}`} aria-selected={open === g.key} aria-controls={`np-panel-${from}`} className="np-tab" onClick={() => { setOpen(open === g.key ? null : g.key); event('need_group_open', { group: g.key, from }); }}>
        <span>{g.label}</span>{n > 0 && <span className="np-count">{n}</span>}
      </button>; })}
    </div>
    {cur && <div className="nm-needs np-panel" role="tabpanel" id={`np-panel-${from}`} aria-labelledby={`np-tab-${from}-${cur.key}`}>
      {cur.tags.map(t => <button key={t.slug} type="button" className={`nm-need nm-static${t.slug === 'beach-life' ? ' nm-beach' : t.slug === 'arts-design-districts' ? ' nm-arts' : ''}`} aria-pressed={selected.includes(t.slug)} onClick={() => onToggle(t.slug)}><LineIcon name={t.icon} />{t.need}</button>)}
    </div>}
  </div>;
}
