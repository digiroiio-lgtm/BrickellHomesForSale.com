import Link from '@/components/SmartLink';
import { InquiryForm } from '@/components/InquiryForm';
import { pageGraph, StructuredData } from '@/lib/seo';
import { Breadcrumb, ReviewedBy } from '@/components/PageMeta';
import { trust } from '@/lib/trust-content';

// Trust and research pages cross-link (the current page is left out).
const trustLinks=[{href:'/about/',label:'About'},{href:'/methodology/',label:'Methodology'},{href:'/editorial-standards/',label:'Editorial standards'},{href:'/research/',label:'Original research'},{href:'/disclosures/',label:'Disclosures'},{href:'/privacy/',label:'Privacy'}];

export function TrustPage({slug}:{slug:keyof typeof trust}) {
 const item=trust[slug];
 return <><StructuredData data={pageGraph({path:`/${slug}/`,name:item.title,description:item.description,trail:[{name:'Home',path:'/'},{name:item.title,path:`/${slug}/`}],kind:slug==='about'?'about':'page'})}/><div className="wrap page-header legal"><Breadcrumb trail={[{name:'Home',path:'/'},{name:item.title,path:`/${slug}/`}]}/><span className="eyebrow">TRANSPARENCY / BRICKELL</span><h1>{item.title}</h1><p className="page-deck">{item.intro}</p><ReviewedBy path={`/${slug}/`} />{item.sections.map(section=><section key={section.heading}><h2>{section.heading}</h2><p>{section.text}</p></section>)}<p>{trustLinks.filter(l=>l.href!==`/${slug}/`).map((l,i)=><span key={l.href}>{i>0?' · ':''}<Link className="text-link" href={l.href}>{l.label} ↗︎</Link></span>)}</p></div><InquiryForm intent={slug}/></>;
}
