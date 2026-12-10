import { dataGuideBySlug } from './research/data-guides';
import { guideFaqs } from './guide-faqs';
import { ORIGIN_HUB_PATH, marketPath, publishedMarkets, marketSignals, sourceById, fmtSignal } from './origin/data';
import { originPages } from './origin/pages';
import { articlePath, publishedArticles } from './origin/articles';
import { searchGuide, searchFaqs } from './search-guide';
import { guides, guideBySlug } from './content';
import { buildings } from './buildings';
import { buyerSources, site } from './site';
import { trust } from './trust-content';
import { priceRange, publishedSegments, segmentPath, segmentTitle } from './market-segments';
import { homesLive } from './homes';
import { marketExamples } from './market-examples';
import { profilesForTag, publishedTags, tagPath } from './tags';
import { areaDescription, areaFaqs, areaH1, areaInfo, areaPath, areaTitle, publishedAreas } from './areas';
import { profileFaqs, profileH1, profilePath, profileScore, scoreNote, snapshotLabel } from './profiles';
import { propertyTypeContent } from './property-type-content';
import { buyerGuideContent } from './buyer-guide-content';
import { residentialDetail, additionalDetails } from './residential-content';
import { matrices } from './decision-matrices';
import { latestRevision, revisionDate } from './seo';
import { CAR_FREE_PATH, RESEARCH_PATH, carFreeAreas, carFreeMeta, weights } from './research/car-free';

const groups: { heading: string; slugs: string[] }[] = [
  { heading: 'Property types', slugs: ['condos-for-sale', 'luxury-condos', 'waterfront-condos', 'penthouses', 'new-construction', 'branded-residences', 'high-rise-residences', 'resale-properties', 'pre-construction'] },
  { heading: 'Daily life and access', slugs: ['living-in-brickell-without-a-car', 'where-to-live-if-you-work-in-brickell', 'schools-near-brickell', 'waterfront-living-in-miami', 'living-near-a-marina-in-miami', 'where-to-live-in-miami-by-lifestyle', 'miami-neighbourhoods-for-parks-and-fitness', 'miami-neighbourhoods-for-arts-and-culture', 'living-near-miami-international-airport'] },
  { heading: 'Budget and building checks', slugs: ['what-can-you-buy-in-brickell-by-budget', 'condo-milestone-inspections-and-reserve-studies', 'warrantable-vs-non-warrantable-condos', 'miami-flood-zones-by-neighbourhood', 'brickell-vs-edgewater', 'most-affordable-neighbourhoods-near-brickell', 'buying-a-house-near-brickell'] },
  { heading: 'Brickell areas', slugs: ['brickell-key', 'brickell-avenue', 'brickell-core', 'south-brickell', 'brickell-bay-drive', 'north-brickell-miami-river'] },
  { heading: 'Budget bands (editorial frameworks, no prices or listings)', slugs: ['brickell-condos-under-1m', 'brickell-condos-1m-2m'] },
  { heading: 'Ownership costs and financing', slugs: ['ownership-costs', 'hoa-fees', 'property-taxes', 'condo-insurance', 'brickell-condo-special-assessments', 'closing-costs', 'financing', 'brickell-condo-mortgage-requirements', 'cash-vs-financing-brickell-condo'] },
  { heading: 'Buying process and due diligence', slugs: ['buying-a-home-in-brickell', 'pre-construction-buying-process', 'brickell-condo-closing-process', 'brickell-condo-application-approval', 'brickell-condo-rental-restrictions', 'brickell-condo-pet-rules', 'buying-a-miami-condo-remotely'] },
  { heading: 'Buyer types', slugs: ['foreign-buyers', 'primary-residence-brickell', 'second-home-brickell', 'investment-properties-brickell'] },
  { heading: 'Comparisons', slugs: ['brickell-vs-downtown-miami', 'brickell-key-vs-brickell', 'new-construction-vs-resale', 'waterfront-vs-inland-brickell', 'condo-vs-branded-residence', 'brickell-vs-miami-beach', 'coral-gables-vs-coconut-grove'] }
];

