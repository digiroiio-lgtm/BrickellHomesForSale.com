'use client';

import { useEffect, useState } from 'react';
import type { Match } from '@/lib/match';

// "Your match" tile, shown beside the Profile Score tile when the visitor arrives from the matcher (needs or budget
// in the URL), so the two numbers read as two different things about the same profile.
// The matcher and profile data load only in that case, so ordinary profile views do not download them.
export function YourMatch({ code }: { code: string }) {
  const [m, setM] = useState<Match | null>(null);
  useEffect(() => {
    if (!/[?&](needs|min|max)=/.test(window.location.search)) return;
    let live = true;
    Promise.all([import('@/lib/market-examples'), import('@/lib/match')]).then(([{ marketExamples }, { matchProfile, queryToCriteria }]) => {
      const c = queryToCriteria(window.location.search);
      const x = marketExamples.find(e => e.code === code);
      if (!live || !x || (!c.needs.length && !c.min && !c.max)) return;
      setM(matchProfile(x, c));
    });
    return () => { live = false; };
  }, [code]);
  if (!m) return null;
  return <div className="pf-score-tile pf-score-match">
    <span className="pf-score-num">{m.score}%</span>
    <span className="pf-score-name">Your match</span>
    <span className="pf-score-note">Fit to the needs and budget you chose: {m.reasons.join(' · ')}</span>
  </div>;
}
