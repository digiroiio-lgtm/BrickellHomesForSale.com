// Public reference points used to measure "within reach of the {area} centre".
// Profiles are masked (no address or coordinates), so proximity is measured from these landmarks only.
// Coordinates are resolved by scripts/build-proximity.mjs (OpenStreetMap Nominatim) and stored in
// src/data/proximity.json with the matched place name, so each anchor can be reviewed in the data PR.
import type { AreaKey } from './market-segments';

export type Anchor = { name: string; query: string };

export const areaAnchors: Partial<Record<AreaKey, Anchor[]>> = {
  core: [{ name: 'Brickell City Centre', query: 'Brickell City Centre, Miami, Florida' }],
  bay: [{ name: 'Brickell Bay Drive at SE 14th Street', query: 'Brickell Bay Drive & SE 14th Street, Miami, Florida' }],
  south: [{ name: 'Simpson Park', query: 'Simpson Park, Miami, Florida' }],
  river: [{ name: 'Miami Riverwalk at Brickell', query: 'Brickell Avenue Bridge, Miami, Florida' }],
  key: [{ name: 'Brickell Key Park', query: 'Brickell Key Park, Miami, Florida' }],
  roads: [{ name: 'The Roads (SW 3rd Ave and SW 15th Rd)', query: 'SW 15th Road & SW 3rd Avenue, Miami, Florida' }],
  edgewater: [{ name: 'Margaret Pace Park', query: 'Margaret Pace Park, Miami, Florida' }],
  wynwood: [{ name: 'Wynwood Walls', query: 'Wynwood Walls, Miami, Florida' }],
  midtown: [{ name: 'Miami Design District', query: 'Palm Court, Miami Design District, Miami, Florida' }],
  grove: [{ name: 'CocoWalk', query: 'CocoWalk, Miami, Florida' }],
  gables: [{ name: 'Miracle Mile', query: 'Miracle Mile, Coral Gables, Florida' }],
  beach: [{ name: 'Lincoln Road', query: 'Lincoln Road, Miami Beach, Florida' }],
  sunny: [{ name: 'Sunny Isles Beach City Hall', query: 'Sunny Isles Beach City Hall, Sunny Isles Beach, Florida' }],
  aventura: [{ name: 'Aventura Mall', query: 'Aventura Mall, Aventura, Florida' }],
  keyb: [{ name: 'Key Biscayne Village Green', query: 'Village Green Park, Key Biscayne, Florida' }]
};