const url = (path: string) => `${site.origin}${path}`;
// Questions buyers search most (Semrush, US, December 2026), each answered in one line from the page's own FAQ.
const keyQuestionSlugs = ['condos-for-sale', 'penthouses', 'brickell-key', 'brickell-vs-downtown-miami', 'brickell-vs-edgewater', 'brickell-key-vs-brickell'];
function keyQuestions(): string[] {
  return keyQuestionSlugs.flatMap(slug => {
    const g = guideBySlug[slug] ?? dataGuideBySlug(slug)?.guide;
    const f = guideFaqs[slug]?.[0] ?? dataGuideBySlug(slug)?.faqs[0];
    return g && f ? [`- [${f.question}](${url(`/${slug}/`)}): ${f.answer}`] : [];
  });
}
const grouped = new Set(groups.flatMap(g => g.slugs));
const orderedGroups = () => {
  const rest = guides.filter(g => !grouped.has(g.slug)).map(g => g.slug);
  return [...groups, { heading: 'More buyer research', slugs: rest }].filter(g => g.slugs.length);
};

const summary = `> ${site.description} ${site.disclosure}`;
const caveats = [
  'This website does not display MLS or IDX inventory. Guide and building pages are editorial and contain no prices or availability.',
  'This site does not list or advertise specific properties. Pages under /homes/ are anonymized market segments, each summarising at least three comparable options by area, layout, floor band, size band and price band. Qualified buyers are introduced to a licensed Florida real estate professional.',
  'Facts about condominium rules, fees, assessments, rental and pet policies, and project status must be verified in current association or developer documents. Each page links its primary sources.'
];

export function llmsTxt(): string {
  const lines = [`# ${site.name}`, '', summary, '', ...caveats.map(c => `- ${c}`), '', `Last updated: ${latestRevision()}`, `Sitemap: ${url('/sitemap.xml')}`, `Full text of every guide: ${url('/llms-full.txt')}`, `Feed: ${url('/feed.xml')}`, ''];
  // Curated map for AI assistants: what the site is, how scores work, then entry points by intent.
  { const kq = keyQuestions(); if (kq.length) lines.push('## Key buyer questions, answered', ...kq, ''); }
  if (homesLive()) {
    lines.push('## How matching works',
      `- [Brickell and Greater Miami condos and homes for sale by budget](${url('/homes/')}): pick needs and a budget range; typical profiles are ranked by "your match".`,
      `- Your match % = ${'50% share of the chosen needs a profile meets, 30% budget fit (only a real price-band overlap counts as in budget), 20% Profile Score'}. It changes with each search.`,
      `- ${scoreNote}`,
      `- Typical profiles are banded from the public Miami market (${snapshotLabel}); they describe what a budget usually buys and are not specific homes or offers.`, '');
    lines.push('## Neighbourhoods (ordered by search popularity)', ...publishedAreas().map(a => `- [${areaTitle(a)}](${url(areaPath(a))}): ${areaDescription(a)}`), '');
    lines.push('## Homes by need', ...publishedTags().map(t => `- [${t.title}](${url(tagPath(t))}): ${t.description}`), '');
  }
  const segments = publishedSegments();
  if (segments.length) {
    lines.push('## Anonymized market segments');
    for (const s of segments) lines.push(`- [${s.code}: ${segmentTitle(s)}](${url(segmentPath(s))}): ${s.count} comparable options, ${priceRange(s)}, checked ${s.verifiedOn}.`);
    lines.push('');
  }
  {
    const cf = carFreeAreas(), meta = carFreeMeta();
    lines.push('## Original research', `- [Research index](${url(RESEARCH_PATH)}): reports computed from open data, with method, sources and data date.`,
      `- [Miami Car-Free Living Index](${url(CAR_FREE_PATH)}): ${meta.areaCount} areas ranked (data ${meta.date}) by routed walk times from ${meta.pointCount} public reference points; ${weights.needs.share}% six daily needs within a 10-minute walk, ${weights.rail.share}% walk to rail. Top: ${cf.slice(0, 3).map(r => `${r.label} ${r.index}/100`).join(', ')}.`, '');
  }
  {
    const pages = originPages();
    lines.push('## The Origin Hub: where Miami buyers come from', `- [The Origin Hub](${url(ORIGIN_HUB_PATH)}): sourced data on where Miami and Florida home buyers come from, an origin map and guides by origin market. Purchases, surveys, migration and search interest are reported separately.`,
      ...publishedMarkets().filter(m => pages[m.key]).map(m => `- [${pages[m.key].guide.title}](${url(marketPath(m))}): ${pages[m.key].guide.description}`),
      ...publishedArticles().map(a => `- [${a.title}](${url(articlePath(a))}): ${a.description}`), '');
  }
  lines.push(`Profile pages (${marketExamples.length}) are listed with full text in ${url('/llms-full.txt')}.`, '');
  for (const group of orderedGroups()) {
    lines.push(`## ${group.heading}`);
    for (const slug of group.slugs) {
      const g = guideBySlug[slug];
      if (g) lines.push(`- [${g.title}](${url(`/${slug}/`)}): ${g.description}`);
    }
    lines.push('');
  }
  lines.push('## Brickell building profiles', `- [All Brickell building profiles](${url('/buildings/')}): source-linked profiles of ${buildings.length} Brickell residential developments with buyer questions; no unit availability.`);
  for (const b of buildings) lines.push(`- [${b.name}](${url(`/buildings/${b.slug}/`)}): ${b.summary}`);
  lines.push('## Before an offer', `- [Brickell condo buyer questions](${url('/brickell-condo-buyer-questions/')}): six pre-offer checks and eight decisions (route, view, monthly costs, reserves, assessments, lender review, pre-construction vs resale, rentals).`, '');
  lines.push('', '## Optional', `- [All buyer guides](${url('/buyer-guides/')}): index of every guide`, `- [Value Intelligence](${url('/value-intelligence/')}): coming soon, not yet available; planned tools to compare prices, neighbourhoods and ownership costs`);
  for (const [slug, item] of Object.entries(trust)) lines.push(`- [${item.title}](${url(`/${slug}/`)}): ${item.description}`);
  lines.push(`- [Privacy notice](${url('/privacy/')}): how inquiry data and analytics are handled`, '');
  return lines.join('\n');
}

