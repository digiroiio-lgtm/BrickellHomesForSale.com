'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { ComponentProps } from 'react';

// next/link that prefetches on intent (hover, keyboard focus, touch start) instead of whenever the link scrolls into
// view. Viewport prefetching downloaded the data of every visible linked page (about 740 KB on /homes/ on desktop);
// prefetching on intent keeps navigation fast while only fetching pages the visitor is about to open.
// A link may still opt in with prefetch={true}.
export default function SmartLink({ prefetch, onMouseEnter, onFocus, onTouchStart, ...props }: ComponentProps<typeof Link>) {
  const router = useRouter();
  const href = typeof props.href === 'string' ? props.href : props.href.pathname ?? '';
  const warm = () => { if (href.startsWith('/')) router.prefetch(href); };
  return <Link {...props} prefetch={prefetch ?? false}
    onMouseEnter={e => { warm(); onMouseEnter?.(e); }}
    onFocus={e => { warm(); onFocus?.(e); }}
    onTouchStart={e => { warm(); onTouchStart?.(e); }} />;
}
