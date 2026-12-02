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

const factIcons: Record<string, React.ReactNode> = {
  bed: <path d="M3 18v-7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v7M3 14h18M7 9V6h10v3" />,
  bath: <path d="M4 12h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-3ZM6 12V5a2 2 0 0 1 4 0M7 19l-1 2M17 19l1 2" />,
  area: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />,
  floor: <path d="M4 21V5h8v16M12 9h8v12M7 9h2M7 13h2M7 17h2M15 13h2M15 17h2M2 21h20" />
};
const factKinds = ['bed', 'bath', 'area', 'floor'];

function Icon({ kind }: { kind: string }) {
  return <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{factIcons[kind]}</svg>;
}

function ProximityMap() {
  return <svg className="lm-map-svg" viewBox="0 0 400 360" role="img" aria-labelledby="lm-map-title">
    <title id="lm-map-title">Schematic map of Brickell: Miami River to the north, Biscayne Bay and Brickell Key to the east, and lifestyle points around the sample residence</title>
    <rect width="400" height="360" className="m-land" />
    <g className="m-grid">{Array.from({ length: 9 }, (_, i) => <line key={`v${i}`} x1={40 + i * 30} y1="0" x2={20 + i * 30} y2="360" />)}{Array.from({ length: 11 }, (_, i) => <line key={`h${i}`} x1="0" y1={30 + i * 32} x2="290" y2={40 + i * 32} />)}</g>
    <path className="m-water" d="M280 0 H400 V360 H230 C250 300 262 250 266 200 C270 150 276 90 280 0Z" />
    <path className="m-water" d="M0 52 C60 40 110 66 160 52 C200 42 240 62 282 50 L282 66 C240 78 200 58 160 68 C110 82 60 56 0 68Z" />
    <path className="m-island" d="M308 86 C320 70 350 72 360 88 C368 104 356 126 336 132 C318 136 300 118 308 86Z" />
    <path className="m-road m-highway" d="M62 0 C70 120 76 240 66 360" />
    <path className="m-road" d="M262 70 C250 170 232 270 214 360" />
    <path className="m-road" d="M262 104 L306 104" />
    <path className="m-rail" d="M146 70 C150 150 156 230 160 360" />
    <text x="20" y="30" className="m-label">MIAMI RIVER</text>
    <text x="300" y="330" className="m-label m-water-label">BISCAYNE BAY</text>
    <text x="70" y="352" className="m-label">I-95</text>
    <text x="222" y="350" className="m-label" transform="rotate(-78 222 350)">BRICKELL AVE</text>
    {mapPoints.map(p => <g key={p.name} className="m-pin">
      <circle cx={p.x} cy={p.y} r="14" />
      <text x={p.x} y={p.y + 5} textAnchor="middle" className="m-emoji">{p.icon}</text>
      <text x={p.anchor === 'end' ? p.x - 19 : p.anchor === 'middle' ? p.x : p.x + 19} y={p.anchor === 'middle' ? p.y - 22 : p.y + 4} textAnchor={p.anchor ?? 'start'} className="m-name">{p.name}</text>
    </g>)}
    <g className="m-home"><circle cx="214" cy="180" r="30" className="m-halo" /><circle cx="214" cy="180" r="10" /><text x="214" y="208" textAnchor="middle" className="m-name">Sample residence</text></g>
  </svg>;
}

