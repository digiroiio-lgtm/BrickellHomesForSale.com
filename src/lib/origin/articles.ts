// Origin Hub insight articles: one JSON file per article in src/data/origin/articles/.
// Drafted by the research workflow, reviewed in a pull request, and published only by merging with
// status "published". Every figure in an article cites a record in sources.json by id.
import fs from 'node:fs';
import path from 'node:path';

export type ArticleStatus = 'draft' | 'review' | 'published';
export type OriginArticle = {
  slug: string; market: string; title: string; description: string; status: ArticleStatus;
  publishedOn: string; revisedOn: string; intro: string;
  sections: { heading: string; text: string }[];
  faqs: { question: string; answer: string }[];
  sourceIds: string[]; related: { label: string; href: string }[];
};
const DIR = path.join(process.cwd(), 'src/data/origin/articles');
let cache: OriginArticle[] | null = null;
export const originArticles = (): OriginArticle[] => cache ??= (fs.existsSync(DIR) ? fs.readdirSync(DIR).filter(f => f.endsWith('.json')).sort() : [])
  .map(f => JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')) as OriginArticle);
export const publishedArticles = () => originArticles().filter(a => a.status === 'published').sort((a, b) => b.publishedOn.localeCompare(a.publishedOn));
export const articlePath = (a: OriginArticle | string) => `/origin-hub/insights/${typeof a === 'string' ? a : a.slug}/`;
