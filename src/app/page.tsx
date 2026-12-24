import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from '@/components/SmartLink';
import { InquiryForm } from '@/components/InquiryForm';
import { NeedMatcher } from '@/components/NeedMatcher';
import { IdentityCards } from '@/components/IdentityCards';
import { Diagram } from '@/components/Diagrams';
import { guides } from '@/lib/content';
import { metadataFor, pageGraph } from '@/lib/seo';
import { HeadStructuredData } from '@/components/HeadStructuredData';
import { ReviewedBy } from '@/components/PageMeta';
import { site } from '@/lib/site';
import { profilesForTag, publishedTags, tagPath } from '@/lib/tags';
import { areaDisplay, areaInfo, areaPath, areaStats, publishedAreas } from '@/lib/areas';
import { priceRange } from '@/lib/market-segments';
import { homesLive as homesHasContent } from '@/lib/homes';
import { heroPhoto } from '@/lib/hero-photo';
import { BannerPicture } from '@/components/BannerPicture';
import { imageSrc, lifestyleImages } from '@/lib/lifestyle/images';
import { CTA } from '@/lib/cta';

export const metadata: Metadata = metadataFor('/', 'Brickell Real Estate & Miami Homes for Sale, by Budget', site.description);
const propertyTypes = [
  {label:'Brickell condos for sale',slug:'condos-for-sale',caption:'Compare units, buildings and ownership documents.'},
  {label:'Waterfront residences',slug:'waterfront-condos',caption:'Verify the view, frontage and exposure.'},
  {label:'Luxury residences',slug:'luxury-condos',caption:'Weigh service, privacy and carrying costs.'},
  {label:'Brickell penthouses for sale',slug:'penthouses',caption:'Check terraces, layouts and legal rights.'},
  {label:'New construction',slug:'new-construction',caption:'Compare project stages and delivery terms.'},
  {label:'Branded residences',slug:'branded-residences',caption:'Examine hospitality services and fees.'},
  {label:'High-rise residences',slug:'high-rise-residences',caption:'Assess floors, access and shared systems.'},
  {label:'Resale properties',slug:'resale-properties',caption:'Inspect condition and association history.'},
  {label:'Pre-construction',slug:'pre-construction',caption:'Review deposits, contract and timing.'}
];
const costLinks = [
  {label:'HOA and association fees',href:'/hoa-fees/'},
  {label:'Property taxes',href:'/property-taxes/'},
  {label:'Insurance',href:'/condo-insurance/'},
  {label:'Assessments and reserves',href:'/brickell-condo-special-assessments/'},
  {label:'Closing costs',href:'/closing-costs/'}
];
const buyerSlugs = ['buying-a-home-in-brickell','brickell-condo-closing-process','brickell-condo-mortgage-requirements','foreign-buyers','closing-costs','hoa-fees','property-taxes','brickell-vs-edgewater','brickell-vs-downtown-miami','financing','pre-construction-buying-process','cash-vs-financing-brickell-condo'];

const faqs = [
  {
    id: 'faq-start',
    question: 'How do I start looking for a condo in Brickell?',
    answer: 'Start with what you need and a budget range, not with listings. Tap your needs and budget in the matcher above to see scored typical profiles in Brickell and Greater Miami, then send your needs to receive the options that fit. Before an offer, compare exact units by layout, dues and building records.'
  },
  {
    id: 'faq-scores',
    question: 'How does the matcher score homes?',
    answer: 'Your match is personal: 50% how many of your chosen needs a profile meets, 30% how well its price band fits your budget and 20% its Profile Score. The Profile Score is the same for everyone: it compares value for money, space and outlook with the other profiles.'
  },
  {
    id: 'faq-listings',
    question: 'Is this a listing site?',
    answer: 'No. This site does not list or advertise specific properties. It matches buyer needs with typical profiles and anonymized market segments of three or more comparable options. Specific homes are shared one-to-one after your request.'
  },
  {
    id: 'faq-contact',
    question: 'Who contacts me after I send my needs?',
    answer: 'Qualified buyers are introduced to a licensed Florida real estate professional, who shares matching options one-to-one under their own name and license. There is no obligation, and your details are used as described in the privacy notice.'
  },
  {
    id: 'faq-rentals',
    question: 'Can I rent out my Brickell condo on Airbnb?',
    answer: 'It depends on the exact building, unit and applicable local requirements. Check the recorded declaration and amendments, association rules and City of Miami requirements before relying on short-term rental income. Ask about minimum lease terms, rental frequency, approvals and whether any advertised exception actually transfers to a new owner.'
  }
];

