import type { Metadata } from 'next';
import Link from 'next/link';
import { metadataFor, pageGraph, StructuredData } from '@/lib/seo';
import { Breadcrumb } from '@/components/PageMeta';
import { InquiryForm } from '@/components/InquiryForm';
import { LifestyleMatch, LifestylePriorities } from '@/components/LifestyleMatch';
import { amenityCategories, landmarks, lifestylePriorities, lifestyleProfiles, mapPoints, prioritiesMessage, propertyIntelligence, sampleProfile, sampleRequest } from '@/lib/lifestyle-match';

const path = '/brickell-lifestyle-match/';
const title = 'Brickell Lifestyle Intelligence & Property Matching';
const description = 'Interactive demonstration: match a Brickell home to the life you want, from amenities and landmarks to lifestyle scores. Illustrative only, not listings.';
const trail = [{ name: 'Home', path: '/' }, { name: 'Lifestyle match', path }];

// Product demonstration with an illustrative price band and scores: kept out of search indexes by design.
export const metadata: Metadata = { ...metadataFor(path, title, description), robots: { index: false, follow: true } };

export default function LifestyleMatchPage() {
  return <>
    <StructuredData data={pageGraph({ path, name: title, description, trail })} />
    <div className="wrap page-header lm-hero">
      <Breadcrumb trail={trail} />
      <span className="eyebrow">EVIMI BUL | BRICKELL, MIAMI</span>
      <h1>Find more than a home. <em>Find the life you want to live.</em></h1>
      <p className="page-deck">Lifestyle Intelligence &amp; Property Matching. Brickell is an ideal neighbourhood for demonstrating the Lifestyle Intelligence Engine, combining residential properties, business districts, waterfront living, luxury hospitality, shopping, dining and fitness facilities within an urban environment.</p>
      <Link className="button" href="#match">Check your lifestyle match <span aria-hidden="true">↗</span></Link>
    </div>

    <section className="wrap lm-section" aria-labelledby="lm-profile">
      <div className="article-mark">01 — MASKED PROPERTY PROFILE</div>
      <div className="lm-profile">
        <div className="lm-profile-art" aria-hidden="true"><span className="tower t2" /><span className="tower t3" /><span className="tower t4" /><span className="water" /></div>
        <div className="lm-profile-body">
          <span className="eyebrow">{sampleProfile.label}</span>
          <h2 id="lm-profile">{sampleProfile.title}</h2>
          <p className="lm-price">{sampleProfile.price}</p>
          <ul className="lm-facts">{sampleProfile.facts.map(f => <li key={f}>{f}</li>)}</ul>
          <strong className="lm-subhead">Property features</strong>
          <ul className="lm-pills">{sampleProfile.features.map(f => <li key={f}>{f}</li>)}</ul>
          <Link className="button" href="#inquiry">I’m Interested in a Property Like This <span aria-hidden="true">↗</span></Link>
          <p className="micro">{sampleProfile.note}</p>
        </div>
      </div>
    </section>

    <section className="wrap lm-section" aria-labelledby="lm-neighbourhood">
      <div className="article-mark">02 — NEIGHBOURHOOD &amp; LIFESTYLE INTELLIGENCE</div>
      <h2 id="lm-neighbourhood">The platform connects property profiles with recognisable, real-world amenities around Brickell.</h2>
      <div className="lm-cards">{amenityCategories.map((c, i) => <article key={c.title}><span>0{i + 1}</span><h3>{c.title}</h3><p>{c.text}</p><b>{c.tags}</b></article>)}</div>
    </section>

    <section className="wrap lm-section" aria-labelledby="lm-map">
      <div className="article-mark">03 — LIFESTYLE PROXIMITY MAP</div>
      <h2 id="lm-map">What sits around the sample residence.</h2>
      <figure className="lm-map">
        <div className="lm-map-canvas" role="img" aria-label="Schematic map of Brickell lifestyle points around the sample residence">
          <span className="lm-bay" aria-hidden="true">BISCAYNE BAY</span>
          <span className="lm-pin lm-home" style={{ left: '48%', top: '50%' }}><i />Sample residence</span>
          {mapPoints.map(p => <span key={p.name} className="lm-pin" style={{ left: `${p.x}%`, top: `${p.y}%` }}><i /><b>{p.name}</b><small>{p.kind}</small></span>)}
        </div>
        <figcaption>Schematic, not to scale. Positions are approximate and for orientation only; verify walking times for a specific address.</figcaption>
      </figure>
    </section>

    <section className="wrap lm-section" aria-labelledby="lm-landmarks">
      <div className="article-mark">04 — RECOGNISABLE NEIGHBOURHOOD LANDMARKS</div>
      <h2 id="lm-landmarks">Landmarks that shape daily life.</h2>
      <ul className="lm-landmarks">{landmarks.map(l => <li key={l.name}><b>{l.name}</b><span>{l.tag}</span></li>)}</ul>
    </section>

    <section className="wrap lm-section" id="match" aria-labelledby="lm-personal">
      <div className="article-mark">05 — PERSONALISED LIFESTYLE MATCH</div>
      <h2 id="lm-personal">Is Brickell right for your lifestyle?</h2>
      <LifestyleMatch profiles={lifestyleProfiles} />
    </section>

    <section className="wrap lm-section" aria-labelledby="lm-intel">
      <div className="article-mark">06 — BRICKELL-SPECIFIC PROPERTY INTELLIGENCE</div>
      <h2 id="lm-intel">For the US market, the property profile should also include additional financial and operational information.</h2>
      <div className="decision-matrix"><div className="table-scroll"><table><thead><tr><th>Property attribute</th><th>Buyer relevance</th></tr></thead><tbody>
        {propertyIntelligence.map(([a, r]) => <tr key={a}><th scope="row">{a}</th><td>{r}</td></tr>)}
      </tbody></table></div></div>
      <p className="lm-links">Go deeper: <Link href="/hoa-fees/">HOA fees</Link> · <Link href="/property-taxes/">Property taxes</Link> · <Link href="/condo-insurance/">Insurance</Link> · <Link href="/brickell-condo-special-assessments/">Special assessments</Link> · <Link href="/condo-reserves/">Reserves</Link></p>
    </section>

    <section className="wrap lm-section" aria-labelledby="lm-intent">
      <div className="article-mark">07 — BUYER INTENT CAPTURE</div>
      <h2 id="lm-intent">Tell us about your ideal life in Brickell.</h2>
      <div className="lm-intent">
        <div>
          <strong className="lm-subhead">Sample buyer request</strong>
          <dl className="lm-request">{sampleRequest.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </div>
        <div>
          <strong className="lm-subhead">Lifestyle priorities</strong>
          <LifestylePriorities options={lifestylePriorities} initial={lifestylePriorities} />
          <p className="micro">Tap to add or remove a priority; your selection is added to the request below.</p>
        </div>
      </div>
    </section>

    <InquiryForm intent="lifestyle-match" budget="under-1m" propertyType="condo" beds="2" objective="primary-residence" timeline="0-3-months" message={prioritiesMessage(lifestylePriorities)} heading="Tell us about your ideal life in Brickell." description="Share your budget, timing and the lifestyle priorities that matter most. Request options matched to the life you want to live." submitLabel="Find My Ideal Home" />

    <section className="dark-band" aria-labelledby="lm-advantage">
      <div className="wrap dark-grid">
        <div><span className="eyebrow">THE COMPETITIVE ADVANTAGE</span><h2 id="lm-advantage">From property search to <em>lifestyle matching.</em></h2></div>
        <div className="lm-compare">
          <div><span>Traditional real estate platforms ask:</span><b>What kind of property are you looking for?</b></div>
          <div><span>Our platform also asks:</span><b>What kind of life do you want to live?</b></div>
        </div>
      </div>
    </section>
    <div className="wrap disclosure" style={{ marginTop: 40, marginBottom: 40 }}>Interactive product demonstration. The property profile, price range and lifestyle scores are illustrative: not an active or verified listing and not measured neighbourhood ratings. Named places are public landmarks; no affiliation is implied.</div>
  </>;
}
