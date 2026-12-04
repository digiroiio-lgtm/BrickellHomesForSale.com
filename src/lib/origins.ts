// Where a buyer is buying from: market keys from the Origin Hub registry. Kept small, because the
// inquiry form (client) imports it.
import markets from '@/data/origin/markets.json';
export const origins = markets.map(m => m.key);
/** Country of each market, so the form can record origin_country without asking. */
export const originCountry: Record<string, string> = Object.fromEntries(markets.map(m => [m.key, m.country]));
