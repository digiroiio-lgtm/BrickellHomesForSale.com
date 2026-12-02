import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { metadataFor, pageGraph, StructuredData } from '@/lib/seo';
import { Breadcrumb } from '@/components/PageMeta';
import { InquiryForm } from '@/components/InquiryForm';
import { areas, bedsLabel, brokerPartner, budgetSteps, floorBands, homeTypes, listingPath, priceRange, publishedListings, purposes, type MaskedListing } from '@/lib/masked-listings';

const byCode = (code: string) => publishedListings().find(l => l.code.toLowerCase() === code);
export function generateStaticParams() { return publishedListings().map(l => ({ code: l.code.toLowerCase() })); }
export const dynamicParams = false;

const titleFor = (l: MaskedListing) => `${l.headline} · ${priceRange(l)}`;
const descriptionFor = (l: MaskedListing) => `Masked ${homeTypes[l.type].toLowerCase()} profile ${l.code} in ${areas[l.area]}: ${bedsLabel(l.beds).toLowerCase()}, ${floorBands[l.floorBand].toLowerCase()}, ${priceRange(l)}. Request to speak with the seller’s side.`.slice(0, 160);

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }): Promise<Metadata> {
  const { code } = await params; const l = byCode(code);
  return l ? metadataFor(listingPath(l), titleFor(l), descriptionFor(l)) : {};
}

// The buyer's budget band brackets the listing's price range for the request form.
const bracket = (l: MaskedListing): [string, string] => {
  const below = [...budgetSteps].reverse().find(n => n <= l.priceMin);
  const above = budgetSteps.find(n => n >= l.priceMax);
  return [below ? String(below) : 'any', above ? String(above) : 'any'];
};
const formType: Partial<Record<MaskedListing['type'], string>> = { studio: 'studio', condo: 'condo', 'luxury-condo': 'luxury residence', penthouse: 'penthouse', 'branded-residence': 'branded residence', 'new-construction': 'new construction', townhouse: 'townhouse', 'single-family': 'single-family home' };
const formatDate = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
const usd = (n: number) => `$${n.toLocaleString('en-US')}`;

export default async function ListingPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params; const l = byCode(code); if (!l) notFound();
  const path = listingPath(l);
  const trail = [{ name: 'Home', path: '/' }, { name: 'Matched homes', path: '/homes/' }, { name: l.code, path }];
  const [min, max] = bracket(l);
  const facts: [string, string][] = [
    ['Area', areas[l.area]], ['Home type', homeTypes[l.type]], ['Bedrooms', bedsLabel(l.beds)], ['Bathrooms', String(l.baths)],
    ['Interior', `${l.sqftMin.toLocaleString('en-US')}–${l.sqftMax.toLocaleString('en-US')} sqft`], ['Floor', floorBands[l.floorBand]],
    ...(l.view ? [['View', l.view] as [string, string]] : []), ...(l.yearBuiltRange ? [['Building era', l.yearBuiltRange] as [string, string]] : []),
    ...(l.parking ? [['Parking', l.parking] as [string, string]] : [])
  ];
  return <>
    <StructuredData data={pageGraph({ path, name: titleFor(l), description: descriptionFor(l), trail })} />
    <div className="wrap page-header">
      <Breadcrumb trail={trail} />
      <span className="eyebrow">MASKED HOME PROFILE · {l.code} · {areas[l.area].toUpperCase()}</span>
      <h1>{l.headline}</h1>
      <p className="lm-price">{priceRange(l)}</p>
      <p className="page-deck">{l.buildingProfile}</p>
      <Link className="button" href="#inquiry">I want this home: connect me with the seller’s side <span aria-hidden="true">↗</span></Link>
      <p className="reviewed">Status and price range verified with the broker on <time dateTime={l.verifiedOn}>{formatDate(l.verifiedOn)}</time>.</p>
    </div>
    <div className="wrap article-layout">
      <article>
        <div className="article-mark">01 — THE HOME</div>
        <div className="lm-card lm-table"><table><tbody>{facts.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody></table></div>
        {l.features.length > 0 && <><div className="article-mark">02 — FEATURES</div><ul className="lm-pills">{l.features.map(f => <li key={f}>{f}</li>)}</ul></>}
        <div className="article-mark">03 — WHO IT FITS</div>
        <ul className="lm-pills">{l.bestFor.map(p => <li key={p}>{purposes[p]}</li>)}</ul>
        {l.lifestyle.length > 0 && <><h2>Daily life around the home</h2><ul>{l.lifestyle.map(x => <li key={x}>{x}</li>)}</ul></>}
        <div className="article-mark">04 — OWNERSHIP COSTS TO CONFIRM</div>
        <div className="lm-card lm-table"><table><tbody>
          <tr><th scope="row">HOA (monthly)</th><td>{l.hoaMonthlyRange ? `${usd(l.hoaMonthlyRange[0])} – ${usd(l.hoaMonthlyRange[1])} (verify in association documents)` : 'Shared by the broker on request'}</td></tr>
          <tr><th scope="row">Rental policy</th><td>{l.rentalPolicy ?? 'Shared by the broker on request'}</td></tr>
          <tr><th scope="row">Taxes, insurance, assessments, reserves</th><td>Request the documents; see our guides to <Link href="/property-taxes/">taxes</Link>, <Link href="/condo-insurance/">insurance</Link>, <Link href="/brickell-condo-special-assessments/">assessments</Link> and <Link href="/condo-reserves/">reserves</Link>.</td></tr>
        </tbody></table></div>
        {l.notes && <p>{l.notes}</p>}
        <div className="sources"><strong>Why is this profile masked?</strong><p>The seller has asked for a private sale process. The address, unit number, exact floor, photos and documents are shared by the licensed broker after your request is qualified (identity, budget and funding). Nothing here is an offer; price and availability are confirmed by the broker.</p></div>
      </article>
      <aside><div className="aside-card"><span className="eyebrow">{l.code}</span><h3>Could this be your home?</h3><p>{priceRange(l)} · {bedsLabel(l.beds)} · {floorBands[l.floorBand]}</p><Link className="button" href="#inquiry">I want this home ↗</Link></div><div className="aside-link"><strong>KEEP SEARCHING</strong><Link href="/homes/">All matched homes ↗</Link><Link href="/buildings/">Brickell building profiles ↗</Link><Link href="/ownership-costs/">Ownership costs ↗</Link></div></aside>
    </div>
    <div className="wrap disclosure">Masked profile provided by {brokerPartner.brokerage} (Florida license {brokerPartner.license}){brokerPartner.agent ? `, ${brokerPartner.agent}${brokerPartner.agentLicense ? ` (${brokerPartner.agentLicense})` : ''}` : ''}, with the seller’s permission. Information is believed accurate as of the verification date but is not guaranteed; buyers should verify all details independently.</div>
    <InquiryForm intent={`listing-${l.code.toLowerCase()}`} listingCode={l.code} budgetMin={min} budgetMax={max} propertyType={formType[l.type] ?? ''} beds={l.beds === 0 ? 'studio' : l.beds >= 4 ? '4-plus' : String(l.beds)} floor={l.floorBand} objective={l.bestFor[0] ?? ''} message={`I am interested in masked home ${l.code} (${priceRange(l)}). Please connect me with the seller’s representative.`} heading={`Request home ${l.code}.`} description="Confirm your budget, timing and funding. The broker verifies your request and shares the address, photos and documents for this home." submitLabel="I want this home" />
  </>;
}
