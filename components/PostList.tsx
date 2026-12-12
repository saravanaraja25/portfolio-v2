import Link from 'next/link';
import { formatDate } from '@/lib/content';

export type PostItem = { slug: string; title: string; summary: string; publishedAt: string | null; tags: readonly string[]; minutes: number };

export default function PostList({ posts }: { posts: PostItem[] }) {
  if (!posts.length) {
    return <p className="card empty">No posts yet. New ones show up here as soon as they are published.</p>;
  }
  return (
    <ul className="posts">
      {posts.map((p) => (
        <li key={p.slug} className="post-row">
          <Link href={`/blog/${p.slug}`}>
            <time dateTime={p.publishedAt ?? undefined}>{formatDate(p.publishedAt)}</time>
            <div>
              <h3>{p.title}</h3>
              <p className="muted">{p.summary}</p>
            </div>
            <span className="rt">{p.minutes} min read</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
