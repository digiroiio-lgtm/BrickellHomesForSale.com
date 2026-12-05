'use client';
// The buyer's compare shortlist: up to three profile codes, kept only in this browser (localStorage).
// Never sent to the server. Every storage call is guarded so the site works with storage blocked.
import { useSyncExternalStore } from 'react';

export const SHORTLIST_MAX = 3;
const KEY = 'bh-shortlist';
const listeners = new Set<() => void>();
let cache: string[] | null = null;
const EMPTY: string[] = [];

function read(): string[] {
  if (cache) return cache;
  try {
    const v = JSON.parse(window.localStorage.getItem(KEY) ?? '[]');
    cache = Array.isArray(v) ? v.filter((c): c is string => typeof c === 'string' && /^BHM-\d+$/.test(c)).slice(0, SHORTLIST_MAX) : [];
  } catch { cache = []; }
  return cache;
}
function write(next: string[]) {
  cache = next;
  try { window.localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage blocked: keep it for this page view */ }
  listeners.forEach(l => l());
}
function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { cache = null; l(); } };
  window.addEventListener('storage', onStorage);
  return () => { listeners.delete(l); window.removeEventListener('storage', onStorage); };
}

export const useShortlist = () => useSyncExternalStore(subscribe, read, () => EMPTY);
export const isFull = () => read().length >= SHORTLIST_MAX;
/** Adds a code. Returns false when the list is full (the caller asks which one to replace). */
export function addCode(code: string): boolean {
  const cur = read();
  if (cur.includes(code)) return true;
  if (cur.length >= SHORTLIST_MAX) return false;
  write([...cur, code]);
  return true;
}
export const removeCode = (code: string) => write(read().filter(c => c !== code));
export const replaceCode = (out: string, code: string) => write(read().map(c => (c === out ? code : c)));
export const clearShortlist = () => write([]);
export const comparePath = (codes: string[], query = '') => {
  const q = new URLSearchParams(query.replace(/^\?/, ''));
  q.set('codes', codes.join(','));
  return `/compare/?${q.toString().replace(/%2C/g, ',')}`;
};
