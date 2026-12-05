import Link from '@/components/SmartLink';
import { pageGraph, StructuredData } from '@/lib/seo';
import { Breadcrumb } from '@/components/PageMeta';
import { InquiryForm } from '@/components/InquiryForm';
import { ScoreRing } from '@/components/ScoreRing';
import { YourMatch } from '@/components/YourMatch';
import { SaveButton } from '@/components/SaveButton';
import { BetterOptions } from '@/components/BetterOptions';
import { ProfileRail } from '@/components/ProfileRail';
import { LifestyleIntelligenceSection } from '@/components/lifestyle/LifestyleIntelligenceSection';
import { profileLifestyle, profileOrbit, proximityDate } from '@/lib/lifestyle/data';
import { ProfileSectionNav } from '@/components/ProfileSectionNav';
import { StickyCta } from '@/components/StickyCta';
import { LifestyleOrbit, type OrbitLink } from '@/components/lifestyle/LifestyleOrbit';
import { illustrationFor, ORBIT_MIN } from '@/lib/lifestyle/orbit';
import { zoneByKey } from '@/lib/area-anchors';
import { TagChip } from '@/components/TagChip';
import { profilesForTag, tagPath, tagsFor } from '@/lib/tags';
import { millage, rentBenchmark, safmr } from '@/lib/rent-benchmarks';
import { areaDisplay, areaInfo, areaPath, isAreaPublished, profilesInArea } from '@/lib/areas';
import { areas, floorBands, isBrickellArea, layout, layoutWords, priceRange, sqftRange } from '@/lib/market-segments';
import { CAR_FREE_GUIDE, CAR_FREE_PATH, carFreeArea } from '@/lib/research/car-free';
import { marketExamples, profileTypes, purposes, snapshotDate, type MarketExample } from '@/lib/market-examples';
import { areaGuide, areaTitleName, budgetBand, budgetGuide, isHouse, profileBracket, profileCrumb, profileDescription, profileFaqs, profileSearch, profileH1, profileKind, profilePath, profileScore, profileTitle, relatedProfiles, snapshotLabel, typeNoun, railItem } from '@/lib/profiles';

const costLinks = (x: MarketExample) => isHouse(x)
  ? [{ href: '/property-taxes/', label: 'Property taxes' }, { href: '/closing-costs/', label: 'Closing costs' }, { href: '/financing/', label: 'Financing' }]
  : [{ href: '/hoa-fees/', label: 'HOA fees' }, { href: '/brickell-condo-special-assessments/', label: 'Assessments and reserves' }, { href: '/condo-insurance/', label: 'Insurance' }, { href: '/property-taxes/', label: 'Property taxes' }];

