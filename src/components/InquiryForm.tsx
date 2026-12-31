'use client';
import type { ReactNode } from 'react';

import { useEffect, useRef, useState } from 'react';
import Link from '@/components/SmartLink';
import { event } from './Analytics';
import { budgetLabel, budgetSteps, notice } from '@/lib/market-segments';
import { originCountry } from '@/lib/origins';
import { readAttribution, recordVisit, utmKeys } from '@/lib/attribution';
import { CTA } from '@/lib/cta';

// Where the buyer is buying from (see lib/attribution): an Origin Hub page or an ?origin= link, kept for the session.
const isAbroad = (o: string) => !!o && originCountry[o] !== 'United States';

// A buyer's needs in the URL map onto the form's purpose field.
const needObjective: [string, string][] = [['investor-interest', 'investment'], ['second-home-lock-and-leave', 'second-home'], ['family-friendly', 'primary-residence'], ['first-time-buyer', 'primary-residence']];
const bedValues = ['studio','1','2','3','4-plus','flexible'];
const objectiveValues = ['primary-residence','second-home','investment','relocation','lifestyle','undecided'];
const money = (n: string) => { const v = Number(n); return v >= 1_000_000 ? `$${+(v / 1_000_000).toFixed(2)}M` : `$${Math.round(v / 1000)}K`; };

// Legacy budget segments used by guide pages map onto a starting range.
const legacyRange:Record<string,[string,string]> = {'under-1m':['any','1000000'],'1m-2m':['1000000','2000000'],'2m-plus':['2000000','any']};

type Props = { intent:string; budget?:string; propertyType?:string; building?:string; heading?:ReactNode; description?:string; beds?:string; objective?:string; timeline?:string; message?:string; submitLabel?:string; budgetMin?:string; budgetMax?:string; floor?:string; segmentCode?:string; matchTags?:string[]; profileBand?:[number,number]; origin?:string };
const stages:[string,string][] = [['just-exploring','Just exploring'],['actively-searching','Actively searching'],['shortlisting','Shortlisting properties'],['ready-to-view','Ready to view'],['ready-to-offer','Ready to make an offer']];
const financingSteps:[string,string][] = [['pre-approved','Mortgage pre-approved'],['pre-qualified','Pre-qualified'],['speaking-with-lenders','Speaking with lenders'],['not-started','Not started yet']];

