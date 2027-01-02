import { searchGuide, searchFaqs } from '@/lib/search-guide';
import { notFound } from 'next/navigation';
import Link from '@/components/SmartLink';
import type { Metadata } from 'next';
import { guides, guideBySlug } from '@/lib/content';
import { buyerSources, site } from '@/lib/site';
import { metadataFor, pageGraph, richDescription, StructuredData } from '@/lib/seo';
import { InquiryForm } from '@/components/InquiryForm';
import { SegmentList } from '@/components/SegmentList';
import { QuickRequest } from '@/components/QuickRequest';
import { Diagram } from '@/components/Diagrams';
import { matrices } from '@/lib/decision-matrices';
import { propertyTypeContent } from '@/lib/property-type-content';
import { buyerGuideContent } from '@/lib/buyer-guide-content';
import { residentialDetail, additionalDetails } from '@/lib/residential-content';
import { ExplorePropertyPaths } from '@/components/ExplorePropertyPaths';
import { guideTrail } from '@/lib/guide-trail';
import { Breadcrumb, ReviewedBy } from '@/components/PageMeta';
import { ProfileLinks } from '@/components/ProfileLinks';
import { guideFaqs } from '@/lib/guide-faqs';
import { marketExamples } from '@/lib/market-examples';
import { isBrickellArea } from '@/lib/market-segments';
import { usdShort } from '@/lib/research/area-access';
import { carFreeDetail, carFreeFaqs } from '@/lib/research/car-free-guide';
import { CAR_FREE_GUIDE } from '@/lib/research/car-free';
import { CarFreeFindings } from '@/components/CarFreeFindings';
import { dataGuideBySlug } from '@/lib/research/data-guides';
import { researchLinks } from '@/lib/research-links';
import { buildings, buildingsInArea, buildingPath, type Building } from '@/lib/buildings';
import { GuideFindings } from '@/components/GuideFindings';
import { CTA } from '@/lib/cta';

// Guides that rank for an area or segment list the building notebooks that belong to it.
const guideBuildings:Record<string,{heading:string;list:()=>Building[]}>={
  'brickell-key':{heading:'Building notebooks on Brickell Key',list:()=>buildingsInArea('key')},
  'south-brickell':{heading:'Building notebooks in South Brickell',list:()=>buildingsInArea('south')},
  'luxury-condos':{heading:'Branded and luxury building notebooks',list:()=>buildings.filter(b=>/branded|luxury|private/i.test(b.profile))},
};

