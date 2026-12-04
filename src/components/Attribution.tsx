'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { recordVisit } from '@/lib/attribution';

/** Records origin, UTM and first/last touch on every page, so a later inquiry on any page carries them. */
export function Attribution() {
  const path = usePathname();
  useEffect(() => { recordVisit(); }, [path]);
  return null;
}
