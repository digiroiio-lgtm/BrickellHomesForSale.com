// Structured data for the Neighborhood Intelligence section: the public reference points as Place with
// GeoCoordinates, and the lifestyle factors as an ItemList in page order. No AggregateRating, Review or
// rating markup: these scores measure access to places and are not reviews.
import { site } from '../site';
import type { Card, ReferencePoint } from './data';

const abs = (path: string) => `${site.origin}${path}`;

export function lifestyleGraph(path: string, areaName: string, points: ReferencePoint[], cards: Card[]) {
  const url = abs(path);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      ...points.map(p => ({
        '@type': 'Place',
        '@id': `${url}#ref-${p.key}`,
        name: p.name,
        description: `Public reference point used to measure walking and driving access in ${areaName}.`,
        geo: { '@type': 'GeoCoordinates', latitude: p.lat, longitude: p.lon }
      })),
      {
        '@type': 'ItemList',
        '@id': `${url}#neighborhood-intelligence`,
        name: `Neighborhood Intelligence: ${areaName}`,
        description: `Lifestyle and proximity factors for ${areaName}, scored 0–100 for access to places (not quality or reviews).`,
        numberOfItems: cards.length,
        itemListElement: cards.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: `${c.label}: ${c.score}/100 (${c.classification})`, description: c.stats.primary.top }))
      }
    ]
  };
}
