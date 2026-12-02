import type { AreaBanner as Banner } from '@/lib/area-banners';

// Editorial neighbourhood banner shown directly below the global header.
// The title is a styled paragraph so the page keeps its single SEO H1.
export function AreaBanner({ b }: { b: Banner }) {
  return <section className="ab" aria-label={`${b.title} at a glance`}>
    <picture className="ab-media">
      <source media="(max-width: 650px)" srcSet={b.images.mobile} width={900} height={1000} />
      <img src={b.images.wide} width={2400} height={900} alt={b.images.alt} fetchPriority="high" decoding="async" />
    </picture>
    <div className="ab-copy wrap">
      <p className="ab-label">{b.label}</p>
      <p className="ab-title">{b.title}</p>
      <p className="ab-desc">{b.description}</p>
      <a className="ab-link" href="#profiles-heading">Explore profiles <span aria-hidden="true">→</span></a>
    </div>
    <p className="ab-credit">Photo: <a href={b.credit.url} target="_blank" rel="noopener noreferrer">{b.credit.author} / {b.credit.source}</a> ({b.credit.licence})</p>
  </section>;
}
