import type { Metadata } from 'next';
import PostList from '@/components/PostList';
import { getPosts, readingTime } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Blog',
  description: 'Posts by Saravana Raja on web development, real-time apps and AI agents.',
  alternates: { canonical: '/blog' },
};

export default async function BlogPage() {
  const posts = await getPosts();
  const items = posts.map((p) => ({
    slug: p.slug,
    title: p.entry.title,
    summary: p.entry.summary,
    publishedAt: p.entry.publishedAt,
    tags: p.entry.tags,
    minutes: readingTime(p.entry.body.node),
  }));
  return (
    <>
      <header className="page-head">
        <h1>Blog</h1>
        <p>Notes from building things.</p>
      </header>
      <section className="section" style={{ paddingTop: '2.5rem' }}>
        <PostList posts={items} />
      </section>
    </>
  );
}
