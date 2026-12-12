import { getProject, getProjects } from '@/lib/content';
import { OG_SIZE, ogImage } from '@/lib/og';

export const alt = 'Open-source project by Saravana Raja';
export const size = OG_SIZE;
export const contentType = 'image/png';

export async function generateStaticParams() {
  return (await getProjects()).map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getProject((await params).slug);
  return ogImage({ kicker: 'Open source', title: p?.title ?? 'Project', sub: p?.tagline });
}
