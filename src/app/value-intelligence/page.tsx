import type { Metadata } from 'next';
import Link from '@/components/SmartLink';
import { metadataFor, pageGraph, StructuredData } from '@/lib/seo';
import { Breadcrumb } from '@/components/PageMeta';
import { BannerPicture } from '@/components/BannerPicture';
import { InquiryForm } from '@/components/InquiryForm';
import { PageFaq } from '@/components/PageFaq';
import { areaBanners } from '@/lib/area-banners';
import { site } from '@/lib/site';
import { CAR_FREE_PATH } from '@/lib/research/car-free';

// Teaser for a feature in development. No numbers, prices or sample results until the tools are built and sourced.
const path = '/value-intelligence/';
const title = 'Value Intelligence: Miami Home Value Tools (Coming Soon)';
const description = 'Value Intelligence is coming soon: compare Miami property prices, neighbourhoods and ownership costs to see where your budget delivers the most.';
const trail = [{ name: 'Home', path: '/' }, { name: 'Value Intelligence', path }];

export const metadata: Metadata = metadataFor(path, title, description);

const star = (x: number, y: number, r: number) => `M${x} ${y - r}C${x + r * .18} ${y - r * .18} ${x + r * .18} ${y - r * .18} ${x + r} ${y}C${x + r * .18} ${y + r * .18} ${x + r * .18} ${y + r * .18} ${x} ${y + r}C${x - r * .18} ${y + r * .18} ${x - r * .18} ${y + r * .18} ${x - r} ${y}C${x - r * .18} ${y - r * .18} ${x - r * .18} ${y - r * .18} ${x} ${y - r}Z`;
const earlyHeading = <><span className="vi-grad-text">Get early access to Value Intelligence</span><svg className="vi-stars" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
  <defs><linearGradient id="vi-star-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7b2ff7" /><stop offset=".5" stopColor="#c13fd8" /><stop offset="1" stopColor="#16c6c9" /></linearGradient></defs>
  <path className="ic-star s1" d={star(14, 9, 7)} /><path className="ic-star s2" d={star(5, 16, 3.2)} /><path className="ic-star s3" d={star(20, 19, 1.8)} /></svg></>;

const features = [
  { title: 'Compare value', text: 'See how prices compare.' },
  { title: 'Explore your budget', text: 'Discover what you can buy.' },
  { title: 'Compare locations', text: 'Find better-value areas.' },
  { title: 'Calculate ownership', text: 'Understand the real costs.' }
];
const roadmap = [
  { title: 'Value for Money Score', text: 'One score for how much space and outlook a price band buys, compared with similar homes.' },
  { title: 'Price per Sq Ft Benchmark', text: 'Typical price per square foot by neighbourhood, layout and floor band, with its data date.' },
  { title: 'What Your Budget Buys', text: 'Set a budget and see the layouts, sizes and areas it typically reaches.' },
  { title: 'Compare Neighborhoods', text: 'Put two or three neighbourhoods side by side on price, size and daily access.' },
  { title: 'Total Ownership Cost', text: 'Price plus taxes, association fees, insurance and closing costs in one monthly view.' },
  { title: 'Building Value Comparison', text: 'Compare buildings on what you get for the money, with the documents to verify.' }
];
const today = [
  { href: '/homes/', title: 'Homes by budget', text: 'Typical profiles ranked by your needs and budget.' },
  { href: '/homes/#neighbourhoods', title: 'Neighbourhood price pages', text: 'Price bands and profiles for each Miami area.' },
  { href: '/ownership-costs/', title: 'Ownership costs guide', text: 'Everything to budget for beyond the price.' },
  { href: '/property-taxes/', title: 'Property taxes after purchase', text: 'How taxes reset when you buy.' },
  { href: CAR_FREE_PATH, title: 'Car-Free Living Index', text: 'Neighbourhoods ranked by walk access to rail and daily needs.' }
];

