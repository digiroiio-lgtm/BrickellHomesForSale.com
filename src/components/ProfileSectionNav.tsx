import { ProfileSectionNavClient } from './ProfileSectionNavClient';

// Quick links to the sections of a home-profile page. Server-rendered anchors (work without JavaScript); the client
// island only sends analytics. Only sections that exist on the page are passed in.
export function ProfileSectionNav({ code, area, items }: { code: string; area: string; items: [string, string][] }) {
  return <nav className="pf-nav" id="pf-nav" aria-label="Explore this profile">
    <div className="wrap"><ul>
      {items.map(([id, label]) => <li key={id}><a href={`#${id}`} data-section={id} className={id === 'lifestyle-proximity' ? 'pf-nav-life' : undefined}>{label}</a></li>)}
    </ul></div>
    <ProfileSectionNavClient code={code} area={area} ids={items.map(([id]) => id)} />
  </nav>;
}
