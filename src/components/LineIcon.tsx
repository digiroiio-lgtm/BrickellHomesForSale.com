// Thin-line, single-colour icon set for needs and buying signals.
// One grid (24×24), one stroke width (1.6), round caps/joins, colour from `currentColor`.
const paths: Record<string, React.ReactNode> = {
  key: <><circle cx="8" cy="15" r="4" /><path d="M10.8 12.2 20 3M16.5 6.5l2.2 2.2M14 9l2 2" /></>,
  family: <><path d="M3 11.5 12 4l9 7.5" /><path d="M5 10v10h14V10" /><circle cx="9.5" cy="12.5" r="1.6" /><circle cx="14.5" cy="12.5" r="1.6" /><path d="M7.2 20v-2.2a2.3 2.3 0 0 1 4.6 0V20M12.2 20v-2.2a2.3 2.3 0 0 1 4.6 0V20" /></>,
  chart: <><path d="M4 20h16" /><path d="M6.5 17v-3M10.5 17v-5M14.5 17v-4M18.5 17v-7" /><path d="m5 10 5-4 4 3 6-5" /><path d="M17 4h3v3" /></>,
  sunHome: <><path d="M2.5 13.5 9.5 8l7 5.5" /><path d="M4.5 12.5V20h10v-7.5" /><path d="M8 20v-3.5h3V20" /><circle cx="19" cy="6" r="2" /><path d="M19 2.2v1M19 8.8v1M15.2 6h1M21.8 6h1" /></>,
  steps: <><path d="M8 3.5c-1.6 0-2.8 1.8-2.8 4.3S6.1 12.5 8 12.5s2.8-2.2 2.8-4.7S9.6 3.5 8 3.5Z" /><path d="M6.2 15h3.6v1.8a1.8 1.8 0 0 1-3.6 0Z" /><path d="M16 7.5c1.6 0 2.8 1.8 2.8 4.3s-.9 4.7-2.8 4.7-2.8-2.2-2.8-4.7 1.2-4.3 2.8-4.3Z" /><path d="M14.2 19h3.6v.7a1.8 1.8 0 0 1-3.6 0Z" /></>,
  waves: <><path d="M3 8.5c2-1.6 4-1.6 6 0s4 1.6 6 0 4-1.6 6 0" /><path d="M3 13c2-1.6 4-1.6 6 0s4 1.6 6 0 4-1.6 6 0" /><path d="M3 17.5c2-1.6 4-1.6 6 0s4 1.6 6 0 4-1.6 6 0" /></>,
  towers: <><path d="M2.5 21h19" /><path d="M4.5 21V10h4.5v11M9 21V3.5h6V21M15 21v-8.5h4.5V21" /><path d="M11.5 7.5h1M11.5 11h1M11.5 14.5h1" /></>,
  houseTree: <><path d="M2 12.5 8.5 7l6.5 5.5" /><path d="M4 11.5V20h9v-8.5" /><path d="M7.2 20v-3.5h2.6V20" /><circle cx="18.5" cy="10.5" r="3" /><path d="M18.5 13.5V20M16.5 20h4" /></>,
  crane: <><path d="M5.5 21V4h2v17M3 21h7" /><path d="M6.5 4H21L6.5 9" /><path d="M17.5 4v5" /><path d="M16 9h3v3h-3z" /></>,
  umbrella: <><path d="M3 12a9 9 0 0 1 18 0Z" /><path d="M12 12v6.5a2 2 0 0 1-4 0" /><path d="M12 3v.5" /></>,
  tree: <><path d="M12 21v-8" /><path d="m12 15-2.5-2.5M12 17l2.5-2.5" /><path d="M6.5 10a5.5 5.5 0 1 1 11 0c0 2.6-2.3 4-5.5 4s-5.5-1.4-5.5-4Z" /></>,
  palette: <><path d="M12 3.5a8.5 8.5 0 1 0 0 17c1 0 1.5-.7 1.5-1.4 0-1.1-1-1.4-1-2.4 0-.8.7-1.4 1.5-1.4h2.2a4.8 4.8 0 0 0 4.8-4.8c0-3.9-4-7-9-7Z" /><circle cx="7.5" cy="11" r="1" /><circle cx="10" cy="7.5" r="1" /><circle cx="14.5" cy="7.5" r="1" /></>,
  coin: <><circle cx="12" cy="12" r="8.5" /><path d="M14.8 9.6c-.5-.9-1.5-1.4-2.8-1.4-1.6 0-2.8.8-2.8 1.9s1.2 1.6 2.8 1.9 2.8.8 2.8 1.9-1.2 1.9-2.8 1.9c-1.3 0-2.3-.5-2.8-1.4M12 6.6v1.6M12 15.8v1.6" /></>,
  sparkle: <><path d="m11 3.5 1.7 4.8L17.5 10l-4.8 1.7L11 16.5l-1.7-4.8L4.5 10l4.8-1.7Z" /><path d="m18.5 14.5.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7Z" /></>,
  diamond: <><path d="M6.5 4h11l3.5 5-9 11L3 9Z" /><path d="M3 9h18M9 4l3 5 3-5M8.2 9 12 20l3.8-11" /></>,
  penthouse: <><path d="M3 21h18" /><path d="M5.5 21V9h13v12" /><path d="M8.5 9V5.5h7V9" /><path d="M9 12.5h2M13 12.5h2M9 16h2M13 16h2" /></>,
  bell: <><path d="M3.5 18.5h17" /><path d="M5.5 18.5a6.5 6.5 0 0 1 13 0" /><path d="M12 12V10.5M10.5 10.5h3" /><path d="M3 21h18" /></>,
  tag: <><path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1 1 0 0 1 0 1.4l-7.3 7.3a1 1 0 0 1-1.4 0Z" /><circle cx="8" cy="8" r="1.5" /></>,
  arrows: <><path d="M4 8.5h14l-3.5-3.5" /><path d="M20 15.5H6l3.5 3.5" /></>,
  plus: <><circle cx="12" cy="12" r="8.5" /><path d="M12 8v8M8 12h8" /></>,
  briefcase: <><rect x="3.5" y="7.5" width="17" height="12" rx="1.5" /><path d="M9 7.5V5.5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3.5 12.5h17M11 12.5v1.5h2v-1.5" /></>,
  pool: <><path d="M8 15V5a2 2 0 0 1 4 0M14 15V5a2 2 0 0 1 4 0M8 8h6M8 11.5h6" /><path d="M3 18c2-1.4 4-1.4 6 0s4 1.4 6 0 4-1.4 6 0" /></>,
  newHome: <><path d="M3 11.5 12 4l9 7.5" /><path d="M5 10v10h14V10" /><path d="m9 14.5 2.2 2.2 4-4" /></>,
  car: <><path d="M4.5 16.5V12l2-5h11l2 5v4.5" /><path d="M3.5 12h17M4.5 16.5h15" /><circle cx="7.5" cy="16.5" r="1.8" /><circle cx="16.5" cy="16.5" r="1.8" /></>,
  paw: <><circle cx="7" cy="10" r="1.6" /><circle cx="10.5" cy="6.5" r="1.6" /><circle cx="14.5" cy="6.5" r="1.6" /><circle cx="18" cy="10" r="1.6" /><path d="M12.5 11c-2.6 0-5 3.2-5 5.6 0 1.6 1.2 2.4 2.6 2.4 1 0 1.6-.6 2.4-.6s1.4.6 2.4.6c1.4 0 2.6-.8 2.6-2.4 0-2.4-2.4-5.6-5-5.6Z" /></>,
  calendar: <><rect x="3.5" y="5" width="17" height="15" rx="1.5" /><path d="M3.5 9.5h17M8 3.5v3M16 3.5v3" /><path d="m9 14.5 2 2 4-4" /></>,
  box: <><path d="M3.5 7.8 12 3.5l8.5 4.3v8.4L12 20.5l-8.5-4.3Z" /><path d="M3.5 7.8 12 12l8.5-4.2M12 12v8.5" /></>
};

export function LineIcon({ name, size = 20 }: { name: string; size?: number }) {
  return <svg className="line-icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{paths[name] ?? paths.plus}</svg>;
}
