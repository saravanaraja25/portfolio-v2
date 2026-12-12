import Link from 'next/link';

export default function NotFound() {
  return (
    <header className="page-head" style={{ paddingBottom: '6rem' }}>
      <h1>404</h1>
      <p>This page doesn&apos;t exist. It may have moved when the site was rebuilt.</p>
      <div className="row" style={{ marginTop: '1.5rem' }}>
        <Link className="btn btn-sun" href="/">
          Go home
        </Link>
        <Link className="btn" href="/blog">
          Read the blog
        </Link>
      </div>
    </header>
  );
}
