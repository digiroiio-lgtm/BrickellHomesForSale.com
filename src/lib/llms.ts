import { searchGuide, searchFaqs } from './search-guide';
import { guides, guideBySlug } from './content';
import { buildings } from './buildings';
import { buyerSources, site } from './site';
import { trust } from './trust-content';
import { priceRange, publishedSegments, segmentPath, segmentTitle } from './market-segments';
import { homesLive } from './homes';
import { marketExamples } from './market-examples';
import { profilesForTag, publishedTags, tagPath } from './tags';
import { areaDescription, areaFaqs, areaInfo, areaPath, areaTitle, publishedAreas } from './areas';
import { profileDescription, profileFaqs, profilePath, profileScore, profileTitle, scoreNote, snapshotLabel } from './profiles';
import { propertyTypeContent } from './property-type-content';
import { buyerGuideContent } from './buyer-guide-content';
import { residentialDetail, additionalDetails } from './residential-content';
import { matrices } from './decision-matrices';
import { latestRevision, revisionDate } from './seo';

const groups: { heading: string; slugs: string[] }[] = [
  { heading: 'Property types', slugs: ['condos-for-sale', 'luxury-condos', 'waterfront-condos', 'penthouses', 'new-construction', 'branded-residences', 'high-rise-residences', 'resale-properties', 'pre-construction'] },
  { heading: 'Brickell areas', slugs: ['brickell-key', 'brickell-avenue', 'brickell-core', 'south-brickell', 'brickell-bay-drive', 'north-brickell-miami-river'] },
  { heading: 'Budget bands (editorial frameworks, no prices or listings)', slugs: ['brickell-condos-under-1m', 'brickell-condos-1m-2m', 'brickell-condos-2m-plus'] },
  { heading: 'Ownership costs and financing', slugs: ['ownership-costs', 'hoa-fees', 'property-taxes', 'condo-insurance', 'condo-reserves', 'brickell-condo-special-assessments', 'closing-costs', 'financing', 'brickell-condo-mortgage-requirements', 'cash-vs-financing-brickell-condo'] },
  { heading: 'Buying process and due diligence', slugs: ['buying-a-home-in-brickell', 'buying-a-condo-in-brickell', 'pre-construction-buying-process', 'brickell-condo-closing-process', 'brickell-condo-application-approval', 'condo-documents', 'condo-inspections', 'brickell-condo-rental-restrictions', 'brickell-condo-pet-rules'] },
  { heading: 'Buyer types', slugs: ['foreign-buyers', 'first-time-condo-buyer', 'primary-residence-brickell', 'second-home-brickell', 'investment-properties-brickell', 'brickell-condo-investment'] },
  { heading: 'Comparisons', slugs: ['brickell-vs-downtown-miami', 'brickell-key-vs-brickell', 'new-construction-vs-resale', 'waterfront-vs-inland-brickell', 'condo-vs-branded-residence'] }
];

