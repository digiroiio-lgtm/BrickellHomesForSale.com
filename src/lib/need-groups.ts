// Budget is set with the price slider, not a need. Buyer-facing headings for the need chips, so a long list reads as a few short ones.
// Any other published tag falls into "The home & building" (home-type tags) or "Life nearby".
import type { Tag } from './tags';

export const needGroups = [
  { key: 'purpose', label: 'Who it’s for', slugs: ['first-time-buyer', 'family-friendly', 'investor-interest', 'second-home-lock-and-leave'] },
  { key: 'water', label: 'Water & views', slugs: ['waterfront-bay-views', 'oceanfront', 'beach-life', 'yachting-and-waterfront', 'high-floor-views'] },
  { key: 'commute', label: 'Work & commute', slugs: ['close-to-work', 'walkable-financial-core', 'work-and-coworking', 'everyday-essentials'] },
  { key: 'nearby', label: 'Life nearby', slugs: ['dining-and-coffee', 'shopping-and-style', 'arts-design-districts', 'arts-and-culture', 'parks-and-outdoors', 'healthy-living', 'family-life', 'pet-friendly-living', 'leafy-low-rise', 'sports-active-life', 'nightlife-nearby'] },
  { key: 'home', label: 'Home & building', slugs: ['house-with-yard', 'studio', 'bath-per-bedroom', 'penthouse-level', 'newly-built', 'pre-construction', 'full-service-amenities', 'branded-residences'] }
] as const;
export type NeedGroupKey = typeof needGroups[number]['key'];

export function groupNeeds(tags: Tag[]): { key: NeedGroupKey; label: string; tags: Tag[] }[] {
  const placed = new Set<string>(needGroups.flatMap(g => [...g.slugs]));
  return needGroups.map(g => ({
    key: g.key, label: g.label,
    // Unlisted tags: home-type tags (e.g. "2-bedroom Brickell condos") go under the home, the rest under life nearby.
    tags: [...(g.slugs as readonly string[]).map(s => tags.find(t => t.slug === s)).filter((t): t is Tag => !!t),
      ...tags.filter(t => !placed.has(t.slug) && (g.key === 'home' ? t.group === 'Product' : g.key === 'nearby' && t.group !== 'Product'))]
  })).filter(g => g.tags.length);
}