// Optional second step on the thank-you screen. It enriches the same request (same reference), never a new lead.
type Contact = {name:string;email:string;phone:string};
function Refine({id,timeline,payment,intent,contact}:{id:string;timeline:string;payment:string;intent:string;contact:Contact}) {
  const [state,setState] = useState<'open'|'sending'|'done'|'error'>('open');
  const [stage,setStage] = useState('');
  const [financing,setFinancing] = useState('');
  const mortgage = payment==='mortgage';
  const post = (s:string,f:string) => {
    const body:Record<string,string> = {id,buying_stage:s,financing:mortgage?f:'',timeline,payment,...contact};
    for (const k of Object.keys(body)) if (!body[k]) delete body[k];
    return fetch('/api/inquiry/qualify/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),keepalive:true}).catch(()=>null);
  };
  // If the buyer leaves without answering, still send the update so the advisor gets a second email with contact details.
  const answered = useRef(false);
  useEffect(()=>{
    const leave = () => { if (!answered.current) { answered.current = true; void post('',''); } };
    window.addEventListener('pagehide',leave);
    return ()=>window.removeEventListener('pagehide',leave);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);
  async function send() {
    answered.current = true;
    setState('sending');
    const res = await post(stage,financing);
    if (res?.ok) { event('qualify_submit',{intent,stage:stage||'none',financing:financing||'none'}); setState('done'); } else setState('error');
  }
  if (state==='done') return <p className="refine-done">Thanks — your advisor has the full picture.</p>;
  const group = (legend:string,name:string,options:[string,string][],value:string,set:(v:string)=>void) => <fieldset className="refine-group"><legend>{legend}</legend><div className="refine-chips">{options.map(([v,l])=><label key={v}><input type="radio" name={name} value={v} checked={value===v} onChange={()=>set(v)} /><span>{l}</span></label>)}</div></fieldset>;
  return <div className="refine">
    <p className="refine-intro">Two optional questions help us refine your matches.</p>
    {group('Where are you in your buying journey?','buying_stage',stages,stage,setStage)}
    {mortgage && group('Where are you in the financing process?','financing',financingSteps,financing,setFinancing)}
    <div className="refine-actions">
      <button type="button" className="button" disabled={state==='sending' || (!stage && !financing)} onClick={send}>{state==='sending'?'Sending…':'Refine my matches'}</button>
      <button type="button" className="refine-skip" onClick={()=>{event('qualify_skip',{intent});answered.current=true;void post('','');setState('done');}}>Skip for now</button>
    </div>
    {state==='error' && <p className="form-status" role="alert">We could not save that. You can skip — your request is already received.</p>}
  </div>;
}

export function InquiryForm({intent,budget='',propertyType='',building='',heading,description,beds='',objective='',timeline='',message:defaultMessage='',submitLabel,budgetMin,budgetMax,floor='',segmentCode='',matchTags=[],profileBand,origin:pageOrigin=''}:Props) {
  const [origin,setOrigin] = useState(pageOrigin);
  const [attr,setAttr] = useState({originPage:'',first:'',last:''});
  // The buyer's own search (URL needs and budget) wins over a profile's defaults.
  const [prefill,setPrefill] = useState({min:budgetMin ?? legacyRange[budget]?.[0] ?? '', max:budgetMax ?? legacyRange[budget]?.[1] ?? '', beds, objective, tags:matchTags, fromSearch:false, monthly:''});
  const {min:minDefault,max:maxDefault} = prefill;
  const [utm,setUtm] = useState<Record<string,string>>({});
  const [status,setStatus] = useState<'idle'|'sending'|'success'|'error'>('idle');
  const [message,setMessage] = useState('');
  const [lead,setLead] = useState<{id:string;timeline:string;payment:string;contact:Contact}|null>(null);
  const [started,setStarted] = useState(false);
  const startedAt = useRef(Date.now());
  const successRef = useRef<HTMLDivElement>(null);
  useEffect(()=>{
    // Child effects run before the layout's, so record this visit here too (idempotent).
    recordVisit(pageOrigin);
    const a = readAttribution();
    setUtm(a.utm);
    if (a.origin) setOrigin(a.origin);
    setAttr({originPage:a.originPage, first:a.first, last:a.last});
    // Bedrooms and purpose chosen in a tool (the Origin Hub buying power tool) arrive in the URL; only known values count.
    const q = new URLSearchParams(window.location.search);
    const urlBeds = bedValues.includes(q.get('beds') ?? '') ? q.get('beds')! : '', urlObjective = objectiveValues.includes(q.get('objective') ?? '') ? q.get('objective')! : '';
    if (urlBeds || urlObjective) setPrefill(p => ({...p, beds: urlBeds || p.beds, objective: urlObjective || p.objective, fromSearch:true}));
    // The matcher module carries every profile's data, so it loads only when the visitor arrives from a search.
    if (/[?&](needs|min|max|monthly)=/.test(window.location.search)) import('@/lib/match').then(({ criteriaToFormBudget, monthlyLabel, queryToCriteria }) => {
      const c = queryToCriteria(window.location.search);
      if (!c.min && !c.max && !c.needs.length) return;
      const [min,max] = c.min || c.max ? criteriaToFormBudget(c, budgetSteps) : [prefill.min, prefill.max];
      const wanted = needObjective.find(([need]) => c.needs.includes(need))?.[1];
      setPrefill(p => ({...p, min, max, objective: urlObjective || wanted || objective, tags:[...new Set([...c.needs, ...matchTags])], fromSearch:true, monthly: monthlyLabel(c.monthly)}));
    });
    startedAt.current = Date.now();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);
  useEffect(()=>{
    if (status !== 'success') return;
    const frame = requestAnimationFrame(()=>{
      successRef.current?.scrollIntoView({behavior:'smooth',block:'center'});
      successRef.current?.focus({preventScroll:true});
    });
    return ()=>cancelAnimationFrame(frame);
  },[status]);

  async function submit(e:React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus('sending'); setMessage('');
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    data.submitted_after_ms = String(Date.now()-startedAt.current);
    data.landing_page = window.location.pathname;
    data.budget_segment = `${data.budget_min}-${data.budget_max}`;
    const res = await fetch('/api/inquiry/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}).catch(()=>null);
    if (res?.ok) {
      const body = await res.json().catch(()=>({})) as {id?:string};
      if (body.id) setLead({id:body.id,timeline:String(data.timeline??''),payment:String(data.payment??''),contact:{name:String(data.name??''),email:String(data.email??''),phone:String(data.phone??'')}});
      event('form_submit',{intent,landing_page:window.location.pathname});
      event('request_matched_options',{intent,landing_page:window.location.pathname});
      // GA4 recommended lead event, so GA's lead reports fill; no personal data.
      event('generate_lead',{lead_source:intent,landing_page:window.location.pathname});
      setStatus('success');
    } else {
      setStatus('error');
      setMessage(res?.status===503 ? 'Inquiry delivery is temporarily unavailable. Please try again later.' : 'We could not send your request. Check your details and try again.');
    }
  }

  return <section id="inquiry" className="inquiry wrap" aria-labelledby="inquiry-title">
    <div className="inquiry-intro"><span className="eyebrow">YOUR NEXT MOVE</span><h2 id="inquiry-title">{heading??'Tell us the home you need. We match it to your budget.'}</h2><p>{description??'Home type, floor, area or building, purpose and your budget range. We match your needs with anonymized market segments and send you the options that fit.'}</p><span className="micro">No obligation. {notice} We use your details as described in our privacy notice.</span></div>
    {status==='success' ? <div ref={successRef} className="form-success" role="status" tabIndex={-1}>
      <span className="form-success-icon" aria-hidden="true">✓</span>
      <h3>Request received</h3>
      <p>Thank you. Your details have been sent successfully. We’ll be in touch about your Brickell home request.</p>
      {lead && <p className="form-ref">Your reference: <b>{lead.id}</b></p>}
      {lead && <Refine id={lead.id} timeline={lead.timeline} payment={lead.payment} intent={intent} contact={lead.contact} />}
    </div> : <form key={prefill.fromSearch ? `search-${prefill.min}-${prefill.max}-${prefill.beds}-${prefill.objective}` : 'default'} onSubmit={submit} onFocus={()=>{if(!started){setStarted(true);event('form_start',{intent,landing_page:window.location.pathname});}}} className="form-grid">
      <input type="hidden" name="lead_source" value="brickellhomesforsale.com" />
      <input type="hidden" name="landing_page" value="/" />
      <input type="hidden" name="intent" value={intent} />
      <input type="hidden" name="budget_segment" value="" />
      <input type="hidden" name="segment_code" value={segmentCode} />
      <input type="hidden" name="origin" value={origin} />
      <input type="hidden" name="origin_country" value={origin ? originCountry[origin] ?? '' : ''} />
      <input type="hidden" name="origin_page" value={attr.originPage} />
      <input type="hidden" name="first_touch" value={attr.first} />
      <input type="hidden" name="last_touch" value={attr.last} />
      <input type="hidden" name="match_tags" value={prefill.tags.join(',')} />
      <input type="hidden" name="monthly_budget" value={prefill.monthly} />
      <input type="hidden" name="profile_band" value={profileBand ? profileBand.join('-') : ''} />
      {profileBand && <p className="form-band wide">This profile: {money(String(profileBand[0]))}–{money(String(profileBand[1]))}{prefill.fromSearch && minDefault && maxDefault ? <> · Your search: {minDefault === 'any' ? 'no minimum' : money(minDefault)}–{maxDefault === 'any' ? 'no maximum' : money(maxDefault)}</> : null}</p>}
      <input type="hidden" name="submitted_after_ms" value="0" />
      {utmKeys.map(k=><input key={k} type="hidden" name={k} value={utm[k]||''}/>)}
      <div className="trap" aria-hidden="true"><label>Website <input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <label>Budget from <select name="budget_min" defaultValue={minDefault} required><option value="">Minimum</option><option value="any">No minimum</option>{budgetSteps.map(n=><option key={n} value={n}>{budgetLabel(n)}</option>)}</select></label>
      <label>Budget up to <select name="budget_max" defaultValue={maxDefault} required><option value="">Maximum</option>{budgetSteps.slice(1).map(n=><option key={n} value={n}>{budgetLabel(n)}</option>)}<option value="any">No maximum</option></select></label>
      <label>Beds <select name="beds" required defaultValue={prefill.beds}><option value="">Select bedrooms</option><option value="studio">Studio</option><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4-plus">4+</option><option value="flexible">Flexible</option></select></label>
      <label>Property type <select name="property_type" required defaultValue={propertyType}><option value="" disabled>Select property type</option><option value="studio">Studio apartment</option><option value="condo">Condo</option><option value="luxury residence">Luxury residence</option><option value="waterfront residence">Waterfront residence</option><option value="penthouse">Penthouse</option><option value="new construction">New construction</option><option value="branded residence">Branded residence</option><option value="resale">Resale</option><option value="townhouse">Townhouse</option><option value="single-family home">Single-family home</option><option value="flexible">Flexible / exploring</option></select></label>
      <label>Floor preference <select name="floor_preference" required defaultValue={floor}><option value="">Select floor</option><option value="any">Any floor</option><option value="low">Low (1–10)</option><option value="mid">Mid (11–25)</option><option value="high">High (26+)</option><option value="ground">Ground level / house</option></select></label>
      <label>Buyer objective <select name="buyer_objective" required defaultValue={prefill.objective}><option value="">Select objective</option><option value="primary-residence">Primary residence</option><option value="second-home">Second home</option><option value="investment">Investment</option><option value="relocation">Relocating to Miami</option><option value="lifestyle">Lifestyle / part of the year</option><option value="undecided">Undecided</option></select></label>
      <label>Preferred area / building <input name="preferred_area_building" defaultValue={building} maxLength={160} placeholder="Brickell Key, Echo Brickell…" /></label>
      <label>Timeline <select name="timeline" required defaultValue={timeline}><option value="">Select timeline</option><option value="0-3-months">0–3 months</option><option value="3-6-months">3–6 months</option><option value="6-12-months">6–12 months</option><option value="exploring">Exploring</option></select></label>
      <label>Payment <select name="payment" required defaultValue=""><option value="">Select payment</option><option value="cash">Cash</option><option value="mortgage">Mortgage</option><option value="undecided">Undecided</option></select></label>
      <label className="field--contact"><span>Name<b className="req" aria-hidden="true">*</b></span><input name="name" autoComplete="name" required maxLength={100} /></label>
      <label className="field--contact"><span>Email<b className="req" aria-hidden="true">*</b></span><input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
      <label className="field--contact"><span>Phone / WhatsApp<b className="req" aria-hidden="true">*</b></span><input name="phone" type="tel" autoComplete="tel" required maxLength={40} /></label>
      <fieldset className="field-choice"><legend>Are you buying from:</legend><div className="choice-pills"><label><input key={`us-${origin}`} type="radio" name="country" value="US" defaultChecked={!!origin && !isAbroad(origin)} /><span>US</span></label><label><input key={`out-${origin}`} type="radio" name="country" value="Outside the US" defaultChecked={isAbroad(origin)} /><span>Outside the US</span></label></div></fieldset>
      <label className="wide">Anything else? <textarea name="message" rows={3} maxLength={1000} defaultValue={defaultMessage} placeholder="Must-haves, preferred buildings or questions" /></label>
      <label className="consent wide"><input name="consent" type="checkbox" value="yes" required /> I agree to be contacted about my request and have read the <Link href="/privacy/">privacy notice</Link>.</label>
      <button className="button wide" type="submit" disabled={status==='sending'}>{status==='sending'?'Sending…':(submitLabel??CTA.agent)}</button>
      <p className="form-status wide" role="alert">{message}</p>
    </form>}
  </section>;
}
