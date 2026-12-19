import type { Metadata } from 'next';
import Link from '@/components/SmartLink';
import { DM_Sans, Manrope } from 'next/font/google';
import { Analytics } from '@/components/Analytics';
import { Attribution } from '@/components/Attribution';
import { WebVitals } from '@/components/WebVitals';
import { TrackLink } from '@/components/TrackLink';
import { StructuredData, siteGraph } from '@/lib/seo';
import { site } from '@/lib/site';
import { defaultLocale } from '@/lib/i18n';
import { homesLive as homesHasContent } from '@/lib/homes';
import { areaInfo, areaPath, publishedAreas } from '@/lib/areas';
import './globals.css';
import { NavAutoClose } from '@/components/NavAutoClose';
import { CompareTray } from '@/components/CompareTray';

const dmSans = DM_Sans({ subsets: ['latin'], display: 'swap', variable: '--font-dm-sans' });
const manrope = Manrope({ subsets: ['latin'], display: 'swap', variable: '--font-manrope' });

export const metadata:Metadata={
  metadataBase:new URL(site.origin),
  title:{default:'Brickell & Greater Miami Homes for Sale | Matched to Budget',template:'%s | Brickell Homes For Sale'},
  description:site.description,
  applicationName:site.name,
  alternates:{types:{'application/rss+xml':'/feed.xml'}},
  robots:{index:true,follow:true,googleBot:{index:true,follow:true,'max-image-preview':'large','max-snippet':-1,'max-video-preview':-1}},
  formatDetection:{telephone:false,email:false,address:false},
  verification:{google:process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,other:process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION?{'msvalidate.01':process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION}:undefined}
};

// /homes/ is noindex until market segments are published, so it is only linked once they are.
const homesLive=homesHasContent();

export default function RootLayout({children}:{children:React.ReactNode}) {
  const email=process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  const whatsapp=process.env.NEXT_PUBLIC_WHATSAPP_URL;
  return <html lang={defaultLocale.code} className={`${dmSans.variable} ${manrope.variable}`}><body>
    <a className="skip-link" href="#main">Skip to content</a><StructuredData data={siteGraph()} />
    <Analytics /><Attribution />
    <WebVitals />
    <NavAutoClose />
    <header className="header"><div className="wrap nav"><Link className="brand" href="/"><span className="brand-icon" aria-hidden="true">B<span>.</span></span><span>BRICKELL <b>HOMES</b><small>BUYER INTELLIGENCE</small></span></Link><nav className="desktop-nav" aria-label="Primary">{homesLive&&<Link href="/homes/">Matches</Link>}<Link href="/homes/#neighbourhoods">Neighbourhoods</Link><Link href="/#needs">Needs</Link><Link href="/buyer-guides/">Buyer guides</Link><Link href="/origin-hub/">Origin Hub</Link><Link href="/value-intelligence/" className="nav-soon">Value Intelligence <span className="vi-pill">Soon</span></Link><details className="trust-nav"><summary>Trust</summary><div className="trust-menu"><Link href="/about/">About</Link><Link href="/methodology/">Methodology</Link><Link href="/editorial-standards/">Editorial standards</Link><Link href="/disclosures/">Disclosures</Link><Link href="/privacy/">Privacy</Link></div></details></nav><details className="mobile-nav"><summary>Menu</summary><nav aria-label="Mobile primary"><Link className="mobile-nav-cta" href="/#inquiry">Find my home ↗︎</Link>{homesLive&&<Link href="/homes/">Matches</Link>}<Link href="/homes/#neighbourhoods">Neighbourhoods</Link><Link href="/#needs">Needs</Link><Link href="/buyer-guides/">Buyer guides</Link><Link href="/origin-hub/">Origin Hub</Link><Link href="/value-intelligence/" className="nav-soon">Value Intelligence <span className="vi-pill">Soon</span></Link><Link href="/about/">About</Link><Link href="/methodology/">Methodology</Link><Link href="/editorial-standards/">Editorial standards</Link><Link href="/disclosures/">Disclosures</Link><Link href="/privacy/">Privacy</Link></nav></details><Link className="nav-cta" href="/#inquiry">Find my home <span>↗︎</span></Link></div></header>
    <main id="main">{children}</main>
    <CompareTray />
    <footer className="footer"><div className="wrap footer-grid"><div><Link className="brand footer-brand" href="/"><span className="brand-icon" aria-hidden="true">B<span>.</span></span><span>BRICKELL <b>HOMES</b><small>BUYER INTELLIGENCE</small></span></Link><p>{site.disclosure}</p></div><div><strong>EXPLORE</strong><Link href="/condos-for-sale/">Condos</Link><Link href="/waterfront-condos/">Waterfront</Link><Link href="/luxury-condos/">Luxury residences</Link><Link href="/penthouses/">Penthouses</Link><Link href="/new-construction/">New construction</Link><Link href="/branded-residences/">Branded residences</Link><Link href="/resale-properties/">Resale</Link><Link href="/origin-hub/">Origin Hub: buying from elsewhere</Link></div><div><strong>AREAS & BUILDINGS</strong>{publishedAreas().slice(0, 6).map(a => <Link key={a} href={areaPath(a)}>{areaInfo[a].name}</Link>)}<Link href="/brickell-key/">Brickell Key</Link><Link href="/brickell-avenue/">Brickell Avenue</Link><Link href="/south-brickell/">Living in South Brickell</Link><Link href="/buildings/">Building guides</Link><Link href="/buyer-guides/">Buyer guides</Link></div><div><strong>TRUST</strong><Link href="/about/">About</Link><Link href="/methodology/">Methodology</Link><Link href="/research/">Research</Link><Link href="/value-intelligence/">Value Intelligence (soon)</Link><Link href="/editorial-standards/">Editorial standards</Link><Link href="/disclosures/">Disclosures</Link><Link href="/privacy/">Privacy</Link></div><div><strong>CONTACT</strong>{email&&<TrackLink href={`mailto:${email}`} kind="email_click">Email us ↗︎</TrackLink>}{whatsapp&&<TrackLink href={whatsapp} kind="whatsapp_click">WhatsApp ↗︎</TrackLink>}<Link href="/#inquiry">Buyer inquiry ↗︎</Link><Link href="/privacy/">Privacy</Link></div></div><div className="wrap footer-base"><span>© {new Date().getFullYear()} Brickell Homes For Sale</span><span>Brickell &amp; Miami home matching • Miami, Florida</span></div></footer>
  </body></html>;
}
