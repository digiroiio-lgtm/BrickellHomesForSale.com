// Neighbourhoods grouped by where they sit, for compact browse menus. Areas not listed fall into "Elsewhere".
import type { AreaKey } from './market-segments';

export const areaRegions: { label: string; areas: AreaKey[] }[] = [
  { label: 'Brickell', areas: ['core', 'bay', 'south', 'river', 'west', 'key', 'roads'] },
  { label: 'Downtown & north', areas: ['downtown', 'edgewater', 'midtown', 'wynwood', 'ues', 'shores'] },
  { label: 'Beaches & islands', areas: ['beach', 'sobe', 'venetian', 'fisher', 'surfside', 'balharbour', 'sunny', 'keyb'] },
  { label: 'North & Broward', areas: ['aventura', 'nmb', 'hallandale', 'hollywood'] },
  { label: 'South & west', areas: ['gables', 'grove', 'doral', 'lakes'] }
];

export function groupAreas(list: AreaKey[]) {
  const placed = new Set(areaRegions.flatMap(r => r.areas));
  const groups = areaRegions.map(r => ({ label: r.label, areas: r.areas.filter(a => list.includes(a)) }));
  const rest = list.filter(a => !placed.has(a));
  return [...groups, ...(rest.length ? [{ label: 'Elsewhere', areas: rest }] : [])].filter(g => g.areas.length);
}
