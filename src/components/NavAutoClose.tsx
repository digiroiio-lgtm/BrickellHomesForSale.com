'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

// The header menus are native <details> in the shared layout, which stays mounted across client-side
// navigation, so they would stay open. Close them after a link tap, a route change, an outside tap or Escape.
const SELECTOR = 'header details.mobile-nav, header details.trust-nav';

export function NavAutoClose() {
  const pathname = usePathname();

  useEffect(() => {
    document.querySelectorAll<HTMLDetailsElement>(SELECTOR).forEach(d => d.removeAttribute('open'));
  }, [pathname]);

  useEffect(() => {
    const menus = () => [...document.querySelectorAll<HTMLDetailsElement>(SELECTOR)];
    const onClick = (e: MouseEvent) => {
      const target = e.target as Element | null;
      for (const d of menus()) {
        if (!d.open) continue;
        // A link inside the menu (including same-page #anchors) or a tap outside closes it.
        if (!d.contains(target) || target?.closest('a')) d.removeAttribute('open');
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      for (const d of menus()) if (d.open) { d.removeAttribute('open'); d.querySelector('summary')?.focus(); }
    };
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); };
  }, []);

  return null;
}
