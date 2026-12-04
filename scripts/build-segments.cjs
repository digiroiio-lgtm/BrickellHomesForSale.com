/* eslint-disable @typescript-eslint/no-require-imports */
// Aggregates private unit data into anonymized market segments.
// Usage: node scripts/build-segments.cjs [data/units.private.json]
// The input file is gitignored and must never be committed: this repository is public.
// Input: JSON array of units { area, beds, baths, sqft, floor (0 = house), price, status, verifiedOn,
//   priceReduced?, daysOnMarket?, listedOn? (YYYY-MM-DD), moveInReady?, parking?, petsAllowed?,
//   minLeaseMonths?, hoaMonthly?, features? }. Do NOT include addresses, building names, unit numbers,
//   MLS numbers, photos or agent names, even in the private file.
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const input = path.resolve(root, process.argv[2] || 'data/units.private.json');
const output = path.join(root, 'src/lib/segments.json');
const MIN_UNITS = 3;
const MAX_AGE_DAYS = 45;
const AREAS = { bay: 'BAY', core: 'CORE', river: 'RIV', west: 'WST', south: 'STH', key: 'KEY', roads: 'RDS', edgewater: 'EDG', wynwood: 'WYN', ues: 'UES', grove: 'CGV', gables: 'CGB', beach: 'MB', sunny: 'SIB', downtown: 'DTN', aventura: 'AVE', keyb: 'KB', midtown: 'MDT', sobe: 'SOBE', venetian: 'VEN', fisher: 'FI', surfside: 'SUR', balharbour: 'BAL', nmb: 'NMB', shores: 'MSH', doral: 'DOR', lakes: 'MLK', hallandale: 'HAL', hollywood: 'HWB' };
const FORBIDDEN = ['address', 'street', 'building', 'unit', 'unitNumber', 'mls', 'mlsNumber', 'photos', 'agent', 'broker', 'url'];

const fail = msg => { console.error(msg); process.exit(1); };
const units = JSON.parse(fs.readFileSync(input, 'utf8'));
if (!Array.isArray(units)) fail('Input must be a JSON array of units.');

const floorBand = floor => floor === 0 ? 'ground' : floor <= 10 ? 'low' : floor <= 25 ? 'mid' : 'high';
// Price bands are never narrower than $100K and widen with price.
const priceWidth = price => price < 1_000_000 ? 100_000 : price < 2_000_000 ? 250_000 : price < 5_000_000 ? 500_000 : 1_000_000;
const sqftBand = sqft => Math.floor(sqft / 200) * 200;
const age = date => (Date.now() - new Date(`${date}T00:00:00Z`).getTime()) / 86_400_000;

const groups = new Map();
units.forEach((u, i) => {
  const where = `unit #${i + 1}`;
  for (const key of Object.keys(u)) if (FORBIDDEN.includes(key)) fail(`${where}: remove identifying field "${key}".`);
  if (!AREAS[u.area]) fail(`${where}: unknown area "${u.area}" (use ${Object.keys(AREAS).join(', ')}).`);
  for (const key of ['beds', 'baths', 'sqft', 'floor', 'price']) if (!(Number(u[key]) >= 0)) fail(`${where}: "${key}" must be a number.`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(u.verifiedOn || '')) fail(`${where}: verifiedOn must be YYYY-MM-DD.`);
  if (u.listedOn !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(u.listedOn)) fail(`${where}: listedOn must be YYYY-MM-DD.`);
  if (u.daysOnMarket !== undefined && !(Number(u.daysOnMarket) >= 0)) fail(`${where}: daysOnMarket must be a number.`);
  if (u.minLeaseMonths !== undefined && !(Number(u.minLeaseMonths) >= 0)) fail(`${where}: minLeaseMonths must be a number.`);
  for (const key of ['priceReduced', 'moveInReady', 'parking', 'petsAllowed']) if (u[key] !== undefined && typeof u[key] !== 'boolean') fail(`${where}: ${key} must be true or false.`);
  if (u.status !== 'active' || age(u.verifiedOn) > MAX_AGE_DAYS) return;
  const width = priceWidth(u.price);
  const priceMin = Math.floor(u.price / width) * width;
  const band = floorBand(u.floor);
  const code = `BHK-${AREAS[u.area]}-${u.beds === 0 ? 'ST' : `${u.beds}B`}${u.baths}-${band === 'ground' ? 'GRD' : band.toUpperCase()}-${priceMin / 1000}`;
  if (!groups.has(code)) groups.set(code, { code, area: u.area, beds: u.beds, baths: u.baths, floorBand: band, priceMin, priceMax: priceMin + width, units: [] });
  groups.get(code).units.push(u);
});

const round100 = n => Math.round(n / 100) * 100;
const segments = [];
let hidden = 0;
for (const g of groups.values()) {
  if (g.units.length < MIN_UNITS) { hidden += g.units.length; continue; }
  const sqft = g.units.map(u => u.sqft);
  const hoa = g.units.map(u => u.hoaMonthly).filter(n => Number(n) > 0);
  const featureCounts = {};
  g.units.forEach(u => (u.features || []).forEach(f => { featureCounts[f] = (featureCounts[f] || 0) + 1; }));
  segments.push({
    code: g.code, area: g.area, beds: g.beds, baths: g.baths, floorBand: g.floorBand,
    priceMin: g.priceMin, priceMax: g.priceMax,
    sqftMin: sqftBand(Math.min(...sqft)), sqftMax: sqftBand(Math.max(...sqft)) + 200,
    count: g.units.length,
    // Buying signals: booleans only (no amounts, day counts or exact dates reach the site).
    flexiblePricing: g.units.some(u => u.priceReduced === true),
    negotiable: g.units.some(u => Number(u.daysOnMarket) >= 90),
    moveInReady: g.units.some(u => u.moveInReady === true),
    parking: g.units.some(u => u.parking === true),
    petFriendly: g.units.some(u => u.petsAllowed === true),
    flexibleRental: g.units.some(u => u.minLeaseMonths !== undefined && Number(u.minLeaseMonths) <= 1),
    ...(g.units.some(u => u.listedOn) ? { newMonth: g.units.map(u => u.listedOn).filter(Boolean).sort().at(-1).slice(0, 7) } : {}),
    ...(hoa.length >= MIN_UNITS ? { hoaMin: round100(Math.min(...hoa)), hoaMax: Math.max(round100(Math.max(...hoa)), round100(Math.min(...hoa)) + 100) } : {}),
    features: Object.entries(featureCounts).filter(([, n]) => n * 2 > g.units.length).map(([f]) => f).sort(),
    verifiedOn: g.units.map(u => u.verifiedOn).sort()[0]
  });
}
segments.sort((a, b) => a.code.localeCompare(b.code));
fs.writeFileSync(output, `${JSON.stringify(segments, null, 2)}\n`);
console.log(`${segments.length} segments written (${segments.reduce((n, s) => n + s.count, 0)} homes). ${hidden} active homes held back in segments with fewer than ${MIN_UNITS} options.`);