const homesLive=homesHasContent();
// Shop by need: category ('for sale') tag pages, in need-strength order.
const homeNeedSlugs = ['family-friendly','close-to-work','investor-interest','waterfront-bay-views','pre-construction','newly-built','branded-residences','penthouse-level','entry-under-500k','luxury-1m-plus','house-with-yard','beach-life','arts-design-districts'];
// Miami accents on three cards only; arts is the featured full-width card.
const needAccent:Record<string,string> = {'arts-design-districts':' ic-arts','beach-life':' ic-beach','waterfront-bay-views':' ic-water','branded-residences':' ic-branded','penthouse-level':' ic-penthouse'};
// Signature marks (decorative): a diamond for branded residences, three four-point stars for penthouses.
const star = (x:number,y:number,r:number) => `M${x} ${y-r}C${x+r*.18} ${y-r*.18} ${x+r*.18} ${y-r*.18} ${x+r} ${y}C${x+r*.18} ${y+r*.18} ${x+r*.18} ${y+r*.18} ${x} ${y+r}C${x-r*.18} ${y+r*.18} ${x-r*.18} ${y+r*.18} ${x-r} ${y}C${x-r*.18} ${y-r*.18} ${x-r*.18} ${y-r*.18} ${x} ${y-r}Z`;
const needMark:Record<string,ReactNode> = {
  'branded-residences': <svg className="ic-mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 4h10l4 5-9 11L3 9z M3 9h18 M9.5 4 8 9l4 11 4-11-1.5-5" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/></svg>,
  'penthouse-level': <svg className="ic-mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path className="ic-star s1" d={star(14,9,7)}/><path className="ic-star s2" d={star(5,16,3.2)}/><path className="ic-star s3" d={star(20,19,1.8)}/></svg>,
};
const homeNeeds = homeNeedSlugs.map(slug=>publishedTags().find(t=>t.slug===slug)).filter((t):t is NonNullable<typeof t>=>Boolean(t)).map(t=>{const list=profilesForTag(t).sort((a,b)=>a.priceMin-b.priceMin);return {t,n:list.length,from:list.length?priceRange(list[0]).split('–')[0]:''};});
// Lifestyle section: one card per published lifestyle tag (data-derived, 3+ profiles), with the theme photo.
const lifestyleImage: Record<string, string> = { 'healthy-living': 'healthy-cafes', 'sports-active-life': 'fitness', 'dining-and-coffee': 'dining', 'nightlife-nearby': 'nightlife', 'work-and-coworking': 'coworking', 'yachting-and-waterfront': 'waterfront', 'shopping-and-style': 'shopping', 'arts-and-culture': 'arts', 'family-life': 'childcare', 'pet-friendly-living': 'pets', 'parks-and-outdoors': 'parks', 'everyday-essentials': 'groceries' };
const lifestyleTags = publishedTags().filter(t => t.slug in lifestyleImage).sort((a, b) => a.needOrder - b.needOrder).slice(0, 12).map(t => ({ t, n: profilesForTag(t).length, img: lifestyleImage[t.slug] }));
const homeAreas = publishedAreas().map(a=>{const st=areaStats(a);return {a,n:st.list.length,range:st.range,guide:areaInfo[a].guide};});

