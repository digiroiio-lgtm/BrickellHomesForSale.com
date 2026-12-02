'use client';

import { useEffect, useState } from 'react';
import { marketExamples } from '@/lib/market-examples';
import { matchProfile, queryToCriteria, scoreLegend, type Match } from '@/lib/match';
import { tagBySlug } from '@/lib/tags';

// Shows the visitor's personal match for this profile when they arrive from the matcher
// (needs/budget in the URL), next to — and clearly distinct from — the Profile Score.
export function YourMatch({ code }: { code: string }) {
  const [m, setM] = useState<Match | null>(null);
  const [needs, setNeeds] = useState<string[]>([]);
  useEffect(() => {
    const c = queryToCriteria(window.location.search);
    const x = marketExamples.find(e => e.code === code);
    if (!x || (!c.needs.length && !c.min && !c.max)) return;
    setNeeds(c.needs.map(n => tagBySlug(n)?.need ?? n));
    setM(matchProfile(x, c));
  }, [code]);
  if (!m) return null;
  return <section className="lm-card your-match" aria-labelledby="your-match-heading">
    <span className="eyebrow">YOUR SEARCH</span>
    <h2 id="your-match-heading">Your match: {m.score}%</h2>
    <p>{m.reasons.join(' · ')}{needs.length ? ` · Your needs: ${needs.join('; ')}` : ''}</p>
    <p className="micro">{scoreLegend}</p>
  </section>;
}
