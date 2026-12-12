import { getPost, getPosts, formatDate } from '@/lib/content';
import { OG_SIZE, ogImage } from '@/lib/og';

export const alt = 'Blog post by Saravana Raja';
export const size = OG_SIZE;
export const contentType = 'image/png';

export async function generateStaticParams() {
  return (await getPosts()).map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getPost((await params).slug);
  return ogImage({ kicker: `Blog post, ${formatDate(p?.publishedAt)}`, title: p?.title ?? 'Blog', sub: 'by Saravana Raja' });
}
