// Reads the generated proximity data (src/data/proximity.json, built by scripts/build-proximity.cjs).
import data from '@/data/proximity.json';
import type { AreaKey } from './market-segments';
import { poiCategories } from './poi-taxonomy';

export type NearPlace = { name: string; sub: string; walkMin: number | null; driveMin: number | null; km: number | null; mi: number | null; source: string; id: string };
export type CategoryReach = { walk: Record<string, number>; drive: Record<string, number>; nearest: NearPlace[] };
export type AreaReach = { anchors: { name: string; lat: number; lon: number; matched: string }[]; categories: Record<string, CategoryReach> };
type ProximityFile = { generated_at: string | null; method: string; attribution: string; sources: Record<string, string>; areas: Record<string, AreaReach> };

export const proximity = data as unknown as ProximityFile;
export const areaReach = (a: AreaKey): AreaReach | undefined => proximity.generated_at ? proximity.areas?.[a] : undefined;
export const proximityDate = () => proximity.generated_at ? new Date(`${proximity.generated_at}T00:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) : '';
export const subLabel = (cat: string, sub: string) => poiCategories.find(c => c.key === cat)?.subs.find(s => s.key === sub)?.label ?? sub;
// Short category names for the one-line profile summary.
export const shortCat: Record<string, string> = { transit: 'transit stops', groceries: 'groceries', health: 'health', schools: 'schools', parks: 'parks', fitness: 'gyms', dining: 'places to eat', banks: 'banks and ATMs', libraries: 'libraries' };
