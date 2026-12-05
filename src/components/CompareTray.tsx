'use client';
import { usePathname, useRouter } from 'next/navigation';
import { comparePath, removeCode, SHORTLIST_MAX, useShortlist } from '@/lib/shortlist';
import { event } from './Analytics';

// Bottom bar with the saved profiles. Navigation is a button (router.push), so no server-rendered link points at
// the noindex /compare/ page.
export function CompareTray() {
  const list = useShortlist();
  const router = useRouter();
  const path = usePathname();
  if (!list.length || path?.startsWith('/compare')) return null;
  const go = () => {
    const keep = new URLSearchParams(window.location.search);
    const q = new URLSearchParams();
    for (const k of ['needs', 'min', 'max', 'where', 'monthly', 'work']) { const v = keep.get(k); if (v) q.set(k, v); }
    event('compare_open', { count: list.length });
    router.push(comparePath(list, q.toString()));
  };
  return <aside className="cmp-tray" aria-label="Saved to compare">
    <div className="cmp-tray-in">
      <span className="cmp-tray-label">Compare <b>{list.length}/{SHORTLIST_MAX}</b></span>
      <ul>{list.map(c => <li key={c}><span>{c}</span><button type="button" aria-label={`Remove ${c}`} onClick={() => { removeCode(c); event('shortlist_remove', { code: c, from: 'tray' }); }}>×</button></li>)}</ul>
      <button type="button" className="button cmp-go" onClick={go} disabled={list.length < 2}>{list.length < 2 ? 'Save one more to compare' : `Compare ${list.length} ↗`}</button>
    </div>
  </aside>;
}
