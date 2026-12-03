'use client';
import { useState } from 'react';
import { FILTERS, type FilterKey } from '@/lib/lifestyle/score';

// Switches which pre-rendered count each card shows. No URL change, so filter states are not crawlable pages.
export function LifestyleFilters({ target, topLabel }: { target: string; topLabel: string }) {
  const [active, setActive] = useState<FilterKey>('top');
  const pick = (k: FilterKey) => {
    setActive(k);
    document.getElementById(target)?.setAttribute('data-filter', k);
  };
  const onKey = (e: React.KeyboardEvent, i: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const next = FILTERS[(i + (e.key === 'ArrowRight' ? 1 : FILTERS.length - 1)) % FILTERS.length];
    pick(next.key);
    (e.currentTarget.parentElement?.children[FILTERS.indexOf(next)] as HTMLElement | undefined)?.focus();
  };
  const label = (k: FilterKey) => k === 'top' ? topLabel : FILTERS.find(f => f.key === k)!.label;
  return <>
    <div className="ls-filters" role="radiogroup" aria-label="Show places within">
      {FILTERS.map((f, i) => <button key={f.key} type="button" role="radio" aria-checked={active === f.key} tabIndex={active === f.key ? 0 : -1} onClick={() => pick(f.key)} onKeyDown={e => onKey(e, i)}>{label(f.key)}</button>)}
    </div>
    <p className="ls-sr" aria-live="polite">{active === 'top' ? 'Showing each factor’s main measure.' : `Showing places within a ${label(active)}.`}</p>
  </>;
}
