import { marketExamples, snapshotDate } from './market-examples';
import { publishedSegments } from './market-segments';

// /homes/ is indexable, in the sitemap and linked from navigation only when it has content:
// published market segments or typical budget profiles.
export const homesLive = () => publishedSegments().length > 0 || marketExamples.length > 0;
export const homesLastmod = () => [...(marketExamples.length ? [snapshotDate] : []), ...publishedSegments().map(s => s.verifiedOn)].sort().at(-1);
