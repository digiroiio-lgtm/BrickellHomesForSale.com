import type { MetadataRoute } from 'next';
import { site } from '@/lib/site';
import { alternatesFor } from '@/lib/i18n';
import { guides } from '@/lib/content';
import { buildings } from '@/lib/buildings';
import { publishedSegments, segmentPath } from '@/lib/market-segments';
import { homesLive } from '@/lib/homes';
import { marketExamples } from '@/lib/market-examples';
import { profilePath } from '@/lib/profiles';
import { publishedTags, tagPath } from '@/lib/tags';
import { areaPath, publishedAreas } from '@/lib/areas';
import { ORIGIN_HUB_PATH, marketPath, publishedMarkets } from '@/lib/origin/data';
import { originPages } from '@/lib/origin/pages';
import { articlePath, publishedArticles } from '@/lib/origin/articles';

// Guide and building dates are validated against their editorial content fingerprints.
import revisions from '@/lib/content-revisions.json';
const contentRevisions: Record<string, { date: string; hash: string }> = revisions;

// url + lastmod + hreflang alternates (src/lib/i18n.ts): each date is the page's own last content change (see scripts/content-revisions.cjs).
// changefreq and priority are omitted; search engines ignore hand-set values.
const dated = (path: string, date: string) => ({ url: `${site.origin}${path}`, lastModified: new Date(`${date}T00:00:00.000Z`), alternates: { languages: alternatesFor(path) } });
const entry = (path: string) => dated(path, contentRevisions[path].date);

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    entry('/'),
    ...guides.map(g => entry(`/${g.slug}/`)),
    entry('/buildings/'),
    entry('/buyer-guides/'),
    entry('/brickell-condo-buyer-questions/'),
    entry('/research/'),
    entry('/value-intelligence/'),
    entry('/research/miami-car-free-living-index/'),
    entry(ORIGIN_HUB_PATH),
    ...publishedMarkets().filter(m => originPages()[m.key]).map(m => entry(marketPath(m))),
    ...publishedArticles().map(a => entry(articlePath(a))),
    ...buildings.map(b => entry(`/buildings/${b.slug}/`)),
    // /homes/ joins the sitemap while it has segments or budget profiles; segment pages only while published (3+ current options each).
    ...(homesLive() ? [entry('/homes/')] : []),
    ...publishedAreas().map(a => entry(areaPath(a))),
    ...publishedSegments().map(s => dated(segmentPath(s), s.verifiedOn)),
    ...publishedTags().map(t => entry(tagPath(t))),
    ...marketExamples.map(x => entry(profilePath(x))),
    entry('/about/'),
    entry('/methodology/'),
    entry('/editorial-standards/'),
    entry('/disclosures/'),
    entry('/privacy/')
  ];
}
