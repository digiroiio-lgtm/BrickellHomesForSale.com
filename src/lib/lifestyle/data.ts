// Reads the generated proximity data (src/data/proximity.json, built monthly by scripts/build-proximity.cjs)
// and assembles the Lifestyle & Proximity cards for a neighbourhood or a home profile.
import raw from '@/data/proximity.json';
import { areaZones, zoneByKey } from '../area-anchors';
import type { AreaKey } from '../market-segments';
import { featuredCards, lifestyleCategories } from './categories';
import { categoryStats, classify, featuredScore, featuredStats, meanScore, showOnProfile, type CardStats, type Classification, type ZoneData } from './score';

type ProximityFile = { generated_at: string | null; method: string; attribution: string; sources: Record<string, string>; zones: Record<string, ZoneData> };
export const proximity = raw as unknown as ProximityFile;

export const proximityDate = () => proximity.generated_at
  ? new Date(`${proximity.generated_at}T00:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
  : '';

export type ReferencePoint = { key: string; name: string; lat: number; lon: number };
export type Card = {
  id: string; label: string; icon: string; image: string; description: string;
  score: number; classification: Classification; stats: CardStats; note?: string; priority: number;
};
export type Reach = { points: ReferencePoint[]; cards: Card[]; zoneLevel: boolean };

const zonesFor = (keys: string[]) => keys.map(k => proximity.zones?.[k]).filter((z): z is ZoneData => !!z);

function categoryCards(zones: ZoneData[], ids?: string[]): Card[] {
  return lifestyleCategories.filter(c => !ids || ids.includes(c.id)).flatMap(c => {
    const score = meanScore(c, zones), stats = categoryStats(c, zones);
    return score == null || !stats ? [] : [{ id: c.id, label: c.label, icon: c.icon, image: c.id, description: c.description, score, classification: classify(score), stats, note: c.note, priority: c.priority }];
  });
}

// Neighbourhood page: 8 featured composite cards + the other categories (for "More lifestyle factors").
export function areaLifestyle(area: AreaKey): (Reach & { featured: Card[]; more: Card[] }) | null {
  if (!proximity.generated_at) return null;
  const pts = areaZones[area] ?? [];
  const zones = zonesFor(pts.map(p => p.key));
  if (!zones.length) return null;
  const featured: Card[] = featuredCards.flatMap(f => {
    const score = featuredScore(f.id, zones), stats = featuredStats(f.id, zones);
    return score == null || !stats ? [] : [{ id: f.id, label: f.label, icon: f.icon, image: f.image, description: f.description, score, classification: classify(score), stats, priority: 100 }];
  });
  const primaries = new Set(featuredCards.map(f => f.parts[0][0]));
  const more = categoryCards(zones).filter(c => !primaries.has(c.id)).sort((a, b) => b.priority - a.priority);
  return { points: pts, cards: [...featured, ...more], featured, more, zoneLevel: false };
}

// Profile page: every category scored from the profile's reference point (or all of its area's points
// when the profile has no zone), keeping only scores above 80, highest first.
export function profileLifestyle(area: AreaKey, zone?: string): Reach | null {
  if (!proximity.generated_at) return null;
  const z = zone ? zoneByKey(zone) : undefined;
  const pts = z && z.area === area ? [z] : areaZones[area] ?? [];
  const zones = zonesFor(pts.map(p => p.key));
  if (!zones.length) return null;
  const cards = categoryCards(zones).filter(c => showOnProfile(c.score)).sort((a, b) => b.score - a.score || b.priority - a.priority);
  return { points: pts, cards, zoneLevel: !!(z && z.area === area) };
}
