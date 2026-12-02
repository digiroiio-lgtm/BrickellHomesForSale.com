'use client';

import { useState } from 'react';
import { event } from './Analytics';
import { overallMatch, prioritiesMessage, prioritiesPrefix as prefix, type LifestyleProfile } from '@/lib/lifestyle-match';

export function LifestyleMatch({profiles}:{profiles:LifestyleProfile[]}) {
  const [active,setActive] = useState(profiles[0].id);
  const profile = profiles.find(p=>p.id===active) ?? profiles[0];
  const overall = overallMatch(profile);
  const r = 52, c = 2*Math.PI*r;
  return <div className="lm-card lm-match">
    <h3 className="lm-card-title">Is Brickell right for your lifestyle?</h3>
    <fieldset className="lm-radios">
      <legend className="sr-only">Select your lifestyle profile</legend>
      {profiles.map(p=><label key={p.id}><input type="radio" name="lifestyle-profile" value={p.id} checked={p.id===active} onChange={()=>{setActive(p.id);event('lifestyle_profile_select',{profile:p.id});}} /><span>{p.label}</span></label>)}
    </fieldset>
    <div className="lm-result" aria-live="polite">
      <div className="lm-ring">
        <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r={r} className="lm-ring-bg" /><circle cx="60" cy="60" r={r} className="lm-ring-fg" strokeDasharray={c} strokeDashoffset={c*(1-overall/100)} /></svg>
        <div><b>{overall}%</b><small>Lifestyle Match</small></div>
      </div>
      <div><h4>{profile.verdict}</h4><p>Based on your selected lifestyle profile.</p></div>
    </div>
    <ul className="lm-scores">
      {profile.scores.map(s=><li key={s.label}>
        <div><span>{s.label}</span><b>{s.value}/100</b></div>
        <div className="lm-bar" aria-hidden="true"><i style={{width:`${s.value}%`}} /></div>
      </li>)}
    </ul>
    <p className="micro">Interactive product demonstration. Scores are illustrative, not measured neighbourhood ratings.</p>
  </div>;
}

export function LifestylePriorities({options,initial}:{options:string[];initial:string[]}) {
  const [selected,setSelected] = useState<string[]>(initial);
  function toggle(item:string) {
    const next = selected.includes(item) ? selected.filter(x=>x!==item) : options.filter(o=>o===item||selected.includes(o));
    setSelected(next);
    // Keep the inquiry message in sync without remounting the form (so typed details are not lost).
    const field = document.querySelector<HTMLTextAreaElement>('#inquiry textarea[name="message"]');
    if (field) {
      const rest = field.value.split('\n').filter(line=>!line.startsWith(prefix)).join('\n').trim();
      field.value = [prioritiesMessage(next),rest].filter(Boolean).join('\n');
    }
    event('lifestyle_priority_toggle',{priority:item,selected:String(next.includes(item))});
  }
  return <ul className="lm-checks">
    {options.map(o=><li key={o}><label><input type="checkbox" checked={selected.includes(o)} onChange={()=>toggle(o)} /><span>{o}</span></label></li>)}
  </ul>;
}