export default function LifestyleMatchPage() {
  return <>
    <StructuredData data={pageGraph({ path, name: title, description, trail })} />
    <div className="wrap page-header lm-hero">
      <Breadcrumb trail={trail} />
      <span className="eyebrow">EVIMI BUL | BRICKELL, MIAMI</span>
      <h1>Find more than a home. <em>Find the life you want to live.</em></h1>
      <p className="page-deck"><strong>Lifestyle Intelligence &amp; Property Matching.</strong> Brickell is an ideal neighbourhood for demonstrating the Lifestyle Intelligence Engine, combining residential properties, business districts, waterfront living, luxury hospitality, shopping, dining and fitness facilities within an urban environment.</p>
      <div className="lm-collage" aria-hidden="true">
        <div className="lm-scene lm-scene-key"><span className="tower t2" /><span className="tower t3" /><span className="tower t4" /><span className="water" /><b>Brickell Key</b></div>
        <div className="lm-scene lm-scene-city"><span className="tower t1" /><span className="tower t3" /><b>Brickell City Centre</b></div>
        <div className="lm-scene lm-scene-park"><b>The Underline</b></div>
      </div>
    </div>

    <section className="wrap lm-section" aria-labelledby="lm-profile">
      <h2 className="lm-h">01. Masked property profile</h2>
      <div className="lm-card lm-profile">
        <span className="lm-kicker">{sampleProfile.label}</span>
        <h3 id="lm-profile" className="lm-card-title">{sampleProfile.title}</h3>
        <p className="lm-price">{sampleProfile.price}</p>
        <ul className="lm-facts">{sampleProfile.facts.map((f, i) => <li key={f}><Icon kind={factKinds[i]} /><span>{f}</span></li>)}</ul>
        <strong className="lm-subhead">Property features</strong>
        <ul className="lm-pills">{sampleProfile.features.map(f => <li key={f}>{f}</li>)}</ul>
        <Link className="lm-cta" href="#inquiry">I’m Interested in a Property Like This</Link>
        <p className="micro">{sampleProfile.note}</p>
      </div>
    </section>

    <section className="wrap lm-section" aria-labelledby="lm-neighbourhood">
      <h2 className="lm-h" id="lm-neighbourhood">02. Neighbourhood &amp; Lifestyle Intelligence</h2>
      <p className="lm-lead">The platform connects property profiles with recognisable, real-world amenities around Brickell.</p>
      <ul className="lm-amenities">{amenityCategories.map(c => <li key={c.title}><span className="lm-tile" aria-hidden="true">{c.icon}</span><div><h3>{c.title}</h3><p>{c.text}</p><small>{c.tags}</small></div></li>)}</ul>
    </section>

    <section className="wrap lm-section" aria-labelledby="lm-map">
      <h2 className="lm-h" id="lm-map">03. Lifestyle proximity map</h2>
      <figure className="lm-map"><ProximityMap /><figcaption>Schematic, not to scale. Positions are approximate and for orientation only; verify walking times for a specific address.</figcaption></figure>
    </section>

    <section className="wrap lm-section" aria-labelledby="lm-landmarks">
      <h2 className="lm-h" id="lm-landmarks">04. Recognisable neighbourhood landmarks</h2>
      <ul className="lm-landmarks">{landmarks.map((l, i) => <li key={l.name}><span className={`lm-thumb lm-thumb-${i}`} aria-hidden="true">{l.icon}</span><b>{l.name}</b><span>{l.tag}</span></li>)}</ul>
    </section>

    <section className="wrap lm-section" id="match" aria-labelledby="lm-personal">
      <h2 className="lm-h" id="lm-personal">05. Personalised Lifestyle Match</h2>
      <LifestyleMatch profiles={lifestyleProfiles} />
    </section>

    <section className="wrap lm-section" aria-labelledby="lm-intel">
      <h2 className="lm-h" id="lm-intel">06. Brickell-specific property intelligence</h2>
      <p className="lm-lead">For the US market, the property profile should also include additional financial and operational information.</p>
      <div className="lm-card lm-table"><table><thead><tr><th>Property attribute</th><th>Buyer relevance</th></tr></thead><tbody>
        {propertyIntelligence.map(([a, r]) => <tr key={a}><th scope="row">{a}</th><td>{r}</td></tr>)}
      </tbody></table></div>
      <p className="lm-links">Go deeper: <Link href="/hoa-fees/">HOA fees</Link> · <Link href="/property-taxes/">Property taxes</Link> · <Link href="/condo-insurance/">Insurance</Link> · <Link href="/brickell-condo-special-assessments/">Special assessments</Link> · <Link href="/condo-reserves/">Reserves</Link></p>
    </section>

    <section className="wrap lm-section" aria-labelledby="lm-intent">
      <h2 className="lm-h">07. Buyer intent capture</h2>
      <div className="lm-card lm-intent">
        <h3 id="lm-intent" className="lm-card-title">Tell us about your ideal life in Brickell.</h3>
        <span className="lm-muted">Sample buyer request</span>
        <dl className="lm-request">{sampleRequest.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        <strong className="lm-subhead">Lifestyle priorities</strong>
        <LifestylePriorities options={lifestylePriorities} initial={lifestylePriorities} />
        <Link className="lm-cta" href="#inquiry">Find My Ideal Home</Link>
      </div>
    </section>

    <section className="wrap lm-section lm-closing" aria-labelledby="lm-advantage">
      <p id="lm-advantage">The fundamental competitive advantage is the transition from <b>property search</b> to <b>lifestyle matching.</b></p>
      <div className="lm-compare">
        <div><span>Traditional real estate platforms ask:</span><b>What kind of property are you looking for?</b></div>
        <div><span>Our platform also asks:</span><b>What kind of life do you want to live?</b></div>
      </div>
    </section>

    <InquiryForm intent="lifestyle-match" budgetMin="750000" budgetMax="1000000" propertyType="condo" beds="2" objective="primary-residence" timeline="0-3-months" message={prioritiesMessage(lifestylePriorities)} heading="Find your ideal home in Brickell." description="Confirm your budget, timing and contact details. Your lifestyle priorities are already added to the request." submitLabel="Find My Ideal Home" />
    <div className="wrap disclosure" style={{ marginBottom: 40 }}>Interactive product demonstration. The property profile, price range and lifestyle scores are illustrative: not an active or verified listing and not measured neighbourhood ratings. Named places are public landmarks; no affiliation is implied. Illustrations are original artwork, not photographs.</div>
  </>;
}