export function generateStaticParams(){return guides.map(g=>({slug:g.slug}));}
export const dynamicParams=false;
// Search-result title and description for hub pages that already rank: written for the query, computed from the profile data.
const serpCopy:Record<string,()=>{title:string;description:string}>={
  'condos-for-sale':()=>{const c=marketExamples.filter(x=>isBrickellArea(x.area)&&(x.type==='condo'||x.type==='studio'));const lo=Math.min(...c.map(x=>x.priceMin));return {title:'Brickell Condos & Apartments for Sale: Prices by Area',description:[`Brickell condos for sale: ${c.length} typical condo profiles from ${usdShort(lo)} by neighbourhood and bedrooms, with HOA fees, taxes and building checks to compare.`,`Brickell condos for sale: ${c.length} typical condo profiles from ${usdShort(lo)} by neighbourhood and bedrooms, with costs to check.`].find(t=>t.length<=160)!};},
  'brickell-avenue':()=>{const k=marketExamples.filter(x=>x.area==='bay');const d=`Brickell Avenue condos for sale: ${k.length} typical bay-side profiles from ${usdShort(Math.min(...k.map(x=>x.priceMin)))} to ${usdShort(Math.max(...k.map(x=>x.priceMax)))}, plus noise, traffic and tower-age checks along the corridor.`;return {title:'Brickell Avenue Condos for Sale & Corridor Guide',description:k.length&&d.length<=160?d:'Brickell Avenue condos for sale and corridor guide: stretch by stretch, traffic and noise, older versus newer towers and what to check before buying.'};},
  'south-brickell':()=>{const k=marketExamples.filter(x=>x.area==='south');const d=`South Brickell condos for sale: ${k.length} typical profiles from ${usdShort(Math.min(...k.map(x=>x.priceMin)))} to ${usdShort(Math.max(...k.map(x=>x.priceMax)))}, plus quieter bay-side blocks, waterfront access and daily routes.`;return {title:'South Brickell Condos for Sale & Living Guide',description:k.length&&d.length<=160?d:'South Brickell condos for sale and living guide: quieter bay-side blocks, waterfront access, everyday routes and how building placement changes the decision.'};},
  'brickell-key-vs-brickell':()=>{const k=marketExamples.filter(x=>x.area==='key'),m=marketExamples.filter(x=>isBrickellArea(x.area)&&x.area!=='key');const r=(l:typeof k)=>`${usdShort(Math.min(...l.map(x=>x.priceMin)))}–${usdShort(Math.max(...l.map(x=>x.priceMax)))}`;const d=`Brickell Key or mainland Brickell? Island profiles run ${r(k)}, mainland ${r(m)}. Compare routine, bridge access and building checks.`;return {title:'Brickell Key vs Brickell: Which Is Better to Live In?',description:k.length&&m.length&&d.length<=160?d:'Brickell Key or mainland Brickell? Island pace and mainland convenience compared through routine, bridge access and building-level checks.'};},
  'penthouses':()=>{const ph=marketExamples.filter(x=>x.type==='penthouse');const b=ph.filter(x=>isBrickellArea(x.area));return {title:'Brickell Penthouses for Sale: Typical Prices & Checks',description:`Brickell penthouse profiles from ${usdShort(Math.min(...b.map(x=>x.priceMin)))} to ${usdShort(Math.max(...b.map(x=>x.priceMax)))}, ${ph.length} Miami penthouse profiles in all, plus the terrace and roof-rights checks before you buy.`};},
  'property-taxes':()=>({title:'Brickell Condo Property Taxes: Estimate Yours Before Buying',description:'Why the seller’s tax bill can mislead after a Miami-Dade condo purchase, how reassessment works, and how to estimate your own bill with the county tool.'}),
  'brickell-key':()=>{const k=marketExamples.filter(x=>x.area==='key');return {title:'Brickell Key Condos for Sale & Island Living Guide',description:k.length?`Brickell Key condos for sale: typical price bands from ${usdShort(Math.min(...k.map(x=>x.priceMin)))} to ${usdShort(Math.max(...k.map(x=>x.priceMax)))}, plus bridge access, the walking loop and documents to check.`:'Brickell Key condos for sale: island life, bridge access, the walking loop and the building documents to check before you buy.'};}
};
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{const {slug}=await params;const g=guideBySlug[slug];const sc=serpCopy[slug]?.();if(g&&sc)return metadataFor(`/${slug}/`,sc.title,sc.description,{article:true,image:`/${slug}/opengraph-image/`});return g?metadataFor(`/${slug}/`,g.title,richDescription(g.description,['Independent Brickell buyer guide; no MLS listings or prices shown.','Independent Brickell buyer guide; no MLS listings.','No MLS listings or prices shown.']),{article:true,image:`/${slug}/opengraph-image/`}):{};}