export function llmsFullTxt(): string {
  const out = [`# ${site.name}: full text`, '', summary, '', ...caveats.map(c => `- ${c}`), '', `Last updated: ${latestRevision()}`, ''];
  for (const group of orderedGroups()) {
    out.push(`# ${group.heading}`, '');
    for (const slug of group.slugs) {
      const g = guideBySlug[slug];
      if (!g) continue;
      const dg = dataGuideBySlug(slug);
      const detail = propertyTypeContent[slug] ?? buyerGuideContent[slug] ?? residentialDetail[slug] ?? additionalDetails[slug] ?? dg?.detail;
      const matrix = matrices[slug];
      out.push(`## ${g.title}`, '', `URL: ${url(`/${slug}/`)}`, `Last reviewed: ${revisionDate(`/${slug}/`) ?? latestRevision()}`, '', g.description, '');
      out.push(detail ? `### ${detail.headline}` : `### Where to start: ${g.title.split(':')[0]}`, '', detail ? detail.intro : g.lead, '');
      out.push('### Three checks', '', ...g.checks.map(c => `- ${c}`), '');
      for (const s of detail?.sections ?? []) out.push(`### ${s.heading}`, '', s.text, '', ...s.checks.map(c => `- ${c}`), '');
      if (matrix) {
        out.push(`### ${matrix.heading}`, '', matrix.intro, '', '| Compare | Ask for | Why it matters |', '| --- | --- | --- |', ...matrix.rows.map(r => `| ${r.map(cell => cell.replace(/\|/g, '/')).join(' | ')} |`), '');
      }
      if (slug === searchGuide.slug) for (const faq of searchFaqs) out.push(`### ${faq.question}`, '', faq.answer, '', ...faq.links.map(link => `- [${link.label}](${link.href.startsWith('/') ? url(link.href) : link.href})`), '');
      if (dg?.findings) out.push(`### ${dg.findings.heading}`, '', dg.findings.intro, '', `| ${dg.findings.columns.join(' | ')} |`, `| ${dg.findings.columns.map(() => '---').join(' | ')} |`, ...dg.findings.rows.map(r => `| ${r.map(c => c.replace(/\|/g, '/')).join(' | ')} |`), '', dg.findings.caption, '');
      for (const f of dg?.faqs ?? []) out.push(`### ${f.question}`, '', f.answer, '');
      out.push('### Before you decide', '', g.decision, '');
      if (detail?.brief) out.push(detail.brief, '');
      if (g.sourceKeys?.length) out.push('Primary sources:', ...g.sourceKeys.map(k => `- [${buyerSources[k].label}](${buyerSources[k].url})`), '');
    }
  }
  if (marketExamples.length) {
    out.push('# Homes by neighbourhood', '');
    for (const a of publishedAreas()) out.push(`## ${areaH1(a)}`, '', `URL: ${url(areaPath(a))}`, '', areaInfo[a].intro, '', ...areaFaqs(a).flatMap(f => [`### ${f.question}`, '', f.answer, '']));
    out.push('# Homes by need', '');
    for (const t of publishedTags()) out.push(`## ${t.h1}`, '', `URL: ${url(tagPath(t))}`, '', t.meaning, '', 'What to verify:', ...t.verify.map(v => `- ${v.text}`), '', `Profiles: ${profilesForTag(t).map(x => x.code).join(', ')}`, '', ...t.faqs.flatMap(f => [`### ${f.question}`, '', f.answer, '']));
    out.push('# Typical home profiles by neighbourhood', '', `Market snapshot: ${snapshotLabel}. ${scoreNote}`, '');
    const byArea = [...publishedAreas(), ...Array.from(new Set(marketExamples.map(x => x.area))).filter(a => !publishedAreas().includes(a))];
    for (const a of byArea) {
      const list = marketExamples.filter(x => x.area === a).sort((p, q) => p.priceMin - q.priceMin);
      if (!list.length) continue;
      out.push(`## ${areaInfo[a].name}`, '');
      for (const x of list) {
        const sc = profileScore(x);
        out.push(`### ${profileH1(x)}`, '', `URL: ${url(profilePath(x))}`, '', `${x.headline}. ${x.fitsWho}`, '', `Profile Score: ${sc.overall}/100 (${sc.label}). ` + sc.parts.map(p => `${p.name} ${p.value}/100`).join(', ') + '.', '', ...profileFaqs(x).flatMap(f => [`#### ${f.question}`, '', f.answer, '']));
      }
    }
  }
  {
    const pages = originPages();
    out.push('# The Origin Hub: buying in Miami from elsewhere', '', `URL: ${url(ORIGIN_HUB_PATH)}`, '');
    for (const m of publishedMarkets().filter(x => pages[x.key])) {
      const d = pages[m.key], f = d.findings;
      out.push(`## ${d.guide.title}`, '', `URL: ${url(marketPath(m))}`, `Last reviewed: ${revisionDate(marketPath(m)) ?? latestRevision()}`, '', d.guide.description, '', d.guide.decision, '');
      const sig = marketSignals(m.key);
      if (sig.length) out.push('### Market signals', '', ...sig.map(x => { const src = sourceById(x.sourceId); return `- ${fmtSignal(x)}: ${x.label}, ${x.period}${src ? ` ([${src.publisher}](${src.url}), published ${src.publishedOn})` : ''}`; }), '');
      if (f) out.push(`### ${f.heading}`, '', f.intro, '', `| ${f.columns.join(' | ')} |`, `| ${f.columns.map(() => '---').join(' | ')} |`, ...f.rows.map(r => `| ${r.join(' | ')} |`), '', f.caption, '');
      for (const s of d.detail.sections) out.push(`### ${s.heading}`, '', s.text, '', ...s.checks.map(c => `- ${c}`), '');
      for (const q of d.faqs) out.push(`### ${q.question}`, '', q.answer, '');
      if (d.guide.sourceKeys?.length) out.push('Primary sources:', ...d.guide.sourceKeys.map(k => `- [${buyerSources[k].label}](${buyerSources[k].url})`), '');
    }
    for (const a of publishedArticles()) out.push(`## ${a.title}`, '', `URL: ${url(articlePath(a))}`, '', a.intro, '', ...a.sections.flatMap(s => [`### ${s.heading}`, '', s.text, '']), ...a.faqs.flatMap(q => [`### ${q.question}`, '', q.answer, '']));
  }
  out.push('# Brickell building profiles', '');
  for (const b of buildings) {
    out.push(`## ${b.name}`, '', `URL: ${url(`/buildings/${b.slug}/`)}`, `Last reviewed: ${revisionDate(`/buildings/${b.slug}/`) ?? latestRevision()}`, `Area: ${b.area}. Profile: ${b.profile}.`, '', b.summary, '', '### What the project source says', '', ...b.confirmed.map(c => `- ${c}`), '', '### Questions to ask before buying', '', ...b.questions.map(q => `- ${q}`), '', `Official project source: [${b.source.label}](${b.source.url})`, 'Project materials do not verify current availability, price, view, association rules or service rights.', '');
  }
  return out.join('\n');
}
