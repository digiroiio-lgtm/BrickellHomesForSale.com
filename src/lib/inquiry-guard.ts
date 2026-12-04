import { NextRequest, NextResponse } from 'next/server';

// Shared request checks for the inquiry endpoints: same-origin, a best-effort per-instance rate limit and a size cap.
export function guard(req: NextRequest, attempts: Map<string, { count: number; until: number }>, max = 5): NextResponse | null {
  const origin = req.headers.get('origin');
  // Proxy hosts can differ from Next's internal req.nextUrl.origin; compare the browser origin to the public Host header.
  if (origin) {
    let sameHost = false;
    try { sameHost = new URL(origin).host === req.headers.get('host'); } catch { /* malformed origin */ }
    if (!sameHost) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  }
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const now = Date.now();
  const record = attempts.get(ip);
  if (record && record.until > now && record.count >= max) return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  attempts.set(ip, record && record.until > now ? { count: record.count + 1, until: record.until } : { count: 1, until: now + 15 * 60_000 });
  if (Number(req.headers.get('content-length')) > 12_000) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  return null;
}

export async function deliver(payload: object) {
  try {
    const response = await fetch('https://formspree.io/f/moevrvak', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload), signal: AbortSignal.timeout(8000), cache: 'no-store' });
    return response.ok;
  } catch { return false; }
}
