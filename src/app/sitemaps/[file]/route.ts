import sitemap from '../../sitemap';

// Per-type sitemaps (profiles, areas, tags, buildings, pages). They repeat the URLs of /sitemap.xml, which stays the
// complete list. Submitted separately in Search Console, each shows its own indexed count, so we can see which page
// type Google is not indexing.
const groups: Record<string, (path: string) => boolean> = {
  'profiles.xml': p => /^\/homes\/bhm-\d+-/.test(p),
  'areas.xml': p => p.startsWith('/homes/areas/') || /^\/homes\/seg-/.test(p),
  'tags.xml': p => p.startsWith('/homes/tags/'),
  'buildings.xml': p => p.startsWith('/buildings/'),
  'pages.xml': p => !/^\/homes\/(bhm-\d+-|areas\/|tags\/|seg-)/.test(p) && !p.startsWith('/buildings/')
};

export const dynamic = 'force-static';
export const generateStaticParams = () => Object.keys(groups).map(file => ({ file }));

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const match = groups[file];
  if (!match) return new Response('Not found', { status: 404 });
  const rows = sitemap().filter(e => match(new URL(e.url).pathname)).map(e => {
    const lastmod = e.lastModified ? `<lastmod>${new Date(e.lastModified).toISOString()}</lastmod>` : '';
    return `<url><loc>${e.url}</loc>${lastmod}</url>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
