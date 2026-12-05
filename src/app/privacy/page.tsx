import type { Metadata } from 'next';
import Link from '@/components/SmartLink';
import { metadataFor, pageGraph, StructuredData } from '@/lib/seo';
import { Breadcrumb } from '@/components/PageMeta';

const path = '/privacy/';
const title = 'Privacy notice';
const description = 'What Brickell Homes For Sale collects when you match homes or send an inquiry, who receives it, analytics and cookies, and how to ask for deletion.';
const trail = [{ name: 'Home', path: '/' }, { name: title, path }];
const contact = process.env.NEXT_PUBLIC_CONTACT_EMAIL;

export const metadata: Metadata = metadataFor(path, title, description);

const sections: { heading: string; body: React.ReactNode }[] = [
  { heading: 'Who this notice covers', body: <p>This notice explains how brickellhomesforsale.com handles information when you browse, use the need matcher or send a buyer inquiry. The site matches buyer needs with typical home profiles and anonymized market segments; it does not list specific properties.</p> },
  { heading: 'What you give us in the inquiry form', body: <><p>When you submit the form, we receive:</p><ul>
    <li><strong>Contact details:</strong> name, email, phone or WhatsApp number and country.</li>
    <li><strong>Your brief:</strong> budget range, bedrooms, home type, floor preference, purpose (own use, second home or investment), preferred area or building, timeline, payment preference and your message.</li>
    <li><strong>Match context:</strong> the needs you selected and, if you started from a profile or segment, its code (for example BHM-12).</li>
    <li><strong>Where the request came from:</strong> the page you sent it from, the page’s topic and any campaign tags (UTM source, medium and campaign) in the link you followed.</li>
  </ul><p>Please do not put bank, passport or other sensitive details in the message field.</p></> },
  { heading: 'What is collected automatically', body: <ul>
    <li><strong>Campaign tags</strong> from the link you arrived on are kept in your browser’s session storage for that visit only, so they can be attached to an inquiry. They are cleared when you close the tab.</li>
    <li><strong>IP address:</strong> used briefly in server memory to limit repeated form submissions and block spam. It is not stored with your inquiry.</li>
    <li><strong>Needs and budget in links:</strong> when you use the matcher, your choices may appear in the page address (for example <code>?needs=…&amp;max=…</code>) so results can be shared or reopened. They do not identify you.</li>
  </ul> },
  { heading: 'How we use it', body: <ul>
    <li>To reply to your request and send options that match your needs and budget.</li>
    <li>To introduce qualified buyers to a licensed Florida real estate professional, who contacts you directly under their own name and license.</li>
    <li>To understand which pages and tools help buyers, using aggregated analytics.</li>
    <li>To keep the form safe from spam and abuse.</li>
  </ul> },
  { heading: 'Who receives your information', body: <ul>
    <li><strong>Formspree</strong>, the form-processing service that delivers inquiries to the site operator.</li>
    <li><strong>A licensed Florida real estate professional</strong>, when your request is qualified, so they can present matching options one-to-one. Ask them to identify their company, license and relationship before relying on their services.</li>
    <li><strong>Google</strong>, for Google Analytics 4 (see below).</li>
  </ul> },
  { heading: 'Analytics and cookies', body: <><p>The site uses Google Analytics 4. The script loads after your first interaction or a short delay and sets Google Analytics cookies (such as <code>_ga</code>) to count visits. We record events such as need and budget selections, profile and filter clicks, form start and form submission, with the page and topic. Your name, email, phone and message are never sent to Google Analytics.</p><p>You can block or delete cookies in your browser settings, or use Google’s <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer">Analytics opt-out add-on ↗︎</a>. The site works without analytics cookies.</p></> },
  { heading: 'How long we keep it', body: <p>Inquiries are kept only as long as needed to respond, follow up on your search and meet legal or record-keeping duties, and are deleted on request unless the law requires otherwise. Analytics data is kept under the Google Analytics retention setting for this property.</p> },
  { heading: 'Your choices', body: <><p>You can ask to see, correct or delete the information we hold about you, or ask us to stop contacting you. You can also ask a professional you were introduced to for their own records to be deleted.</p><p>{contact ? <>Email <a href={`mailto:${contact}`}>{contact}</a> with “Privacy request” in the subject.</> : <>Send the <Link href="/#inquiry">inquiry form</Link> with “Privacy request” at the start of the message, using the same email you used before.</>} We reply within 30 days.</p></> },
  { heading: 'Security', body: <p>The site is served only over HTTPS. The form checks every field, limits repeated submissions and confirms success only after the receiving service accepts the inquiry. No method of transmission or storage is completely secure, so please share only what your request needs.</p> },
  { heading: 'Children and changes', body: <p>The site is for adult home buyers and is not directed at children. If this notice changes materially, we update the date below.</p> }
];

export default function Privacy() {
  return <>
    <StructuredData data={pageGraph({ path, name: title, description, trail })} />
    <div className="wrap page-header legal">
      <Breadcrumb trail={trail} />
      <h1>{title}</h1>
      <p>Last substantively updated <time dateTime="2026-12-02">2 December 2026</time></p>
      {sections.map(s => <section key={s.heading}><h2>{s.heading}</h2>{s.body}</section>)}
    </div>
  </>;
}
