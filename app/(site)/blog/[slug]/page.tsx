import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MarkdocContent } from '@/lib/markdoc';
import { formatDate, getPost, getPosts, readingTime } from '@/lib/content';
import { JsonLd, PERSON_ID, abs } from '@/lib/seo';
import Comments from '@/components/Comments';

export async function generateStaticParams() {
  return (await getPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const slug = (await params).slug;
  const p = await getPost(slug);
  if (!p) return {};
  // This site is the canonical home. If a copy lives elsewhere (Hashnode),
  // point that copy's canonical URL here.
  return {
    title: p.title,
    description: p.summary,
    alternates: { canonical: `/blog/${slug}` },
    authors: [{ name: 'Saravana Raja' }],
    keywords: [...p.tags],
    openGraph: { type: 'article', url: `/blog/${slug}`, publishedTime: p.publishedAt ?? undefined, authors: ['Saravana Raja'], tags: [...p.tags] },
  };
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getPost(slug);
  if (!p || p.draft) notFound();
  const posts = await getPosts();
  const next = posts.find((x) => x.slug !== slug);

  return (
    <article>
      <JsonLd
        data={{
          '@type': 'BlogPosting',
          headline: p.title,
          description: p.summary,
          datePublished: p.publishedAt ?? undefined,
          url: abs(`/blog/${slug}`),
          mainEntityOfPage: abs(`/blog/${slug}`),
          keywords: p.tags.join(', '),
          author: { '@id': PERSON_ID },
          publisher: { '@id': PERSON_ID },
          sameAs: p.originalUrl || undefined,
        }}
      />
      <header className="post-head">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/blog">Blog</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{p.title}</span>
        </nav>
        <h1>{p.title}</h1>
        <div className="post-meta">
          <span>
            <time dateTime={p.publishedAt ?? undefined}>{formatDate(p.publishedAt)}</time>
          </span>
          <span>{readingTime(p.body.node)} min read</span>
          {p.tags.map((t) => (
            <span key={t}>#{t}</span>
          ))}
        </div>
      </header>
      <div className="post-body prose">
        <MarkdocContent node={p.body.node} />
      </div>
      <div className="post-comments">
        <Comments />
      </div>
      <footer className="post-foot">
        <div className="card">
          {next ? (
            <>
              <span>
                Next up: <b>{next.entry.title}</b>
              </span>
              <Link className="btn btn-ink" href={`/blog/${next.slug}`}>
                Read it
              </Link>
            </>
          ) : (
            <>
              <span>Thanks for reading.</span>
              <Link className="btn btn-ink" href="/blog">
                All posts
              </Link>
            </>
          )}
        </div>
      </footer>
    </article>
  );
}
