// Reads the generated proximity data (src/data/proximity.json, built monthly by scripts/build-proximity.cjs)
// and assembles the Lifestyle & Proximity cards for a neighbourhood or a home profile.
import raw from '../../data/proximity.json';
import { areaZones, zoneByKey } from '../area-anchors';
import type { AreaKey } from '../market-segments';
import { featuredCards, lifestyleCategories, wellnessCards, type LifestyleCategory } from './categories';
import { categoryStats, classify, featuredScore, featuredStats, inputs, meanScore, showOnProfile, type CardStats, type Classification, type ZoneData } from './score';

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

function categoryCards(zones: ZoneData[], ids?: string[], list: LifestyleCategory[] = lifestyleCategories): Card[] {
  return list.filter(c => !ids || ids.includes(c.id)).flatMap(c => {
    const score = meanScore(c, zones), stats = categoryStats(c, zones);
    return score == null || !stats ? [] : [{ id: c.id, label: c.label, icon: c.icon, image: c.id, description: c.description, score, classification: classify(score), stats, note: c.note, priority: c.priority }];
  });
}

// Wellness group: only kinds of place with at least one within a 15-min walk of a reference point.
const walkable = (c: LifestyleCategory, zones: ZoneData[]) => zones.some(z => (inputs(c, z)?.counts[2] ?? 0) > 0);
export const wellnessGroup = (zones: ZoneData[]): Card[] =>
  categoryCards(zones, undefined, wellnessCards.filter(c => walkable(c, zones))).sort((a, b) => b.score - a.score || b.priority - a.priority);

/** Scores above 80 for a home profile (its reference point, or its area's points), by card id. Build-time only:
 * scripts/build-lifestyle-profiles.cjs writes them to src/data/lifestyle-profiles.json for tags and the matcher. */
export function profileScores(area: AreaKey, zone?: string): Record<string, number> | null {
  if (!proximity.generated_at) return null;
  const z = zone ? zoneByKey(zone) : undefined;
  const zones = zonesFor((z && z.area === area ? [z] : areaZones[area] ?? []).map(p => p.key));
  if (!zones.length) return null;
  const out: Record<string, number> = {};
  for (const c of [...lifestyleCategories, ...wellnessCards]) {
    const v = meanScore(c, zones);
    if (showOnProfile(v)) out[c.id] = v;
  }
  return out;
}

// Neighbourhood page: 8 featured composite cards + the other categories (for "More lifestyle factors").
export function areaLifestyle(area: AreaKey): (Reach & { featured: Card[]; more: Card[]; wellness: Card[] }) | null {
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
  const wellness = wellnessGroup(zones);
  return { points: pts, cards: [...featured, ...more, ...wellness], featured, more, wellness, zoneLevel: false };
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
