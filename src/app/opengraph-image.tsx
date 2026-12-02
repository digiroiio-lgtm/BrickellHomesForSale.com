import { ogImage, ogSize, ogContentType } from '@/lib/og';

export const alt = 'Brickell & Greater Miami homes for sale, matched to your budget';
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogImage({ eyebrow: 'Brickell / Greater Miami / Florida', title: 'Brickell & Greater Miami homes for sale, matched to your budget' });
}
