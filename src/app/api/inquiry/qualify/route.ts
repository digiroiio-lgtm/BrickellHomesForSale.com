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
  const { website, id, buying_stage, financing, timeline, payment } = parsed.data;
  if (website) return NextResponse.json({ ok: true });
  if (!buying_stage && !financing) return NextResponse.json({ error: 'Nothing to update' }, { status: 400 });
  const ok = await deliver({ id, _subject: `Lead update ${id}`, update: 'post-submission qualification', received_at: new Date().toISOString(), buying_stage: buying_stage ?? '', financing: payment === 'mortgage' ? financing ?? '' : '', readiness_score: readiness({ timeline, payment, financing, stage: buying_stage }) });
  if (!ok) return NextResponse.json({ error: 'Update delivery unavailable' }, { status: 503 });
  return NextResponse.json({ ok: true });
}
