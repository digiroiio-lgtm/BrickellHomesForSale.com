// Circular score out of 100 (reuses the .lm-ring styles).
export function ScoreRing({ value, caption }: { value: number; caption: string }) {
  const r = 52, c = 2 * Math.PI * r;
  return <div className="lm-ring" role="img" aria-label={`${caption}: ${value} out of 100`}>
    <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r={r} className="lm-ring-bg" /><circle cx="60" cy="60" r={r} className="lm-ring-fg" strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} /></svg>
    <div aria-hidden="true"><b>{value}</b><small>{caption}</small></div>
  </div>;
}
