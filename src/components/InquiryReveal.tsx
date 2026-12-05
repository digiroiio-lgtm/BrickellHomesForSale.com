'use client';
import { useEffect, useState, type ReactNode } from 'react';
import { event } from './Analytics';

// Profile pages: the prefilled inquiry form stays in the page (id="inquiry") but opens only when asked for,
// from this card, the header or sticky "Send me options like this", or a #inquiry link, so the page stays short.
export function InquiryReveal({ code, title, text, label, children }: { code: string; title: string; text: string; label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const reveal = (from: string) => {
      setOpen(true);
      event('inquiry_reveal', { profile_code: code, from });
      requestAnimationFrame(() => document.getElementById('inquiry')?.scrollIntoView({ block: 'start' }));
    };
    if (window.location.hash === '#inquiry') reveal('hash');
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.('a[href="#inquiry"]');
      if (!a) return;
      e.preventDefault();
      history.replaceState(null, '', '#inquiry');
      reveal(a.closest('.sticky-cta') ? 'sticky' : a.closest('.pf-header') ? 'header' : 'link');
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [code]);
  return <div className="pf-ask" data-open={open}>
    {!open && <div className="wrap pf-ask-card">
      <div><h2 className="pf-ask-title">{title}</h2><p>{text}</p></div>
      <button type="button" className="button" onClick={() => { setOpen(true); event('inquiry_reveal', { profile_code: code, from: 'card' }); requestAnimationFrame(() => document.getElementById('inquiry')?.scrollIntoView({ block: 'start' })); }}>{label}</button>
    </div>}
    <div className="pf-ask-form">{children}</div>
  </div>;
}