export default async function GuidePage({params}:{params:Promise<{slug:string}>}) {
  const {slug}=await params;const g=guideBySlug[slug];if(!g)notFound();
  const related=guides.filter(x=>x.slug!==slug&&(x.budget===g.budget||x.type===g.type)).slice(0,3);
  const diagram=slug==='hoa-fees'?'hoa':slug==='brickell-vs-downtown-miami'?'comparison':slug==='new-construction'?'construction':slug==='buying-a-home-in-brickell'?'journey':['condos-for-sale','brickell-condos-under-1m'].includes(slug)?'budget':null;
  const dg=dataGuideBySlug(slug);
  const matrix=matrices[slug];
  const propertyDetail=propertyTypeContent[slug];
  const detail=propertyDetail??buyerGuideContent[slug]??residentialDetail[slug]??additionalDetails[slug]??(slug===CAR_FREE_GUIDE?carFreeDetail:undefined)??dg?.detail;
  const trail=guideTrail(g);
  const topic=g.title.split(':')[0];
  const faqs=slug===searchGuide.slug?searchFaqs:undefined;
  const gFaqs=(slug===CAR_FREE_GUIDE?carFreeFaqs:dg?.faqs??guideFaqs[slug]??[]).map((f,i)=>({id:`guide-faq-${i+1}`,...f}));
  return <>
    <StructuredData data={pageGraph({path:`/${slug}/`,name:g.title,description:g.description,trail,kind:'article',sourceKeys:g.sourceKeys,faqs:faqs??(gFaqs.length?gFaqs:undefined)})} />
    <div className="wrap page-header"><Breadcrumb trail={trail} /><span className="eyebrow">THE BRICKELL BUYER’S NOTEBOOK / {g.eyebrow.toUpperCase()}</span><h1>{g.title}</h1><p className="page-deck">{g.description}</p><ReviewedBy path={`/${slug}/`} /><Link className="button" href="/#need-matcher">{CTA.match} <span aria-hidden="true">↗︎</span></Link></div>
    <ProfileLinks slug={slug} />
    <div className="wrap article-layout"><article><section className="quick-answer" aria-labelledby="quick-answer"><h2 id="quick-answer">Quick answer: {topic}</h2><p>{g.decision} Start by checking: {g.checks[0].charAt(0).toLowerCase()+g.checks[0].slice(1)}</p></section>{slug===CAR_FREE_GUIDE&&<CarFreeFindings />}{dg?.findings&&<GuideFindings f={dg.findings} />}<div className="article-mark">01 — THE FRAMEWORK</div><h2>{detail?.headline??`Where to start: ${topic}`}</h2><p>{detail?detail.intro:`${g.lead} A useful comparison begins with what you can verify about the building and the actual unit. This guide is an editorial framework; it does not display current listings or suggest an available property at a stated price.`}</p><div className="article-mark">02 — WHAT TO CHECK</div><h2>Three checks for {topic}</h2><div className="checklist">{g.checks.map((c,i)=><div key={c}><span>0{i+1}</span><p>{c}</p></div>)}</div>{detail?.sections.map((section,i)=><section className="property-detail" key={section.heading}><div className="article-mark">0{i+3} — BUYER DECISION</div><h2>{section.heading}</h2><p>{section.text}</p><ul>{section.checks.map(check=><li key={check}>{check}</li>)}</ul></section>)}{matrix&&<section className="decision-matrix"><span className="eyebrow">THE BUYER SCORECARD</span><h2>{matrix.heading}</h2><p>{matrix.intro}</p><div className="table-scroll"><table><thead><tr><th>Compare</th><th>Ask for</th><th>Why it matters</th></tr></thead><tbody>{matrix.rows.map(([label,evidence,reason])=><tr key={label}><th scope="row">{label}</th><td>{evidence}</td><td>{reason}</td></tr>)}</tbody></table></div></section>}{diagram&&<Diagram kind={diagram} />}<div className="article-mark">{detail?'06':'03'} — BEFORE YOU DECIDE</div><h2>Before you decide: {topic}</h2><p>{g.decision}</p><p>{detail?detail.brief:'Ask for the most recent association documents, confirm the unit’s legal details and use independent professionals where legal, tax, insurance or financing questions affect your purchase.'}</p>{researchLinks[slug]&&<p className="research-links">From the research: {researchLinks[slug].map((l,i)=><span key={l.href}>{i>0?'; ':''}<Link href={l.href}>{l.label}</Link> ({l.why})</span>)}.</p>}{guideBuildings[slug]&&guideBuildings[slug].list().length>0&&<section className="guide-buildings" aria-labelledby="guide-buildings-heading"><h2 id="guide-buildings-heading">{guideBuildings[slug].heading}</h2><p>Each notebook collects the source-linked facts, documents and buyer questions for one building; none shows listings.</p><ul>{guideBuildings[slug].list().map(b=><li key={b.slug}><Link href={buildingPath(b)}>{b.name}</Link> ({b.profile.toLowerCase()}, {b.area})</li>)}</ul></section>}{propertyDetail&&<ExplorePropertyPaths explore={propertyDetail.explore} topic={topic} />}{detail&&!propertyDetail&&<section className="property-paths"><span className="eyebrow">CONTINUE THE RESEARCH</span><h2>Related decisions: {topic}</h2><div className="index-links">{detail.related.map(link=><Link key={link.href} href={link.href}><b>{link.label} ↗︎</b></Link>)}</div></section>}{faqs&&<section className="search-faq" aria-labelledby="search-faq-heading"><span className="eyebrow">BRICKELL CONDO SEARCH / 15 QUESTIONS</span><h2 id="search-faq-heading">Brickell condo search questions, answered.</h2><p>Use these answers to connect a listing search with the documents and decisions behind a purchase.</p><nav aria-label="Condo search questions"><ol>{faqs.map(faq=><li key={faq.id}><a href={`#${faq.id}`}>{faq.question}</a></li>)}</ol></nav>{faqs.map(faq=><section key={faq.id} id={faq.id}><h3>{faq.question}</h3><p>{faq.answer}</p><ul>{faq.links.map(link=><li key={link.href}>{link.href.startsWith('/')?<Link href={link.href}>{link.label} ↗︎</Link>:<a href={link.href} target="_blank" rel="noopener noreferrer">{link.label} ↗︎</a>}</li>)}</ul></section>)}</section>}{gFaqs.length>0&&<section className="search-faq" aria-labelledby="guide-faq-heading"><span className="eyebrow">BUYER QUESTIONS</span><h2 id="guide-faq-heading">Buyer questions: {topic}</h2>{gFaqs.map(f=><section key={f.id} id={f.id}><h3>{f.question}</h3><p>{f.answer}</p></section>)}</section>}{g.sourceKeys&&<div className="sources"><strong>Further reading / primary sources</strong>{g.sourceKeys.map(k=><a key={k} href={buyerSources[k].url} target="_blank" rel="noopener noreferrer">{buyerSources[k].label} ↗︎</a>)}</div>}</article><aside><div className="aside-card"><span className="eyebrow">YOUR SHORTLIST</span><h3>{propertyDetail?'Make your search specific.':'Get the right questions answered.'}</h3><p>{detail?detail.brief:'Share budget, property type and timing. Request current options matched to your brief.'}</p><Link className="button" href="#inquiry">{CTA.agent}</Link></div><div className="aside-link"><strong>RELATED READING</strong>{detail?detail.related.map(link=><Link href={link.href} key={link.href}>{link.label} ↗︎</Link>):related.map(x=><Link href={`/${x.slug}/`} key={x.slug}>{x.title} ↗︎</Link>)}</div></aside></div>
    {slug==='condos-for-sale'&&<><SegmentList heading="Brickell condos available, grouped and anonymized" /><QuickRequest intent="condos-for-sale-quick" heading="Tell us your budget. We send you matching Brickell condos privately." cta="Send me matching condos" /></>}
    <div className="wrap disclosure">{site.disclosure}</div><InquiryForm intent={g.intent} budget={['under-1m','1m-2m','2m-plus'].includes(g.budget)?g.budget:''} propertyType={g.type==='luxury condo'?'luxury residence':g.type==='waterfront condo'?'waterfront residence':['condo','luxury residence','waterfront residence','penthouse','new construction','branded residence','resale'].includes(g.type)?g.type:''} origin={g.origin} heading={propertyDetail?.formHeading??`Ask us about ${topic}`} description={propertyDetail?.formDescription} />
  </>;
}
