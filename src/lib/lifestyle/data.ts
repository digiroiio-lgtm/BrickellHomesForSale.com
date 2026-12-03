// Reads the generated proximity data (src/data/proximity.json, built monthly by scripts/build-proximity.cjs)
// and assembles the Lifestyle & Proximity cards for a neighbourhood or a home profile.
import raw from '../../data/proximity.json';
import { areaZones, zoneByKey } from '../area-anchors';
import type { AreaKey } from '../market-segments';
import { BUCKET_LABELS, featuredCards, lifestyleCategories, wellnessCards, type LifestyleCategory } from './categories';
import { ORBIT_MAX, orbitEntries, orbitOrder, type OrbitEntry } from './orbit';
import { lifestyleThemes, type LifestyleTheme } from './themes';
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

// A sub-card is shown only where places exist within its own reference window at some reference point.
const reachable = (c: LifestyleCategory, zones: ZoneData[]) => zones.some(z => (inputs(c, z)?.counts[c.window] ?? 0) > 0);
export const wellnessGroup = (zones: ZoneData[]): Card[] =>
  categoryCards(zones, undefined, wellnessCards.filter(c => reachable(c, zones))).sort((a, b) => b.score - a.score || b.priority - a.priority);

// Lifestyle themes: each theme's reachable sub-cards; a theme needs two or more. Theme score = mean over all of the
// theme's sub-cards, a card with no data counting as 0.
export type ThemeGroup = { theme: LifestyleTheme; cards: Card[]; score: number; standsOut: boolean };
const MIN_THEME_CARDS = 2;
function themeScores(zones: ZoneData[]): Omit<ThemeGroup, 'standsOut'>[] {
  return lifestyleThemes.flatMap(theme => {
    // Score over every measured sub-card (weak ones included, so a theme is not inflated by hiding them);
    // show only the reachable ones.
    const scored = categoryCards(zones, undefined, theme.cards);
    const cards = scored.filter(c => reachable(theme.cards.find(t => t.id === c.id)!, zones)).sort((a, b) => b.score - a.score || b.priority - a.priority);
    if (cards.length < MIN_THEME_CARDS) return [];
    return [{ theme, cards, score: Math.round(scored.reduce((n, c) => n + c.score, 0) / theme.cards.length) }];
  });
}
// "Stands out" = the area's theme score is above the median of that theme across all neighbourhoods (data, not editorial).
let medians: Record<string, number> | null = null;
function themeMedians(): Record<string, number> {
  if (medians) return medians;
  const all: Record<string, number[]> = {};
  for (const keys of Object.values(areaZones)) for (const g of themeScores(zonesFor(keys.map(p => p.key)))) (all[g.theme.id] ??= []).push(g.score);
  medians = Object.fromEntries(Object.entries(all).map(([id, xs]) => { const v = [...xs].sort((a, b) => a - b); return [id, v[Math.floor(v.length / 2)]]; }));
  return medians;
}
export function themeGroups(zones: ZoneData[]): ThemeGroup[] {
  const m = themeMedians();
  return themeScores(zones).map(g => ({ ...g, standsOut: g.score > (m[g.theme.id] ?? 100) })).sort((a, b) => b.score - a.score || b.theme.priority - a.theme.priority);
}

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
  for (const g of themeScores(zones)) if (showOnProfile(g.score)) out[`theme:${g.theme.id}`] = g.score;
  return out;
}

// Neighbourhood page: 8 featured composite cards + the other categories (for "More lifestyle factors").
export function areaLifestyle(area: AreaKey): (Reach & { featured: Card[]; more: Card[]; wellness: Card[]; themes: ThemeGroup[] }) | null {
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
  return { points: pts, cards: [...featured, ...more, ...wellness], featured, more, wellness, themes: themeGroups(zones), zoneLevel: false };
}

// Profile page: every category scored from the profile's reference point (or all of its area's points
// when the profile has no zone), keeping only scores above 80, highest first.
export function profileLifestyle(area: AreaKey, zone?: string): Reach | null {
  if (!proximity.generated_at) return null;
  const z = zone ? zoneByKey(zone) : undefined;
  const pts = z && z.area === area ? [z] : areaZones[area] ?? [];
  const zones = zonesFor(pts.map(p => p.key));
  if (!zones.length) return null;
  // Categories plus wellness sub-cards (the same scoring and threshold as everywhere else).
  const cards = categoryCards(zones, undefined, [...lifestyleCategories, ...wellnessCards.filter(c => reachable(c, zones))]).filter(c => showOnProfile(c.score)).sort((a, b) => b.score - a.score || b.priority - a.priority);
  return { points: pts, cards, zoneLevel: !!(z && z.area === area) };
}

// Miami Lifestyle Orbit (profile pages): up to eight measured cards above the profile threshold, ordered by the
// neighbourhood's editorial order, then score. Each carries its own stats for the detail popover.
export type OrbitCard = Card & { entry: OrbitEntry; reach: string | null };
const orbitSource = (id: string) => [...lifestyleCategories, ...wellnessCards, ...lifestyleThemes.flatMap(t => t.cards)].find(c => c.id === id);
export function profileOrbit(area: AreaKey, zone?: string): OrbitCard[] {
  if (!proximity.generated_at) return [];
  const z = zone ? zoneByKey(zone) : undefined;
  const zones = zonesFor((z && z.area === area ? [z] : areaZones[area] ?? []).map(p => p.key));
  if (!zones.length) return [];
  const order = orbitOrder(area);
  const cards = orbitEntries.flatMap(entry => {
    const src = orbitSource(entry.card);
    if (!src) return [];
    const [card] = categoryCards(zones, undefined, [src]);
    if (!card || !showOnProfile(card.score)) return [];
    // Short proximity indicator: the fewest places any reference point has within the card's own window.
    const n = src.kind === 'density' ? Math.min(...zones.map(zz => inputs(src, zz)?.counts[src.window] ?? 0)) : null;
    return [{ ...card, entry, reach: n ? `${n}${zones.length > 1 ? '+' : ''} within a ${BUCKET_LABELS[src.window]}` : null }];
  });
  const rank = (c: OrbitCard) => { const i = order.indexOf(c.entry.id); return i < 0 ? 999 : i; };
  return cards.sort((a, b) => rank(a) - rank(b) || b.score - a.score).slice(0, ORBIT_MAX);
}
