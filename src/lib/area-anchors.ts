// Public reference points ("zones") used to measure what is within reach of each neighbourhood.
// Profiles are masked (no address or coordinates), so proximity is measured from these public places only:
// parks, plazas, transit stations and named bus-stop intersections. Coordinates were resolved once from
// OpenStreetMap (Nominatim) and are stored here so the monthly build does not depend on geocoding.
// A profile may carry a `zone` key (src/lib/market-examples.ts) = the reference point nearest to the
// listings it summarises; only the key is stored, never a listing's coordinates.
import type { AreaKey } from './market-segments';

export type Zone = { key: string; name: string; lat: number; lon: number };

const z = (key: string, name: string, lat: number, lon: number): Zone => ({ key, name, lat, lon });

export const areaZones: Record<AreaKey, Zone[]> = {
  core: [z('core-north', 'Brickell City Centre', 25.76739, -80.19291), z('core-south', 'Mary Brickell Village', 25.76499, -80.19378)],
  bay: [z('bay-north', 'Brickell Park', 25.76788, -80.1888), z('bay-south', 'Brickell Avenue at SE 15th Road', 25.75779, -80.19328)],
  south: [z('south-north', 'Simpson Park', 25.75867, -80.19575), z('south-mid', 'Brickell Avenue at SE 25th Road', 25.75104, -80.20266), z('south-bay', 'Alice C. Wainwright Park', 25.74846, -80.20464)],
  river: [z('river-east', 'Brickell Avenue Bridge', 25.7699, -80.19002), z('river-west', 'José Martí Park', 25.77014, -80.20042)],
  west: [z('west', 'Southside Park', 25.76315, -80.19614)],
  key: [z('key', 'Brickell Key', 25.76734, -80.18501)],
  roads: [z('roads-north', 'SW 3rd Avenue at SW 15th Road', 25.76122, -80.19944), z('roads-south', 'Vizcaya Metrorail station', 25.74968, -80.21216)],
  edgewater: [z('edgewater-south', 'Margaret Pace Park', 25.79418, -80.18592), z('edgewater-north', 'Biscayne Boulevard at NE 29th Street', 25.80396, -80.18943)],
  wynwood: [z('wynwood-south', 'Wynwood Walls', 25.80113, -80.19965), z('wynwood-north', 'Roberto Clemente Park', 25.80848, -80.19834)],
  midtown: [z('midtown', 'Midtown Miami', 25.80832, -80.19346), z('design-district', 'Miami Design District (Palm Court)', 25.812, -80.19188)],
  ues: [z('ues-south', 'Morningside Park', 25.82445, -80.17998), z('ues-mid', 'Legion Park', 25.83626, -80.18183), z('ues-north', 'Biscayne Boulevard at NE 79th Street', 25.84851, -80.18454)],
  downtown: [z('downtown-bay', 'Bayfront Park', 25.77537, -80.18616), z('downtown-centre', 'Government Center station', 25.77606, -80.1961), z('downtown-north', 'Maurice A. Ferré Park', 25.78424, -80.18731)],
  grove: [z('grove-village', 'CocoWalk', 25.72864, -80.24203), z('grove-north', 'Coconut Grove Metrorail station', 25.74006, -80.24013)],
  gables: [z('gables-downtown', 'Miracle Mile', 25.74953, -80.25864), z('gables-north', 'Venetian Pool', 25.74577, -80.27316), z('gables-merrick', 'Merrick Park', 25.74887, -80.26298)],
  beach: [z('beach-south', 'South Pointe Park', 25.76592, -80.13344), z('beach-lincoln', 'Lincoln Road', 25.7903, -80.13651), z('beach-collins', 'Collins Park', 25.79699, -80.12884), z('beach-north', 'North Beach Oceanside Park', 25.86468, -80.12017)],
  sunny: [z('sunny-south', 'Samson Oceanfront Park', 25.93757, -80.12076), z('sunny-mid', 'Sunny Isles Beach Government Center', 25.94268, -80.12156), z('sunny-north', 'Heritage Park', 25.95504, -80.12105)],
  aventura: [z('aventura-mall', 'Aventura Mall', 25.95694, -80.14303), z('aventura-east', 'Founders Park', 25.95274, -80.13746), z('aventura-north', 'NE 213th Street (Don Soffer Aventura High School)', 25.97342, -80.13693)],
  keyb: [z('keyb', 'Key Biscayne Village Green', 25.69355, -80.16365)]
};

// Fixed destinations for the airport and business-district factors (drive or walk time from each zone).
export const destinations = {
  mia: z('mia', 'Miami International Airport (Central Terminal)', 25.79352, -80.27809),
  fll: z('fll', 'Fort Lauderdale-Hollywood International Airport', 26.07201, -80.15099),
  financialCore: z('financial-core', 'Brickell financial core (Brickell City Centre)', 25.76739, -80.19291)
};

export const zoneByKey = (key: string): (Zone & { area: AreaKey }) | undefined => {
  for (const [area, zones] of Object.entries(areaZones)) {
    const hit = zones.find(x => x.key === key);
    if (hit) return { ...hit, area: area as AreaKey };
  }
  return undefined;
};
