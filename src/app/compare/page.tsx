import type { Metadata } from 'next';
import { metadataFor } from '@/lib/seo';
import { CompareView } from '@/components/CompareView';

// A personal tool page: what it shows depends on the visitor's saved profiles, so it is noindex and not in the sitemap.
export const metadata: Metadata = {
  ...metadataFor('/compare/', 'Compare Saved Home Profiles', 'Compare up to three saved Brickell and Miami home profiles side by side: price, size, location, lifestyle and scores.'),
  robots: { index: false, follow: true }
};

export default function ComparePage() {
  return <CompareView />;
}