const faqs = [
  { id: 'faq-what', question: 'What is Value Intelligence?', answer: 'A set of tools in development for comparing what a budget buys across Miami: price per square foot by area and layout, total monthly ownership cost and side-by-side neighbourhood comparisons. It is not live yet and shows no sample results.' },
  { id: 'faq-now', question: 'What can I use today?', answer: 'The homes-by-budget profiles, the neighbourhood price pages, the ownership costs and property tax guides and the Car-Free Living Index already cover parts of the same questions with typical bands and their data dates.' },
  { id: 'faq-data', question: 'Will it value a specific home?', answer: 'No. Like the rest of the site it will work with typical bands for an area, layout and floor range, with the source and date of each figure. A specific residence is checked only after an inquiry.' },
  { id: 'faq-notify', question: 'How do I hear when it launches?', answer: 'Use the form on this page with your budget and the areas you are comparing. You will be told when it launches and can ask for matching options in the meantime.' }
];

export default function ValueIntelligencePage() {
  const b = areaBanners.downtown!;
  return <>
    <StructuredData data={pageGraph({ path, name: title, description, trail, faqs })} />
    <div className="wrap vi-page">
      <Breadcrumb trail={trail} />
      <section className="vi-card" aria-labelledby="vi-title">
        <div className="vi-media">
          <BannerPicture className="vi-photo" alt={b.images.alt} sizes="(max-width: 1100px) 100vw, 1100px"
            wide={{ src: b.images.wide, width: 2400, height: 900 }} mobile={{ src: b.images.mobile, width: 900, height: 1000, media: '(max-width: 650px)' }} />
          <p className="vi-credit">Photo: <a href={b.credit.url} target="_blank" rel="noopener noreferrer">{b.credit.author} / {b.credit.source}</a></p>
        </div>
        <div className="vi-body">
          <p className="vi-tags"><span className="vi-soon">Very soon</span><span className="vi-eyebrow">Value Intelligence</span></p>
          <h1 id="vi-title">Make your money go further in Miami.</h1>
          <p className="vi-deck">Compare property prices, neighbourhoods and ownership costs. Discover where your budget delivers the greatest value.</p>
          <ul className="vi-features">{features.map(f => <li key={f.title}><b>{f.title}</b><span>{f.text}</span></li>)}</ul>
          <div className="vi-cta">
            <p>Find the best value for your budget.</p>
            <a className="button" href="#inquiry">Explore Value Intelligence <span aria-hidden="true">↗︎</span></a>
            <small>Launching very soon. Leave your details for early access.</small>
          </div>
        </div>
      </section>

      <section className="vi-section" aria-labelledby="vi-coming">
        <span className="eyebrow">In development</span>
        <h2 id="vi-coming">What is coming to Value Intelligence</h2>
        <ol className="vi-roadmap">{roadmap.map((r, i) => <li key={r.title}><span className="vi-num">{String(i + 1).padStart(2, '0')}</span><div><b>{r.title}</b><p>{r.text}</p></div><span className="vi-soon vi-soon-sm">Coming soon</span></li>)}</ol>
        <p className="vi-note">Each tool will publish its method, sources and data date, like our <Link href={CAR_FREE_PATH}>Car-Free Living Index</Link>. Typical market bands only, never specific listings.</p>
      </section>

      <section className="vi-section" aria-labelledby="vi-today">
        <span className="eyebrow">Available today</span>
        <h2 id="vi-today">Start comparing value now</h2>
        <div className="index-links">{today.map(t => <Link key={t.href} href={t.href}><b>{t.title} ↗︎</b><span>{t.text}</span></Link>)}</div>
      </section>
    </div>
    <PageFaq items={faqs} eyebrow="VALUE INTELLIGENCE / QUESTIONS" heading="Questions about Value Intelligence" />
    <div className="wrap disclosure">{site.disclosure}</div>
    <InquiryForm intent="value-intelligence" heading={earlyHeading} description="Tell us your budget and the areas you are comparing. We will let you know when Value Intelligence launches and can share matching options now." submitLabel="Notify me when it launches" />
  </>;
}
