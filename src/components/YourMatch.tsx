'use client';

import { useEffect, useState } from 'react';
import type { Match } from '@/lib/match';

// Shows the visitor's personal match for this profile when they arrive from the matcher
// (needs/budget in the URL), next to — and clearly distinct from — the Profile Score.
// The matcher and profile data load only in that case, so ordinary profile views do not download them.
export function YourMatch({ code }: { code: string }) {
  const [m, setM] = useState<Match | null>(null);
  const [needs, setNeeds] = useState<string[]>([]);
  const [legend, setLegend] = useState('');
  useEffect(() => {
    if (!/[?&](needs|min|max)=/.test(window.location.search)) return;
    let live = true;
    Promise.all([import('@/lib/market-examples'), import('@/lib/match'), import('@/lib/tags')]).then(([{ marketExamples }, { matchProfile, queryToCriteria, scoreLegend }, { tagBySlug }]) => {
      const c = queryToCriteria(window.location.search);
      const x = marketExamples.find(e => e.code === code);
      if (!live || !x || (!c.needs.length && !c.min && !c.max)) return;
      setNeeds(c.needs.map(n => tagBySlug(n)?.need ?? n));
      setLegend(scoreLegend);
      setM(matchProfile(x, c));
    });
    return () => { live = false; };
  }, [code]);
  if (!m) return null;
  return <section className="lm-card your-match" aria-labelledby="your-match-heading">
    <span className="eyebrow">YOUR SEARCH</span>
    <h2 id="your-match-heading">Your match: {m.score}%</h2>
    <p>{m.reasons.join(' · ')}{needs.length ? ` · Your needs: ${needs.join('; ')}` : ''}</p>
    <p className="micro">{legend}</p>
  </section>;
}
