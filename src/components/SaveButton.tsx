'use client';
import { useState } from 'react';
import { addCode, removeCode, replaceCode, useShortlist } from '@/lib/shortlist';
import { event } from './Analytics';

// "Save to compare" toggle. When three are already saved, it asks which one to replace.
export function SaveButton({ code, from, className = '' }: { code: string; from: string; className?: string }) {
  const list = useShortlist();
  const [asking, setAsking] = useState(false);
  const saved = list.includes(code);
  const toggle = () => {
    if (saved) { removeCode(code); event('shortlist_remove', { code, from }); return; }
    if (addCode(code)) event('shortlist_add', { code, from, count: list.length + 1 });
    else setAsking(true);
  };
  return <span className={`save-wrap ${className}`}>
    <button type="button" className={`save-btn${saved ? ' is-saved' : ''}`} aria-pressed={saved} onClick={toggle}>
      {saved ? 'Saved to compare ✓' : '+ Save to compare'}
    </button>
    {asking && <span className="save-replace" role="group" aria-label="Compare holds three profiles. Replace one?">
      <span>Compare holds 3. Replace:</span>
      {list.map(c => <button key={c} type="button" onClick={() => { replaceCode(c, code); setAsking(false); event('shortlist_add', { code, from, replaced: c, count: list.length }); }}>{c}</button>)}
      <button type="button" className="save-cancel" onClick={() => setAsking(false)}>Cancel</button>
    </span>}
  </span>;
}
