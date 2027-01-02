'use client';

import { useEffect, useRef, useState } from 'react';
import Link from '@/components/SmartLink';
import { event } from './Analytics';
import { budgetLabel, budgetSteps, brokerLine } from '@/lib/market-segments';
import { readAttribution } from '@/lib/attribution';

type Props = { intent: string; segmentCode?: string; heading: string; cta: string; defaultBudget?: string; id?: string };

// One short step: email (phone optional) and a budget. The long inquiry form stays on the page for buyers who want more.
export function QuickRequest({ intent, segmentCode = '', heading, cta, defaultBudget = '', id = 'quick-request' }: Props) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [ref, setRef] = useState('');
  const [message, setMessage] = useState('');
  const started = useRef(false);
  const startedAt = useRef(0);
  useEffect(() => { startedAt.current = Date.now(); }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus('sending'); setMessage('');
    const f = new FormData(e.currentTarget);
    const a = readAttribution();
    const body = {
      email: String(f.get('email') ?? ''), phone: String(f.get('phone') ?? ''), budget_max: String(f.get('budget_max') || 'any'),
      segment_code: segmentCode, first_touch: a.first, last_touch: a.last, consent: f.get('consent') === 'yes' ? 'yes' : '',
      website: String(f.get('website') ?? ''), submitted_after_ms: String(Date.now() - startedAt.current),
      lead_source: 'brickellhomesforsale.com', landing_page: window.location.pathname, intent
    };
    const res = await fetch('/api/quick-request/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null);
    if (res?.ok) {
      const data = await res.json().catch(() => ({})) as { id?: string };
      setRef(data.id ?? '');
      event('quick_request_submit', { intent, landing_page: window.location.pathname });
      // GA4 recommended lead event; no personal data.
      event('generate_lead', { lead_source: intent, landing_page: window.location.pathname });
      setStatus('success');
    } else {
      setStatus('error');
      setMessage(res?.status === 503 ? 'Delivery is temporarily unavailable. Please try again later.' : 'We could not send your request. Check your email and try again.');
    }
  }

  return <section id={id} className="wrap quick-request" aria-labelledby={`${id}-title`}>
    <h2 id={`${id}-title`}>{heading}</h2>
    {status === 'success' ? <div className="form-success" role="status">
      <h3>Request received</h3>
      <p>Thank you. We will email you the matching homes privately.{ref && <> Your reference: <b>{ref}</b>.</>}</p>
    </div> : <form className="quick-form" onSubmit={submit} onFocus={() => { if (!started.current) { started.current = true; event('quick_request_start', { intent, landing_page: window.location.pathname }); } }}>
      <div className="trap" aria-hidden="true"><label>Website <input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <label><span>Email<b className="req" aria-hidden="true">*</b></span><input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
      <label><span>Phone / WhatsApp (optional)</span><input name="phone" type="tel" autoComplete="tel" maxLength={40} /></label>
      <label><span>Budget up to</span><select name="budget_max" defaultValue={defaultBudget}><option value="">Any budget</option>{budgetSteps.map(n => <option key={n} value={n}>{budgetLabel(n)}</option>)}<option value="any">No maximum</option></select></label>
      <label className="consent"><input name="consent" type="checkbox" value="yes" required /> I agree to be contacted about my request and have read the <Link href="/privacy/">privacy notice</Link>.</label>
      <button className="button" type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : cta}</button>
      <p className="form-status" role="alert">{message}</p>
    </form>}
    <p className="micro">{brokerLine}</p>
  </section>;
}