const url = (path: string) => `${site.origin}${path}`;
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
  for (const group of orderedGroups()) {
    lines.push(`## ${group.heading}`);
    for (const slug of group.slugs) {
      const g = guideBySlug[slug];
      if (g) lines.push(`- [${g.title}](${url(`/${slug}/`)}): ${g.description}`);
    }
    lines.push('');
  }
  const segments = publishedSegments();
  if (homesLive()) lines.push('## Matching', `- [Matches](${url('/homes/')}): match needs and budget range with anonymized Brickell market segments and typical profiles by budget; not specific homes.`, '');
  if (marketExamples.length) {
    lines.push('## Homes by neighbourhood', ...publishedAreas().map(a => `- [${areaTitle(a)}](${url(areaPath(a))}): ${areaDescription(a)}`), '');
    lines.push('## Homes by need', ...publishedTags().map(t => `- [${t.h1}](${url(tagPath(t))}): ${t.description}`), '');
    lines.push('## Typical home profiles by budget');
    for (const x of marketExamples) lines.push(`- [${profileTitle(x)}](${url(profilePath(x))}): ${profileDescription(x)}`);
    lines.push('');
  }
  if (segments.length) {
    lines.push('## Anonymized market segments');
    for (const s of segments) lines.push(`- [${s.code}: ${segmentTitle(s)}](${url(segmentPath(s))}): ${s.count} comparable options, ${priceRange(s)}, checked ${s.verifiedOn}.`);
    lines.push('');
  }
  lines.push('## Brickell building profiles', `- [All Brickell building profiles](${url('/buildings/')}): source-linked profiles of ${buildings.length} Brickell residential developments with buyer questions; no unit availability.`);
  for (const b of buildings) lines.push(`- [${b.name}](${url(`/buildings/${b.slug}/`)}): ${b.summary}`);
  lines.push('', '## Optional', `- [All buyer guides](${url('/buyer-guides/')}): index of every guide`);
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
      const detail = propertyTypeContent[slug] ?? buyerGuideContent[slug] ?? residentialDetail[slug] ?? additionalDetails[slug];
      const matrix = matrices[slug];
      out.push(`## ${g.title}`, '', `URL: ${url(`/${slug}/`)}`, `Last reviewed: ${revisionDate(`/${slug}/`) ?? latestRevision()}`, '', g.description, '');
      out.push(detail ? `### ${detail.headline}` : '### Start with the decision, not the search result.', '', detail ? detail.intro : g.lead, '');
      out.push('### Three checks', '', ...g.checks.map(c => `- ${c}`), '');
      for (const s of detail?.sections ?? []) out.push(`### ${s.heading}`, '', s.text, '', ...s.checks.map(c => `- ${c}`), '');
      if (matrix) {
        out.push(`### ${matrix.heading}`, '', matrix.intro, '', '| Compare | Ask for | Why it matters |', '| --- | --- | --- |', ...matrix.rows.map(r => `| ${r.map(cell => cell.replace(/\|/g, '/')).join(' | ')} |`), '');
      }
      if (slug === searchGuide.slug) for (const faq of searchFaqs) out.push(`### ${faq.question}`, '', faq.answer, '', ...faq.links.map(link => `- [${link.label}](${link.href.startsWith('/') ? url(link.href) : link.href})`), '');
      out.push('### Before you decide', '', g.decision, '');
      if (detail?.brief) out.push(detail.brief, '');
      if (g.sourceKeys?.length) out.push('Primary sources:', ...g.sourceKeys.map(k => `- [${buyerSources[k].label}](${buyerSources[k].url})`), '');
    }
  }
  if (marketExamples.length) {
    out.push('# Homes by neighbourhood', '');
    for (const a of publishedAreas()) out.push(`## ${areaTitle(a)}`, '', `URL: ${url(areaPath(a))}`, '', areaInfo[a].intro, '', ...areaFaqs(a).flatMap(f => [`### ${f.question}`, '', f.answer, '']));
    out.push('# Homes by need', '');
    for (const t of publishedTags()) out.push(`## ${t.h1}`, '', `URL: ${url(tagPath(t))}`, '', t.meaning, '', 'What to verify:', ...t.verify.map(v => `- ${v.text}`), '', `Profiles: ${profilesForTag(t).map(x => x.code).join(', ')}`, '', ...t.faqs.flatMap(f => [`### ${f.question}`, '', f.answer, '']));
    out.push('# Typical home profiles by budget', '', `Market snapshot: ${snapshotLabel}. ${scoreNote}`, '');
    for (const x of marketExamples) {
      const s = profileScore(x);
      out.push(`## ${profileTitle(x)}`, '', `URL: ${url(profilePath(x))}`, '', x.headline + '. ' + x.fitsWho, '', `Profile Score: ${s.overall}/100 (${s.label}). ` + s.parts.map(p => `${p.name} ${p.value}/100`).join(', ') + '.', '', ...profileFaqs(x).flatMap(f => [`### ${f.question}`, '', f.answer, '']));
    }
  }
  out.push('# Brickell building profiles', '');
  for (const b of buildings) {
    out.push(`## ${b.name}`, '', `URL: ${url(`/buildings/${b.slug}/`)}`, `Last reviewed: ${revisionDate(`/buildings/${b.slug}/`) ?? latestRevision()}`, `Area: ${b.area}. Profile: ${b.profile}.`, '', b.summary, '', '### What the project source says', '', ...b.confirmed.map(c => `- ${c}`), '', '### Questions to ask before buying', '', ...b.questions.map(q => `- ${q}`), '', `Official project source: [${b.source.label}](${b.source.url})`, 'Project materials do not verify current availability, price, view, association rules or service rights.', '');
  }
  return out.join('\n');
}
