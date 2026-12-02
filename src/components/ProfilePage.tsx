import Link from 'next/link';
import { pageGraph, StructuredData } from '@/lib/seo';
import { Breadcrumb } from '@/components/PageMeta';
import { InquiryForm } from '@/components/InquiryForm';
import { ScoreRing } from '@/components/ScoreRing';
import { YourMatch } from '@/components/YourMatch';
import { TagChip } from '@/components/TagChip';
import { tagPath, tagsFor } from '@/lib/tags';
import { areaInfo, areaPath, isAreaPublished } from '@/lib/areas';
import { areas, floorBands, isBrickellArea, layout, notice, priceRange, sqftRange } from '@/lib/market-segments';
import { profileTypes, purposes, snapshotDate, type MarketExample } from '@/lib/market-examples';
import { areaGuide, budgetGuide, isHouse, profileBracket, profileDescription, profileFaqs, profileKind, profilePath, profileScore, profileTitle, relatedProfiles, scoreNote, snapshotLabel } from '@/lib/profiles';

const costLinks = (x: MarketExample) => isHouse(x)
  ? [{ href: '/property-taxes/', label: 'Property taxes' }, { href: '/closing-costs/', label: 'Closing costs' }, { href: '/financing/', label: 'Financing' }]
  : [{ href: '/hoa-fees/', label: 'HOA fees' }, { href: '/brickell-condo-special-assessments/', label: 'Special assessments' }, { href: '/condo-reserves/', label: 'Reserves' }, { href: '/condo-insurance/', label: 'Insurance' }, { href: '/property-taxes/', label: 'Property taxes' }];

