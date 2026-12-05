import type { Metadata } from 'next';
import Link from '@/components/SmartLink';
import { metadataFor, pageGraph, StructuredData } from '@/lib/seo';
import { Breadcrumb, ReviewedBy } from '@/components/PageMeta';
import { BuyerQuestions } from '@/components/BuyerQuestions';
import { site } from '@/lib/site';

const path = '/brickell-condo-buyer-questions/';
const title = 'Brickell Condo Buyer Questions Before an Offer';
const h1 = 'Brickell Condo Buyer Questions: What to Check Before an Offer';
const description = 'The six checks and eight decisions to settle before an offer on a Brickell condo: route, view, monthly costs, reserves, assessments, lender review and rentals.';
const trail = [{ name: 'Home', path: '/' }, { name: 'Buyer guides', path: '/buyer-guides/' }, { name: 'Buyer questions', path }];

export const metadata: Metadata = metadataFor(path, title, description, { article: true });

export default function BuyerQuestionsPage() {
  return <>
    <StructuredData data={pageGraph({ path, name: h1, description, trail, kind: 'article', sourceKeys: ['condo', 'cfpb', 'fannie'] })} />
    <div className="wrap page-header">
      <Breadcrumb trail={trail} />
      <span className="eyebrow">THE BRICKELL BUYER’S NOTEBOOK / BEFORE AN OFFER</span>
      <h1>{h1}</h1>
      <p className="page-deck">Use the same checks for every finalist and write down what still needs confirmation. When you know what you need, the matcher shows typical profiles and prices that fit.</p>
      <ReviewedBy path={path} />
      <Link className="button" href="/#need-matcher">Find my match <span aria-hidden="true">↗︎</span></Link>
    </div>
    <BuyerQuestions />
    <div className="wrap disclosure">{site.disclosure}</div>
  </>;
}
