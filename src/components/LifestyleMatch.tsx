'use client';

import { useState } from 'react';
import { event } from './Analytics';
import { prioritiesMessage, prioritiesPrefix as prefix, type LifestyleProfile } from '@/lib/lifestyle-match';

export function LifestyleMatch({profiles}:{profiles:LifestyleProfile[]}) {
  const [active,setActive] = useState(profiles[0].id);
  const profile = profiles.find(p=>p.id===active) ?? profiles[0];
  return <div className="lm-match">
    <div className="lm-toggle" role="group" aria-label="Select your lifestyle profile">
      {profiles.map(p=><button key={p.id} type="button" aria-pressed={p.id===active} onClick={()=>{setActive(p.id);event('lifestyle_profile_select',{profile:p.id});}}>{p.label}</button>)}
    </div>
    <div className="lm-result" aria-live="polite">
      <span className="eyebrow">YOUR RESULT</span>
      <h3>{profile.verdict}</h3>
      <p>Based on your selected lifestyle profile.</p>
      <ul className="lm-scores">
        {profile.scores.map(s=><li key={s.label}>
          <div><span>{s.label}</span><b>{s.value}/100</b></div>
          <div className="lm-bar" aria-hidden="true"><i style={{width:`${s.value}%`}} /></div>
        </li>)}
      </ul>
      <p className="micro">Interactive product demonstration. Scores are illustrative, not measured neighbourhood ratings.</p>
    </div>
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
  return <div className="lm-chips" role="group" aria-label="Lifestyle priorities">
    {options.map(o=><button key={o} type="button" aria-pressed={selected.includes(o)} onClick={()=>toggle(o)}>{selected.includes(o)?'✓ ':''}{o}</button>)}
  </div>;
}
