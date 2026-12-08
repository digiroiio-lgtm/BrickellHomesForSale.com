import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { deliver, guard } from '@/lib/inquiry-guard';
import { origins, originCountry } from '@/lib/origins';
import { buyerIntentId, payments, readiness, timelines } from '@/lib/readiness';

export const runtime = 'nodejs';
const choice = (values: readonly [string,...string[]]) => z.enum(values);
const schema = z.object({
  budget_min: choice(['any','300000','500000','750000','1000000','1500000','2000000','3000000','5000000','10000000']),
  budget_max: choice(['any','300000','500000','750000','1000000','1500000','2000000','3000000','5000000','10000000']),
  floor_preference: choice(['any','low','mid','high','ground']),
  match_tags: z.string().regex(/^[a-z0-9,-]*$/).max(300).default(''),
  monthly_budget: z.string().max(30).default(''),
  profile_band: z.string().regex(/^(\d{5,9}-\d{5,9})?$/).max(30).default(''),
  segment_code: z.string().regex(/^((BHK-[A-Z]{2,5}-(ST|\d{1,2}B)\d{1,2}-(LOW|MID|HIGH|GRD)-\d{3,5})|(BHM-\d{2,3}))?$/).max(40).default(''),
  beds: choice(['studio','1','2','3','4-plus','flexible']),
  property_type: choice(['condo','luxury residence','waterfront residence','penthouse','new construction','branded residence','resale','studio','townhouse','single-family home','flexible']),
  buyer_objective: choice(['primary-residence','second-home','investment','relocation','lifestyle','undecided']),
  preferred_area_building: z.string().trim().max(160).default(''),
  timeline: z.enum(timelines),
  payment: z.enum(payments),
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().min(7).max(40).regex(/^[+()\d\s.\-]+$/),
  country: z.enum(['US', 'Outside the US', '']).default(''), // optional radio: empty when not chosen
  // Origin Hub attribution: where the buyer is buying from (page or ?origin= link), and first/last touch.
  origin: z.string().max(40).refine(v => v === '' || origins.includes(v)).default(''),
  origin_country: z.string().max(60).refine(v => v === '' || Object.values(originCountry).includes(v)).default(''),
  origin_page: z.string().regex(/^(\/[a-z0-9\-/]*)?$/).max(200).default(''),
  first_touch: z.string().regex(/^[^<>]*$/).max(400).default(''),
  last_touch: z.string().regex(/^[^<>]*$/).max(400).default(''),
  message: z.string().trim().max(1000).default(''),
  consent: z.literal('yes'),
  website: z.string().max(100).default(''),
  submitted_after_ms: z.coerce.number().min(0).max(86400000),
  lead_source: z.literal('brickellhomesforsale.com'),
  landing_page: z.string().regex(/^\/[a-z0-9\-/]*$/).max(200),
  intent: z.string().regex(/^[a-z0-9-]+$/).max(60),
  budget_segment: z.string().max(40).default(''),
  utm_source: z.string().max(200).default(''),
  utm_medium: z.string().max(200).default(''),
  utm_campaign: z.string().max(200).default(''),
  utm_term: z.string().max(200).default(''),
  utm_content: z.string().max(200).default('')
}).strict();

type Lead = Omit<z.infer<typeof schema>, 'website' | 'submitted_after_ms'>;
const money = (v: string) => v === 'any' ? 'any' : Number(v) >= 1_000_000 ? `$${+(Number(v) / 1_000_000).toFixed(2)}M` : `$${Math.round(Number(v) / 1000)}K`;
const clean = (o: Record<string, string>) => Object.fromEntries(Object.entries(o).filter(([, v]) => v && v.trim()));
function leadEmail(id: string, l: Lead) {
  const summary = [
    `Budget ${money(l.budget_min)}–${money(l.budget_max)}`, l.monthly_budget && `monthly ${l.monthly_budget}`,
    `${l.property_type}, ${l.beds === 'studio' ? 'studio' : `${l.beds} bed`}, floor ${l.floor_preference}`,
    l.preferred_area_building && `area ${l.preferred_area_building}`, `timeline ${l.timeline}`, `payment ${l.payment}`, `purpose ${l.buyer_objective}`
  ].filter(Boolean).join('; ');
  const source = [l.utm_source, l.utm_medium, l.utm_campaign].filter(Boolean).join(' / ');
  return clean({
    _subject: `New buyer request ${id}`, _replyto: l.email,
    name: l.name, email: l.email, phone: l.phone, country: l.country,
    id, summary, message: l.message,
    readiness_initial: String(readiness({ timeline: l.timeline, payment: l.payment })),
    profile: [l.segment_code, l.profile_band].filter(Boolean).join(' '), needs: l.match_tags.replaceAll(',', ', '),
    buying_from: [l.origin_country, l.origin_page].filter(Boolean).join(' via '),
    page: `${l.landing_page} (${l.intent})`, source,
    first_touch: l.first_touch.split('|').filter(Boolean).join(' · '), last_touch: l.last_touch.split('|').filter(Boolean).join(' · '),
    received_at: new Date().toISOString()
  });
}

// Best-effort per-instance limit. Place an edge/WAF limit in front for production scale.
const attempts = new Map<string,{count:number;until:number}>();
export async function POST(req: NextRequest) {
  const blocked = guard(req, attempts);
  if (blocked) return blocked;
  let raw:unknown;
  try { raw=await req.json(); }
  catch { return NextResponse.json({error:'Invalid request'},{status:400}); }
  const parsed=schema.safeParse(raw);
  if (!parsed.success) return NextResponse.json({error:'Invalid fields'},{status:400});
  const { website, submitted_after_ms, ...lead } = parsed.data;
  if (lead.budget_min!=='any' && lead.budget_max!=='any' && Number(lead.budget_min)>=Number(lead.budget_max)) return NextResponse.json({error:'Invalid budget range'},{status:400});
  // Accept bot traps without revealing which rule fired. Never forward spam.
  if (website) return NextResponse.json({ok:true});
  if (submitted_after_ms<1200) return NextResponse.json({error:'Please retry your inquiry'},{status:400});
  const id = buyerIntentId();
  // The readiness score goes to the advisor only; the browser gets the reference ID and nothing else.
  // A short, contact-form-shaped email: contact first, one summary line, no empty fields. The long 35-field payload was
  // accepted by Formspree but never emailed (most likely its spam filter), so only the follow-up update arrived.
  const ok = await deliver(leadEmail(id, lead));
  if (!ok) return NextResponse.json({error:'Inquiry delivery unavailable'},{status:503});
  return NextResponse.json({ok:true,id},{status:201});
}