export function ProfilePage({ x }: { x: MarketExample }) {
  const path = profilePath(x);
  const area = areas[x.area].label;
  const score = profileScore(x);
  const faqs = profileFaqs(x);
  const related = relatedProfiles(x);
  const [min, max] = profileBracket(x);
  const guide = areaGuide[x.area];
  const budget = budgetGuide(x);
  const tags = tagsFor(x);
  // Avoid 'in Sunny Isles in Sunny Isles Beach': only add the area when the headline doesn't name it.
  const areaWords = area.replace('Brickell – ', '').split(/[\s/]+/).filter(w => w.length > 3);
  const headlineNamesArea = areaWords.some(w => x.headline.includes(w));
  const trail = [{ name: 'Home', path: '/' }, { name: 'Matches', path: '/homes/' }, ...(isAreaPublished(x.area) ? [{ name: areaInfo[x.area].name, path: areaPath(x.area) }] : []), { name: x.code, path }];
  const facts: [string, string][] = [
    ['Area', area], ['Home type', profileTypes[x.type].label], ['Layout', layout(x)], ['Floor', floorBands[x.floorBand].label],
    ['Interior size', sqftRange(x)], ['Price band', priceRange(x)], ['Best suited to', x.bestFor.map(p => purposes[p]).join(', ')], ['Market snapshot', snapshotLabel]
  ];
  return <>
    <StructuredData data={pageGraph({ path, name: profileTitle(x), description: profileDescription(x), trail, kind: 'article', faqs })} />
    <div className="wrap page-header">
      <Breadcrumb trail={trail} />
      <span className="eyebrow">TYPICAL PROFILE · {x.code} · {area.toUpperCase()}</span>
      <h1>{x.headline}{headlineNamesArea ? null : <> <em>in {area}</em></>}</h1>
      <p className="lm-price">{priceRange(x)}</p>
      <p className="page-deck">A typical {profileKind(x)} profile in {area}: {layout(x)}, {floorBands[x.floorBand].label.toLowerCase()}, {sqftRange(x)}. {x.fitsWho}</p>
      {tags.length > 0 && <p className="tag-row">{tags.map(t => <TagChip key={t.slug} slug={t.slug} label={t.label} href={tagPath(t)} from={x.code} />)}</p>}
      <Link className="button" href="#inquiry">Send me options like this <span aria-hidden="true">↗</span></Link>
      <p className="reviewed">Banded from the public Miami market, <time dateTime={snapshotDate}>{snapshotLabel}</time>. Not a specific home.</p>
    </div>
    <div className="wrap article-layout">
      <article>
        <section className="quick-answer" aria-labelledby="quick-answer"><h2 id="quick-answer">Quick answer</h2><p>{faqs[0].answer}</p></section>
        <YourMatch code={x.code} />
        <div className="article-mark">01 — PROFILE SCORE</div>
        <section className="lm-card pf-score" aria-labelledby="score-heading">
          <div className="lm-result"><ScoreRing value={score.overall} caption="Profile Score" /><div><h2 id="score-heading">{score.label}: {score.overall}/100</h2><p>How this profile compares with all other profiles. The same for every visitor; not your personal match.</p></div></div>
          <ul className="lm-scores">{score.parts.map(p => <li key={p.name}><div><span>{p.name} <small>({p.weight}%)</small></span><b>{p.value}/100</b></div><div className="lm-bar" aria-hidden="true"><i style={{ width: `${p.value}%` }} /></div><p className="pf-explain">{p.explain}</p></li>)}</ul>
          <p className="micro">{scoreNote}</p>
        </section>
        <div className="article-mark">02 — THE PROFILE</div>
        <div className="lm-card lm-table"><table><tbody>{facts.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody></table></div>
        <div className="article-mark">03 — WHO IT FITS</div>
        <h2>Who this {profileKind(x)} profile fits</h2>
        <p>{x.fitsWho} {isBrickellArea(x.area) ? <>At {priceRange(x)}, it sits in the {isHouse(x) ? 'Brickell-area house' : budget.label.replace('Brickell condos ', '')} budget range. Read <Link href={budget.href}>{budget.label}</Link> to compare tradeoffs, and the <Link href={guide.href}>{guide.label}</Link> for daily routine and access.</> : <>At {priceRange(x)}, compare it with <Link href="/homes/">other profiles by budget</Link>, and see <Link href={guide.href}>{guide.label}</Link> for the lifestyle around it.</>}</p>
        {tags.length > 0 && <><div className="article-mark">04 — WHAT THE TAGS MEAN</div>
        <h2>What this profile’s tags mean</h2>
        {tags.map(t => <section className="tag-block" key={t.slug} aria-label={t.label}><h3><Link href={tagPath(t)}>{t.label}</Link></h3><p>{t.meaning}</p><ul>{t.verify.slice(0, 2).map(v => <li key={v.text}>{v.text}{v.href && <> <Link href={v.href}>Guide ↗</Link></>}</li>)}</ul><Link className="hm-cta" href={tagPath(t)}>{t.cta} ↗</Link></section>)}</>}
        <div className="article-mark">{tags.length ? '05' : '04'} — COSTS TO CONFIRM</div>
        <h2>Costs to confirm before an offer</h2>
        <p>{faqs[1].answer}</p>
        <div className="index-links pf-links">{costLinks(x).map(l => <Link key={l.href} href={l.href}><b>{l.label} ↗</b></Link>)}</div>
        <section className="search-faq" aria-labelledby="faq-heading">
          <span className="eyebrow">{x.code} / QUESTIONS</span>
          <h2 id="faq-heading">Questions about this profile</h2>
          {faqs.map(f => <section key={f.id} id={f.id}><h3>{f.question}</h3><p>{f.answer}</p></section>)}
        </section>
        <div className="sources"><strong>About typical profiles</strong><p>{notice} Typical profiles are banded (area, floor band, 200–500 sqft bands, price bands of at least $100K) and are refreshed periodically.</p></div>
      </article>
      <aside><div className="aside-card"><span className="eyebrow">{x.code} · {score.overall}/100</span><h3>Does this profile fit you?</h3><p>{priceRange(x)} · {layout(x)} · {floorBands[x.floorBand].label}</p><Link className="button" href="#inquiry">Send me options like this ↗</Link></div><div className="aside-link"><strong>KEEP MATCHING</strong>{isAreaPublished(x.area) && <Link href={areaPath(x.area)}>More in {areaInfo[x.area].name} ↗</Link>}<Link href="/homes/">All profiles and matches ↗</Link><Link href={guide.href}>{guide.label} ↗</Link><Link href={budget.href}>{budget.label} ↗</Link></div></aside>
    </div>
    <section className="wrap section pf-related" aria-labelledby="related-heading">
      <span className="eyebrow">SIMILAR PROFILES</span>
      <h2 id="related-heading" className="lm-h">Compare similar profiles</h2>
      <ul className="hm-grid">{related.map(r => { const rs = profileScore(r); return <li key={r.code}><Link className="hm-card" href={profilePath(r)}>
        <span className="hm-code">{r.code} · {profileTypes[r.type].label} · {areas[r.area].label}</span>
        <strong>{r.headline}</strong>
        <b className="hm-price">{priceRange(r)}</b>
        <span className="hm-facts">{layout(r)} · {floorBands[r.floorBand].label} · {sqftRange(r)}</span>
        <span className="pf-badge">{rs.overall}/100 · {rs.label}</span>
        <span className="hm-cta">See full profile ↗</span>
      </Link></li>; })}</ul>
    </section>
    <InquiryForm intent={`profile-${x.code.toLowerCase()}`} segmentCode={x.code} matchTags={tags.map(t => t.slug)} budgetMin={min} budgetMax={max} propertyType={profileTypes[x.type].form} beds={x.beds === 0 ? 'studio' : x.beds >= 4 ? '4-plus' : String(x.beds)} floor={x.floorBand === 'various' ? 'any' : x.floorBand} objective={x.bestFor[0]} building={area} message={`I want options like profile ${x.code} (${priceRange(x)}, ${layout(x)}, ${floorBands[x.floorBand].label}).`} heading={`Options like ${x.code}: tell us your needs.`} description="Budget range, home type and floor are prefilled from this profile. Add timing and funding, and we send you the options that match." submitLabel="Send me matching options" />
  </>;
}