const purposeGuides = {
  'primary-residence': { href: '/primary-residence-brickell/', label: 'Buying a primary residence' },
  'second-home': { href: '/second-home-brickell/', label: 'Buying a second home' },
  investment: { href: '/investment-properties-brickell/', label: 'Buying to invest' }
} as const;
const money = (n: number) => n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(n % 1_000_000 ? 1 : 0)}M` : `$${Math.round(n / 1000)}K`;
const ordinal = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;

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
  const trail = [{ name: 'Home', path: '/' }, { name: 'Homes by budget', path: '/homes/' }, ...(isAreaPublished(x.area) ? [{ name: areaDisplay(x.area), path: areaPath(x.area) }] : []), { name: profileCrumb(x), path }];
  const where = areaTitleName(x);
  const cf = carFreeArea(x.area);
  const rb = x.bestFor.includes('investment') ? rentBenchmark(x) : undefined;
  const inArea = profilesInArea(x.area);
  const rank = inArea.findIndex(y => y.code === x.code) + 1;
  const shown = new Set([x.code, ...related.map(y => y.code)]);
  const moreInArea = inArea.filter(y => !shown.has(y.code)).slice(0, 8);
  moreInArea.forEach(y => shown.add(y.code));
  const sameBudget = marketExamples.filter(y => !shown.has(y.code) && y.area !== x.area && budgetBand(y) === budgetBand(x))
    .sort((a, b) => Math.abs(a.priceMin - x.priceMin) - Math.abs(b.priceMin - x.priceMin)).slice(0, 6);
  const areaName = areaInfo[x.area].name;
  const quick = `A typical ${x.beds === 0 ? (x.type === 'studio' ? 'studio' : `studio ${typeNoun[x.type]}`) : `${layoutWords(x)} ${typeNoun[x.type]}`} in ${areaName} costs ${priceRange(x)} for ${sqftRange(x)}, ${floorBands[x.floorBand].label.toLowerCase()}. It scores ${score.overall}/100 (${score.label.toLowerCase()}) against all profiles.${inArea.length > 1 ? ` Typical ${areaName} profiles run from ${money(inArea[0].priceMin)} to ${money(Math.max(...inArea.map(y => y.priceMax)))}; this one is the ${ordinal(rank)} lowest-priced of ${inArea.length}.` : ''}`;
  const noun = profileKind(x);
  const facts: [string, string][] = [
    ['Area', area], ['Home type', profileTypes[x.type].label], ['Layout', layout(x)], ['Floor', floorBands[x.floorBand].label],
    ['Interior size', sqftRange(x)], ['Price band', priceRange(x)], ['Best suited to', x.bestFor.map(p => purposes[p]).join(', ')], ['Market snapshot', snapshotLabel]
  ];
  const life = profileLifestyle(x.area, x.zone);
  const orbit = profileOrbit(x.area, x.zone);
  const zone = x.zone ? zoneByKey(x.zone) : undefined;
  const orbitTags: Record<string, OrbitLink | undefined> = Object.fromEntries(orbit.map(c => {
    const t = tags.find(tg => c.entry.tags.includes(tg.slug));
    return [c.entry.id, t ? { href: tagPath(t), label: `Profiles: ${t.label}` } : undefined];
  }));
  return <>
    <StructuredData data={pageGraph({ path, name: profileH1(x), description: profileDescription(x), trail, kind: 'article', faqs })} />
    <div className="wrap page-header pf-header">
      <Breadcrumb trail={trail} />
      <span className="eyebrow">TYPICAL PROFILE · {x.code} · {area.toUpperCase()}</span>
      <h1>{profileH1(x)}</h1>
      <p className="lm-price">{priceRange(x)}</p>
      {orbit.length >= ORBIT_MIN && <LifestyleOrbit code={x.code} area={area} areaKey={x.area} type={x.type} priceBand={priceRange(x)} illustration={illustrationFor(x)} cards={orbit}
        referenceNote={zone && zone.area === x.area ? `Measured from ${zone.name}, a public reference point in ${area}, not this home's address.` : `Measured from the public reference points in ${area}, not this home's address.`}
        sourceNote={`Sources: OpenStreetMap contributors, Miami-Dade County Open Data; routes by OSRM; ${proximityDate()}.`}
        tagLinks={orbitTags} areaLink={isAreaPublished(x.area) ? { href: areaPath(x.area), label: `${areaInfo[x.area].name} neighbourhood` } : undefined}
        sectionId={life && life.cards.length > 0 ? 'lifestyle-proximity' : undefined} />}
      <p className="page-deck"><strong>{x.headline}.</strong> A typical {profileKind(x)} profile in {area}: {layout(x)}, {floorBands[x.floorBand].label.toLowerCase()}, {sqftRange(x)}. {x.fitsWho}</p>
      {tags.length > 0 && <p className="tag-row">{tags.map(t => <TagChip key={t.slug} slug={t.slug} label={t.label} href={tagPath(t)} from={x.code} />)}</p>}
      <p className="pf-header-actions"><Link className="button" href="#inquiry">Send me options like this <span aria-hidden="true">↗</span></Link><SaveButton code={x.code} from="profile" /></p>
      <p className="reviewed">Banded from the public Miami market, <time dateTime={snapshotDate}>{snapshotLabel}</time>. Not a specific home.</p>
    </div>
    <ProfileSectionNav code={x.code} area={x.area} items={[['quick-answer', 'Overview'], ...(life && life.cards.length > 0 ? [['lifestyle-proximity', 'Lifestyle'] as [string, string]] : []), ['profile-score', 'Score'], ['costs', 'Costs'], ['related', 'Similar'], ['faq', 'FAQ']]} />
    <div className="wrap pf-overview">
      <section className="quick-answer" aria-labelledby="quick-answer"><h2 id="quick-answer">Looking for {profileSearch(x)}?</h2><p>{quick}</p></section>
      <YourMatch code={x.code} />
    </div>
    {life && life.cards.length > 0 && <LifestyleIntelligenceSection variant="profile" id="lifestyle-proximity" eyebrow={`${x.code} / LIFESTYLE & PROXIMITY`} title="Lifestyle & Proximity"
      subtitle="Discover the lifestyle advantages within reach of this home." topLabel="Best Match"
      cards={life.cards.slice(0, 4)} more={life.cards.slice(4)} moreLabel="Explore all lifestyle advantages" panelTitle="Why this home stands out"
      measuredFrom={life.zoneLevel
        ? `Measured from a public reference point in ${areaDisplay(x.area)} (${life.points[0].name}), not the exact address. Only factors scoring above 80 are shown.`
        : `Measured from the ${areaDisplay(x.area)} public reference points (${life.points.map(p => p.name).join('; ')}), not the exact address; ranges cover all of them. Only factors scoring above 80 are shown.`} />}
    <div className="wrap article-layout">
      <article>
        <div className="article-mark" id="profile-score">01 — PROFILE SCORE</div>
        <section className="lm-card pf-score" aria-labelledby="score-heading">
          <div className="lm-result"><ScoreRing value={score.overall} caption="Profile Score" /><div><h2 id="score-heading">Profile Score for this {noun}: {score.overall}/100 ({score.label})</h2><p>Ranked against all {marketExamples.length} typical profiles; the same for every visitor.</p></div></div>
          <ul className="lm-scores">{score.parts.map(p => <li key={p.name}><div><span>{p.name} <small>({p.weight}%)</small></span><b>{p.value}/100</b></div><div className="lm-bar" aria-hidden="true"><i style={{ width: `${p.value}%` }} /></div><p className="pf-explain">{p.explain}</p></li>)}</ul>
          <p className="micro">Not an appraisal or a neighbourhood rating. <Link href="/methodology/">How the scores work</Link></p>
        </section>
        <div className="article-mark">02 — THE PROFILE</div>
        <div className="lm-card lm-table"><table><tbody>{facts.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody></table></div>
        <div className="article-mark">03 — WHO IT FITS</div>
        <h2>Who a {priceRange(x)} {where} {noun} fits</h2>
        <p>Best suited to {x.bestFor.map(p => purposes[p].toLowerCase()).join(', ')}. {isBrickellArea(x.area) ? <>At {priceRange(x)}, it sits in the {isHouse(x) ? 'Brickell-area house' : budget.label.replace('Brickell condos ', '')} budget range. Read <Link href={budget.href}>{budget.label}</Link> to compare tradeoffs, and the <Link href={guide.href}>{guide.label}</Link> for daily routine and access.</> : <>At {priceRange(x)}, compare it with <Link href="/homes/">other profiles by budget</Link>, and see <Link href={guide.href}>{guide.label}</Link> for the lifestyle around it.</>}</p>
        <p className="pf-purpose">{x.bestFor.map((p, k) => <span key={p}>{k > 0 && ' · '}<Link href={purposeGuides[p].href}>{purposeGuides[p].label} ↗</Link></span>)}</p>
        {cf && cf.index >= 70 && <p className="cf-area-line">Car-Free Living Index for {areas[x.area].label}: <b>{cf.index}/100</b>, from routed walk times to rail and daily needs at public reference points. <Link href={isBrickellArea(x.area) ? `/${CAR_FREE_GUIDE}/` : CAR_FREE_PATH}>{isBrickellArea(x.area) ? 'Living in Brickell without a car' : 'See the ranking'} ↗</Link></p>}
        {tags.length > 0 && <><div className="article-mark">04 — NEEDS IT MEETS</div>
        <h2>Needs this {where} {noun} meets</h2>
        <ul className="pf-needs">{tags.map(t => <li key={t.slug}><Link href={tagPath(t)}><b>{t.label}</b></Link><span>“{t.need}” · {profilesForTag(t).length} profiles</span></li>)}</ul></>}
        <div className="article-mark">{tags.length ? '05' : '04'} — COSTS TO CONFIRM</div>
        <h2 id="costs">Costs to check for a {where} {noun}</h2>
        <p>{isHouse(x) ? <>On a {priceRange(x)} house, budget for property taxes, insurance and closing costs on top of the price.</> : <>On a {priceRange(x)} {noun}, monthly HOA fees, any special assessment, insurance and property taxes sit on top of the price.</>} The guides below show what to ask for.</p>
        <div className="index-links pf-links">{costLinks(x).map(l => <Link key={l.href} href={l.href}><b>{l.label} ↗</b></Link>)}</div>
        {rb && <section className="pf-rental" aria-labelledby="rental-heading">
          <div className="article-mark">{tags.length ? '06' : '05'} — AS A RENTAL</div>
          <h2 id="rental-heading">Owning this {where} {noun} as a rental: public benchmarks</h2>
          <p>Area baselines from official sources, not the rent or tax bill of a specific building or unit. Luxury and newer buildings often rent above these figures; older ones may rent below.</p>
          <div className="lm-card lm-table"><table><tbody>
            <tr><th scope="row">Rent baseline, {rb.bedsUsed === 0 ? 'studio' : `${rb.bedsUsed}-bedroom`}{x.beds > 4 ? ' (largest HUD size)' : ''}</th><td>${rb.rent.toLocaleString('en-US')} a month · ZIP {rb.zip}<br /><small>HUD Small Area Fair Market Rent: gross rent incl. utilities, about the 40th percentile</small></td></tr>
            <tr><th scope="row">Gross yield at that rent</th><td>{rb.yieldRange[1] <= 12 ? <>{rb.yieldRange[0]}%–{rb.yieldRange[1]}% a year<br /><small>rent × 12 ÷ price, before fees, tax, insurance and vacancy</small></> : <>Not shown: at this price the area baseline overstates likely rent (smaller or older units). Use signed leases for comparable units.</>}</td></tr>
            <tr><th scope="row">Property tax, first full year</th><td>about ${rb.taxRange[0].toLocaleString('en-US')}–${rb.taxRange[1].toLocaleString('en-US')} a year<br /><small>{rb.jurisdiction}, {rb.mills[0] === rb.mills[1] ? rb.mills[0] : `${rb.mills[0]}–${rb.mills[1]}`} mills on a taxable value near the price; no homestead exemption for a rental</small></td></tr>
            <tr><th scope="row">Association fee (HOA)</th><td>Not published by building. Ask for the current budget, reserve study and any special assessment.</td></tr>
          </tbody></table></div>
          <ul className="pf-checks"><li>Minimum lease term and leases allowed per year</li><li>Association approval of tenants and any leasing fee</li><li>Short-term rental rules of the city and the building</li></ul>
          <p className="micro">Sources: <a href={safmr.url} target="_blank" rel="noopener noreferrer">{safmr.label}</a>, effective {new Date(`${safmr.effective}T00:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}; <a href={millage.url} target="_blank" rel="noopener noreferrer">{millage.label}</a>. See <Link href="/brickell-condo-rental-restrictions/">rental restrictions</Link> and <Link href="/investment-properties-brickell/">buying to invest</Link>.</p>
        </section>}
      </article>
      <aside><div className="aside-card"><span className="eyebrow">{x.code} · {score.overall}/100</span><h3>Does this profile fit you?</h3><p>{priceRange(x)} · {layout(x)} · {floorBands[x.floorBand].label}</p><Link className="button" href="#inquiry">Send me options like this ↗</Link></div><div className="aside-link"><strong>KEEP MATCHING</strong>{isAreaPublished(x.area) ? <Link href={areaPath(x.area)}>More in {areaInfo[x.area].name} ↗</Link> : areaInfo[x.area].nearby && isAreaPublished(areaInfo[x.area].nearby!) && <Link href={areaPath(areaInfo[x.area].nearby!)}>Nearby: {areaInfo[areaInfo[x.area].nearby!].name} ↗</Link>}<Link href={`/homes/?min=${x.priceMin}&max=${x.priceMax}#matches`}>All profiles at {priceRange(x)} ↗</Link><Link href="/homes/">All profiles and matches ↗</Link><Link href={guide.href}>{guide.label} ↗</Link><Link href={budget.href}>{budget.label} ↗</Link></div></aside>
    </div>
    <BetterOptions code={x.code} />
    <section className="wrap section pf-related" id="related" aria-labelledby="related-heading">
      <span className="eyebrow">SIMILAR PROFILES</span>
      <h2 id="related-heading" className="lm-h">Similar profiles in {where} and at this budget</h2>
      <div className="lm-card lm-table pf-compare"><table><caption>Closest profiles side by side (banded, {snapshotLabel})</caption><thead><tr><th scope="col">Profile</th><th scope="col">Price band</th><th scope="col">Size</th><th scope="col">Floor</th><th scope="col">Score</th></tr></thead><tbody>
        {[x, ...related.slice(0, 3)].map(r => <tr key={r.code}><th scope="row">{r.code === x.code ? <>This profile</> : <Link href={profilePath(r)}>{profileTitle(r).split(' | ')[0]}</Link>}</th><td>{priceRange(r)}</td><td>{sqftRange(r)}</td><td>{floorBands[r.floorBand].label.split(' (')[0]}</td><td>{profileScore(r).overall}</td></tr>)}
      </tbody></table></div>
      <ProfileRail items={related.map(railItem)} ariaLabel="Similar profiles, highest Profile Score first" />
      <div className="pf-more">
        {moreInArea.length > 0 && <section aria-labelledby="more-area"><h3 id="more-area">More typical profiles in {areaDisplay(x.area)}</h3><div className="index-links">{moreInArea.map(y => <Link key={y.code} href={profilePath(y)}><b>{profileTitle(y)} · {profileScore(y).overall}/100 ↗</b></Link>)}</div></section>}
        {sameBudget.length > 0 && <section aria-labelledby="more-budget"><h3 id="more-budget">At a similar budget in other areas</h3><div className="index-links">{sameBudget.map(y => <Link key={y.code} href={profilePath(y)}><b>{profileTitle(y)} · {profileScore(y).overall}/100 ↗</b></Link>)}</div></section>}
      </div>
    </section>
    <section className="wrap search-faq pf-faq" id="faq" aria-labelledby="faq-heading">
      <span className="eyebrow">{x.code} / QUESTIONS</span>
      <h2 id="faq-heading">{where} {noun} questions</h2>
      {faqs.map(f => <section key={f.id} id={f.id}><h3>{f.question}</h3><p>{f.answer}</p></section>)}
      <div className="sources"><strong>About typical profiles</strong><p>Typical profiles are banded (area, floor band, 200–500 sqft bands, price bands of at least $100K) and are refreshed periodically.</p></div>
    </section>
    <InquiryForm intent={`profile-${x.code.toLowerCase()}`} segmentCode={x.code} profileBand={[x.priceMin, x.priceMax]} matchTags={tags.map(t => t.slug)} budgetMin={min} budgetMax={max} propertyType={profileTypes[x.type].form} beds={x.beds === 0 ? 'studio' : x.beds >= 4 ? '4-plus' : String(x.beds)} floor={x.floorBand === 'various' ? 'any' : x.floorBand} objective={x.bestFor[0]} building={area} message={`I want options like profile ${x.code} (${priceRange(x)}, ${layout(x)}, ${floorBands[x.floorBand].label}).`} heading={`Options like ${x.code}: tell us your needs.`} description={`Prefilled: ${priceRange(x)}, ${profileTypes[x.type].label.toLowerCase()}, ${floorBands[x.floorBand].label.toLowerCase()}. Add timing and funding.`} submitLabel="Send me matching options" />
    <StickyCta code={x.code} />
  </>;
}
