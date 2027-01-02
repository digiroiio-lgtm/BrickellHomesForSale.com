import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { deliver, guard } from '@/lib/inquiry-guard';
import { buyerIntentId } from '@/lib/readiness';

export const runtime = 'nodejs';
// The short "send me matching homes privately" request: an email (phone optional) and a budget, nothing else.
const budgets = ['any', '300000', '500000', '750000', '1000000', '1500000', '2000000', '3000000', '5000000', '10000000'] as const;
const schema = z.object({
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(40).regex(/^([+()\d\s.-]{7,40})?$/).default(''),
  budget_max: z.enum(budgets).default('any'),
  segment_code: z.string().regex(/^((BHK-[A-Z]{2,5}-(ST|\d{1,2}B)\d{1,2}-(LOW|MID|HIGH|GRD)-\d{3,5})|(BHM-\d{2,3}))?$/).max(40).default(''),
  first_touch: z.string().regex(/^[^<>]*$/).max(400).default(''),
  last_touch: z.string().regex(/^[^<>]*$/).max(400).default(''),
  consent: z.literal('yes'),
  website: z.string().max(100).default(''),
  submitted_after_ms: z.coerce.number().min(0).max(86400000),
  lead_source: z.literal('brickellhomesforsale.com'),
  landing_page: z.string().regex(/^\/[a-z0-9\-/]*$/).max(200),
  intent: z.string().regex(/^[a-z0-9-]+$/).max(60)
}).strict();

const money = (v: string) => v === 'any' ? 'no maximum' : Number(v) >= 1_000_000 ? `up to $${+(Number(v) / 1_000_000).toFixed(2)}M` : `up to $${Math.round(Number(v) / 1000)}K`;
const attempts = new Map<string, { count: number; until: number }>();

export async function POST(req: NextRequest) {
  const blocked = guard(req, attempts);
  if (blocked) return blocked;
  let raw: unknown;
  try { raw = await req.json(); } catch { return NextResponse.json({ error: 'Invalid request' }, { status: 400 }); }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid fields' }, { status: 400 });
  const { website, submitted_after_ms, ...l } = parsed.data;
  // Bot traps are accepted silently and never forwarded.
  if (website) return NextResponse.json({ ok: true });
  if (submitted_after_ms < 1200) return NextResponse.json({ error: 'Please retry your request' }, { status: 400 });
  const id = buyerIntentId();
  const payload = {
    _subject: `Quick buyer request ${id}`, _replyto: l.email,
    email: l.email, phone: l.phone, id,
    summary: `Send matching homes privately; budget ${money(l.budget_max)}${l.segment_code ? `; segment ${l.segment_code}` : ''}`,
    page: `${l.landing_page} (${l.intent})`,
    first_touch: l.first_touch.split('|').filter(Boolean).join(' · '), last_touch: l.last_touch.split('|').filter(Boolean).join(' · '),
    received_at: new Date().toISOString()
  };
  const ok = await deliver(Object.fromEntries(Object.entries(payload).filter(([, v]) => v)));
  if (!ok) return NextResponse.json({ error: 'Request delivery unavailable' }, { status: 503 });
  return NextResponse.json({ ok: true, id }, { status: 201 });
}
