import { ogImage, ogSize, ogContentType } from '@/lib/og';
import { marketExamples } from '@/lib/market-examples';
import { priceRange } from '@/lib/market-segments';
import { profileBySlug, profileScore, profileSlug } from '@/lib/profiles';

export const alt = 'Typical Brickell home profile by budget';
export const size = ogSize;
export const contentType = ogContentType;
export function generateStaticParams() { return marketExamples.map(x => ({ code: profileSlug(x) })); }

export default async function Image({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const x = profileBySlug(code);
  if (!x) return ogImage({ eyebrow: 'Brickell matches', title: 'Brickell home matches by budget range' });
  return ogImage({ eyebrow: `Typical profile ${x.code}`, title: `${x.headline} · ${priceRange(x)}`, note: `Profile Score ${profileScore(x).overall}/100 • Not a specific home` });
}
