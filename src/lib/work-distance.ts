// "Close to work" with a work ZIP: straight-line miles from a profile's public reference point (its zone, or the
// nearest of its area's points) to the Census internal point of the ZIP. Never a commute time, never a home's address.
import workZips from '@/data/work-zips.json';
import { areaZones, zoneByKey } from './area-anchors';
import type { MarketExample } from './market-examples';

const zips = (workZips as unknown as { zips: Record<string, [number, number]> }).zips;
export const isWorkZip = (zip?: string): zip is string => !!zip && /^\d{5}$/.test(zip) && zip in zips;
export const workZipArea = 'Miami-Dade and Broward';

const miles = (a: [number, number], b: [number, number]) => {
  const r = Math.PI / 180, dLat = (b[0] - a[0]) * r, dLon = (b[1] - a[1]) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLon / 2) ** 2;
  return 3958.8 * 2 * Math.asin(Math.sqrt(h));
};

export function milesToWork(x: MarketExample, zip: string): number | null {
  const w = zips[zip];
  if (!w) return null;
  const z = x.zone ? zoneByKey(x.zone) : undefined;
  const pts = z && z.area === x.area ? [z] : areaZones[x.area] ?? [];
  if (!pts.length) return null;
  return Math.min(...pts.map(p => miles([p.lat, p.lon], w)));
}

// Credit for the "close to work" need: full within 2 miles, falling evenly to none at 10 miles, so nearer areas rank first.
// The need counts as met within 4 miles (credit 0.75 or more).
export const workCredit = (mi: number) => mi <= 2 ? 1 : mi >= 10 ? 0 : +(1 - (mi - 2) / 8).toFixed(3);
export const WORK_MET = 0.75;
export const milesLabel = (mi: number) => mi < 1 ? 'under 1 mi' : `≈${Math.round(mi)} mi`;
