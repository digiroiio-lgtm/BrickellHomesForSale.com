import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { deliver, guard } from '@/lib/inquiry-guard';
import { buyerIntentIdPattern, buyingStages, financingSteps, payments, readiness, timelines } from '@/lib/readiness';

export const runtime = 'nodejs';
// Optional follow-up after a request: enriches the same lead (same BHI reference) instead of creating a new one.
const schema = z.object({
  id: z.string().regex(buyerIntentIdPattern),
  buying_stage: z.enum(buyingStages).optional(),
  financing: z.enum(financingSteps).optional(),
  timeline: z.enum(timelines).optional(),
  payment: z.enum(payments).optional(),
  // Contact details repeated from the first request so this email alone is enough to reach the buyer.
  name: z.string().trim().min(2).max(100).optional(),
  email: z.string().trim().email().max(254).optional(),
  phone: z.string().trim().min(7).max(40).regex(/^[+()\d\s.\-]+$/).optional(),
  website: z.string().max(100).default('')
}).strict();

const attempts = new Map<string,{count:number;until:number}>();
export async function POST(req: NextRequest) {
  const blocked = guard(req, attempts);
  if (blocked) return blocked;
  let raw: unknown;
  try { raw = await req.json(); } catch { return NextResponse.json({ error: 'Invalid request' }, { status: 400 }); }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid fields' }, { status: 400 });
  const { website, id, buying_stage, financing, timeline, payment, name, email, phone } = parsed.data;
  if (website) return NextResponse.json({ ok: true });
  // Sent on "Refine" and on "Skip": either way the advisor gets one more email with the buyer's contact details.
  const contact = Object.fromEntries(Object.entries({ _replyto: email, name, email, phone }).filter(([, v]) => v));
  const ok = await deliver({ _subject: `Lead update ${id}`, ...contact, id, update: 'post-submission qualification', buying_stage: buying_stage ?? 'skipped', financing: payment === 'mortgage' ? financing ?? 'skipped' : 'not needed (cash)', readiness_score: readiness({ timeline, payment, financing, stage: buying_stage }), received_at: new Date().toISOString() });
  if (!ok) return NextResponse.json({ error: 'Update delivery unavailable' }, { status: 503 });
  return NextResponse.json({ ok: true });
}
