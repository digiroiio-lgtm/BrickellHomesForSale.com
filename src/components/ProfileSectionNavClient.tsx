'use client';
import { useEffect } from 'react';
import { event } from '@/components/Analytics';

// Analytics only: nav clicks, and each section's first view. Profile code, area and section id; no personal data.
export function ProfileSectionNavClient({ code, area, ids }: { code: string; area: string; ids: string[] }) {
  useEffect(() => {
    const nav = document.getElementById('pf-nav');
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[data-section]');
      if (a) event('profile_section_nav_click', { profile_code: code, area, section: a.dataset.section ?? '' });
    };
    nav?.addEventListener('click', onClick);
    const seen = new Set<string>();
    const io = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(entries => {
      for (const en of entries) {
        const id = (en.target as HTMLElement).dataset.pfSection ?? en.target.id;
        if (!en.isIntersecting || seen.has(id)) continue;
        seen.add(id);
        event('profile_section_view', { profile_code: code, area, section: id });
        io?.unobserve(en.target);
      }
    }, { threshold: 0.25 });
    for (const id of ids) {
      const el = document.getElementById(id);
      const target = el?.closest('section') ?? el;
      if (target && io) { target.dataset.pfSection = id; io.observe(target); }
    }
    return () => { nav?.removeEventListener('click', onClick); io?.disconnect(); };
  }, [code, area, ids]);
  return null;
}
