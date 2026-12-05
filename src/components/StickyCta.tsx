'use client';
import { useEffect, useState } from 'react';
import { event } from '@/components/Analytics';
import { CTA } from '@/lib/cta';

// Phone-width bottom bar (CSS hides it above 650px). Shown only after the header CTA has scrolled away and while the
// inquiry form is not on screen; hidden by CSS while a Lifestyle Orbit detail is open.
export function StickyCta({ code }: { code: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const cta = document.querySelector('.pf-header .pf-header-actions > .button');
    const form = document.querySelector('.pf-ask') ?? document.getElementById('inquiry');
    let ctaVisible = true, formVisible = false;
    const io = new IntersectionObserver(entries => {
      for (const en of entries) {
        if (en.target === cta) ctaVisible = en.isIntersecting || en.boundingClientRect.top > 0;
        if (en.target === form) formVisible = en.isIntersecting;
      }
      setShow(!ctaVisible && !formVisible);
    });
    if (cta) io.observe(cta);
    if (form) io.observe(form);
    return () => io.disconnect();
  }, []);
  return <div className="sticky-cta" data-show={show ? 'true' : 'false'} aria-hidden={!show}>
    <a className="button" href="#inquiry" tabIndex={show ? 0 : -1} onClick={() => event('sticky_cta_click', { profile_code: code })}>{CTA.agent}</a>
  </div>;
}
