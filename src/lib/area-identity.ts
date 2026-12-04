import type { AreaKey } from './market-segments';

// Greater Miami Identity Map: one primary identity and one core value per area.
// These describe a way of living a buyer may want, never who lives in an area: no demographic claims,
// no scores. Any buyer can choose any area. Sub-personas come later.
export type AreaIdentity = { identity: string; value: string };

// Headline identities for the top-level destinations (Brickell is a group of micro-neighbourhoods).
export const headlineIdentities = {
  brickell: { identity: 'The Achiever', value: 'Success' },
  wynwood: { identity: 'The Creator', value: 'Creativity' },
  sobe: { identity: 'The Free Spirit', value: 'Freedom' },
  grove: { identity: 'The Sophisticate', value: 'Balance' },
  gables: { identity: 'The Legacy Builder', value: 'Heritage' }
} satisfies Record<string, AreaIdentity>;

export const areaIdentity: Record<AreaKey, AreaIdentity> = {
  // Brickell micro-neighbourhoods
  core: { identity: 'The Power Player', value: 'Ambition' },
  bay: { identity: 'The Skyline Enthusiast', value: 'Prestige' },
  south: { identity: 'The Balanced Achiever', value: 'Harmony' },
  river: { identity: 'The Urban Explorer', value: 'Connectivity' },
  west: { identity: 'The Rising Achiever', value: 'Progress' },
  key: { identity: 'The Private Sophisticate', value: 'Privacy' },
  // Headline areas
  sobe: headlineIdentities.sobe,
  grove: headlineIdentities.grove,
  gables: headlineIdentities.gables,
  // Greater Miami
  beach: { identity: 'The Lifestyle Connoisseur', value: 'Enjoyment' },
  aventura: { identity: 'The Comfort Seeker', value: 'Convenience' },
  keyb: { identity: 'The Island Soul', value: 'Tranquility' },
  sunny: { identity: 'The Global Elite', value: 'Exclusivity' },
  downtown: { identity: 'The Metropolitan', value: 'Opportunity' },
  edgewater: { identity: 'The Modern Visionary', value: 'Modernity' },
  midtown: { identity: 'The Tastemaker', value: 'Aesthetics' },
  wynwood: { identity: 'The Independent Creator', value: 'Individuality' },
  ues: { identity: 'The Authentic Individual', value: 'Authenticity' },
  roads: { identity: 'The Rooted Urbanite', value: 'Belonging' },
  // Expansion areas
  balharbour: { identity: 'The Luxury Connoisseur', value: 'Refinement' },
  fisher: { identity: 'The Ultra-Private Elite', value: 'Discretion' },
  surfside: { identity: 'The Coastal Minimalist', value: 'Simplicity' },
  venetian: { identity: 'The Waterfront Dreamer', value: 'Serenity' },
  nmb: { identity: 'The Opportunity Seeker', value: 'Potential' },
  shores: { identity: 'The Community Builder', value: 'Community' },
  doral: { identity: 'The Practical Achiever', value: 'Efficiency' },
  hallandale: { identity: 'The Coastal Opportunist', value: 'Value' },
  hollywood: { identity: 'The Coastal Free Spirit', value: 'Leisure' },
  lakes: { identity: 'The Stability Seeker', value: 'Security' }
};
