'use client';
import { useEffect, useState, type ReactNode } from 'react';
import { event } from './Analytics';

// Profile and compare pages: the prefilled inquiry form stays in the page (id="inquiry") but opens only when asked for,
// from this card (heading, short description, one button, a small note), the header or sticky button, or any #inquiry link.
export function InquiryReveal({ code, page = 'profile', title, text, label, note, children }: { code: string; page?: string; title: string; text: string; label: string; note?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const reveal = (from: string) => {
      setOpen(true);
      event('inquiry_reveal', { profile_code: code, page, from });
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
  }, [code, page]);
  return <div className="pf-ask" data-open={open}>
    {!open && <div className="wrap pf-ask-card">
      <h2 className="pf-ask-title">{title}</h2>
      <p>{text}</p>
      <button type="button" className="button" onClick={() => { setOpen(true); event('inquiry_reveal', { profile_code: code, page, from: 'card' }); requestAnimationFrame(() => document.getElementById('inquiry')?.scrollIntoView({ block: 'start' })); }}>{label}</button>
      {note && <small className="pf-ask-note">{note}</small>}
    </div>}
    <div className="pf-ask-form">{children}</div>
  </div>;
}
