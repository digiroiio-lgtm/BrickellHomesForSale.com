'use client';

import Link from '@/components/SmartLink';
import { event } from './Analytics';

// Tag link that records which need-based tags attract clicks (GA4 `tag_click`).
export function TagChip({ slug, label, href, from }: { slug: string; label: string; href: string; from: string }) {
  return <Link className="tag-chip" href={href} onClick={() => event('tag_click', { tag: slug, from })}>{label}</Link>;
}