export default function Home() {
  return <>
    <HeadStructuredData data={pageGraph({path:'/',name:'Brickell & Greater Miami Homes for Sale | Matched to Budget',description:site.description,faqs})} />
    <section className="hh" aria-labelledby="hero-title"><BannerPicture className="hh-media" alt={heroPhoto.alt} sizes="100vw" wide={{ src: heroPhoto.wide, width: 2400, height: 1300 }} mobile={{ src: heroPhoto.mobile, width: 900, height: 1200, media: '(max-width: 900px)' }} /><div className="hero hero-match wrap hh-inner"><div className="hero-copy"><span className="eyebrow">TAP YOUR NEED · GET SCORED MATCHES</span><h1 id="hero-title"><span className="hh-l1">Brickell &amp; Greater Miami</span> homes for sale, <em>matched to your budget.</em></h1><p>Tell us what you need and your budget, and we’ll match you with the home profiles that fit you best in Brickell and Greater Miami, in seconds.</p><div className="hero-actions"><Link className="button" href="#need-matcher">{CTA.match} <span>↗︎</span></Link>{homesLive?<Link className="text-link" href="/homes/">See what your budget buys <span>→</span></Link>:<Link className="text-link" href="#how-it-works">How matching works <span>→</span></Link>}</div><p className="hero-note">Your needs • Your budget range • Matching options, one-to-one</p></div><NeedMatcher /></div><p className="hh-credit">Photo: <a href={heroPhoto.credit.url} target="_blank" rel="noopener noreferrer">{heroPhoto.credit.author} / {heroPhoto.credit.source}</a></p></section>
    <div className="ticker"><div className="wrap">YOUR NEEDS <span>✳</span> YOUR BUDGET RANGE <span>✳</span> SCORED MATCHES <span>✳</span> ONE-TO-ONE OPTIONS</div></div>
    <section id="how-it-works" className="wrap section how-section" aria-labelledby="how-heading"><div className="section-heading"><div><span className="eyebrow">HOW MATCHING WORKS</span><h2 id="how-heading">From “what do I need?”<br/>to “I want this.”</h2></div><p>Brickell is the pilot. The same matching will extend to other Miami neighborhoods.</p></div><ol className="how-steps"><li><b>01</b><h3>Describe the home</h3><p>Condo, studio, penthouse or new construction; preferred floor, building or area; primary residence, second home or investment.</p></li><li><b>02</b><h3>Set your budget range</h3><p>A minimum and a maximum, not a single number. Matching uses the overlap between your range and each segment’s price band.</p></li><li><b>03</b><h3>See scored matches</h3><p>Typical profiles by budget, each with your match % and a Profile Score, plus anonymized market segments of three or more comparable options. Never a single home.</p></li><li><b>04</b><h3>Ask for your options</h3><p>Say “I want this.” Leave your contact details, funding and timing. Qualified buyers are introduced to a licensed Florida real estate professional who shares the options one-to-one.</p></li></ol><div className="hero-actions"><Link className="button" href="#inquiry">{CTA.agent}</Link>{homesLive?<Link className="text-link" href="/homes/">See what your budget buys <span>→</span></Link>:<Link className="text-link" href="#how-it-works">How matching works <span>→</span></Link>}</div></section>
    <IdentityCards />
    <section id="needs" className="wrap section"><div className="section-heading"><div><span className="eyebrow">01 / SHOP BY NEED</span><h2>Homes for sale<br/>by what you need.</h2></div><p>Each need opens a page of typical profiles with prices, scores and what to check before buying.</p></div><div className="intent-grid">{homeNeeds.map(({t,n,from},i)=><Link className={`intent-card${needAccent[t.slug] ?? ''}`} href={tagPath(t)} key={t.slug}><span className="intent-number">{String(i+1).padStart(2,'0')} / {n} PROFILES</span>{needMark[t.slug]}<strong className="home-card-title">{t.label}</strong><p>{t.need.toLowerCase()!==t.label.toLowerCase()&&`${t.need}. `}From {from}.</p>{t.slug==='arts-design-districts'&&<p className="ic-arts-line">Wynwood, Buena Vista and the Design District</p>}<span className="intent-arrow" aria-hidden="true">↗︎</span></Link>)}</div><div className="section-tail"><h3>Property-type guides</h3><div className="guide-links">{propertyTypes.map(({label,slug})=><Link key={slug} href={`/${slug}/`}>{label} <span>↗︎</span></Link>)}<Link href="/brickell-condos-under-1m/">Brickell condos under $1M <span>↗︎</span></Link><Link href="/brickell-condos-1m-2m/">Brickell condos $1M–$2M <span>↗︎</span></Link><Link href="/luxury-condos/">Brickell condos $2M+ <span>↗︎</span></Link><Link href="/brickell-key/">Brickell Key condos for sale <span>↗︎</span></Link></div></div></section>
    {lifestyleTags.length>0&&<section id="lifestyle" className="wrap section" aria-labelledby="lifestyle-heading"><div className="section-heading"><div><span className="eyebrow">LIFESTYLE</span><h2 id="lifestyle-heading">Find a home that fits<br/>your lifestyle.</h2></div><p>Each card lists home profiles in areas that score above 80 for that lifestyle, measured from the places within walking or driving reach.</p></div><div className="lifestyle-grid">{lifestyleTags.map(({t,n,img})=>{const photo=lifestyleImages[img];return <Link className="lifestyle-tile" href={tagPath(t)} key={t.slug}><picture><source type="image/avif" srcSet={`${imageSrc(img,480,'avif')} 480w, ${imageSrc(img,720,'avif')} 720w`} sizes="(max-width: 650px) 92vw, 300px" /><img src={imageSrc(img,480,'webp')} srcSet={`${imageSrc(img,480,'webp')} 480w, ${imageSrc(img,720,'webp')} 720w`} sizes="(max-width: 650px) 92vw, 300px" width={480} height={270} alt={photo?.alt ?? ''} loading="lazy" decoding="async" /></picture><span className="lifestyle-body"><span className="intent-number">{n} PROFILES</span><strong className="home-card-title">{t.label}</strong>{t.need.toLowerCase()!==t.label.toLowerCase()&&<span className="lifestyle-need">{t.need}.</span>}</span></Link>;})}</div><p className="micro">Photos are illustrative, from Unsplash ({[...new Set(lifestyleTags.map(x=>x.img))].map((k,i)=>{const c=lifestyleImages[k];return c?<span key={k}>{i>0&&', '}<a href={c.url} target="_blank" rel="noopener noreferrer">{c.author}</a></span>:null;})}). <Link href="/methodology/">How lifestyle scores work</Link>.</p></section>}
    <section id="areas" className="wrap section area-section"><div className="section-heading"><div><span className="eyebrow">02 / NEIGHBOURHOODS</span><h2>Brickell and Greater Miami,<br/>by popularity.</h2></div><p>Ordered by how often buyers search for each neighbourhood. Each page shows typical prices by budget.</p></div><div className="intent-grid area-grid">{homeAreas.map(({a,n,range,guide},i)=><div className="intent-card area-card" key={a}><span className="intent-number">{String(i+1).padStart(2,'0')} / {n} PROFILES</span><Link href={areaPath(a)} className="home-card-title">{areaDisplay(a)}</Link><p>{range}</p>{guide && <Link className="area-guide-link" href={guide.href}>{guide.label} ↗︎</Link>}<span className="intent-arrow" aria-hidden="true">↗︎</span></div>)}</div></section>
    <section id="ownership-costs" className="dark-band"><div className="wrap dark-grid"><div><span className="eyebrow">03 / OWNERSHIP ECONOMICS</span><h2>The price is one number.<br/><em>Ownership is several.</em></h2><p>Cash to close, taxes, insurance, association costs and a repair or furnishing reserve belong in the same decision across residential types. For a future project, distinguish projected from adopted charges.</p><Link className="light-link" href="/ownership-costs/">Explore total ownership costs ↗︎</Link><div className="cost-links">{costLinks.map(link=><Link key={link.href} href={link.href}>{link.label} ↗︎</Link>)}</div></div><Diagram kind="budget" /></div></section>
    <section id="buyer-resources" className="wrap section guides-section"><div className="section-heading"><div><span className="eyebrow">04 / BUYER GUIDES</span><h2>Make the next decision<br/>with evidence.</h2></div><p>The questions to settle before an offer, from funding to the documents that matter at closing.</p></div><div className="guide-links"><Link href="/brickell-condo-buyer-questions/">Brickell condo buyer questions: checks before an offer<span aria-hidden="true">↗︎</span></Link>{buyerSlugs.map(slug=>guides.find(g=>g.slug===slug)).filter((g):g is (typeof guides)[number]=>Boolean(g)).map(g=><Link key={g.slug} href={`/${g.slug}/`}>{g.title}<span aria-hidden="true">↗︎</span></Link>)}</div><div className="section-tail"><Link className="text-link" href="/buyer-guides/">View all buyer guides and comparisons <span>→</span></Link></div></section>
    <section id="brickell-faq" className="wrap section">
      <div className="section-heading">
        <div><span className="eyebrow">05 / BUYER FAQ</span><h2>Brickell condo buyer FAQ</h2></div>
        <p>How matching works, what the scores mean and what to check before you buy.</p>
        <ReviewedBy path="/" />
      </div>
      <div className="buyer-answers">
        {faqs.map(({ id, question, answer }) => (
          <div key={id} id={id}>
            <h3>{question}</h3>
            <p>{answer}</p>
          </div>
        ))}
      </div>
    </section>
    <div className="disclosure wrap">{site.disclosure}</div>
    <InquiryForm intent="home" submitLabel={CTA.agent} />
  </>;
}
