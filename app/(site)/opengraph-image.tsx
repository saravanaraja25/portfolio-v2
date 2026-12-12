import { getSite } from '@/lib/content';
import { OG_SIZE, ogImage } from '@/lib/og';

export const alt = 'Saravana Raja, software engineer';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default async function Image() {
  const site = await getSite();
  return ogImage({ kicker: site.role, title: site.name, sub: site.heroLede });
}
