import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import DemoVideo from '@/components/DemoVideo';
import ScreenshotTabs from '@/components/ScreenshotTabs';
import ArchDiagram from '@/components/ArchDiagram';
import StemitDemo from '@/components/StemitDemo';
import CopyButton from '@/components/CopyButton';
import { MarkdocContent } from '@/lib/markdoc';
import { getProject, getProjects } from '@/lib/content';
import { JsonLd, PERSON_ID, abs } from '@/lib/seo';

export async function generateStaticParams() {
  return (await getProjects()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const slug = (await params).slug;
  const p = await getProject(slug);
  if (!p) return {};
  return {
    title: p.title,
    description: `${p.title} by Saravana Raja: ${p.summary}`,
    alternates: { canonical: `/projects/${slug}` },
    openGraph: { type: 'article', url: `/projects/${slug}` },
  };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [p, all] = await Promise.all([getProject(slug), getProjects()]);
  if (!p) notFound();
  const idx = all.findIndex((x) => x.slug === slug);
  const prev = all[idx - 1];
  const next = all[idx + 1];
  const shots = p.screenshots.filter((s) => s.image);

  return (
    <>
      <JsonLd
        data={[
          {
            '@type': 'SoftwareSourceCode',
            name: p.title,
            description: p.summary,
            url: abs(`/projects/${slug}`),
            codeRepository: p.repo || undefined,
            programmingLanguage: p.stack.slice(0, 3),
            author: { '@id': PERSON_ID },
          },
          ...(p.video.file
            ? [
                {
                  '@type': 'VideoObject',
                  name: `${p.title} demo`,
                  description: p.summary,
                  contentUrl: abs(p.video.file),
                  thumbnailUrl: p.video.poster ? abs(p.video.poster) : undefined,
                  uploadDate: p.video.uploadedOn ? `${p.video.uploadedOn}T00:00:00+05:30` : undefined,
                },
              ]
            : []),
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Projects', item: abs('/projects') },
              { '@type': 'ListItem', position: 2, name: p.title, item: abs(`/projects/${slug}`) },
            ],
          },
        ]}
      />
      <header className="page-head">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/projects">Projects</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{p.title}</span>
        </nav>
        <div className="detail-head">
          <div>
            <div className="labels">
              {p.labels.map((l) => (
                <span key={l}>{l}</span>
              ))}
            </div>
            <h1>{p.title}</h1>
            <p className="tagline">{p.tagline}</p>
          </div>
          <div>
            <p className="muted" style={{ marginTop: 0 }}>
              {p.summary}
            </p>
            <div className="row">
              {p.repo ? (
                <a className="btn btn-ink" href={p.repo} target="_blank" rel="noopener">
                  View on GitHub
                </a>
              ) : null}
              {p.npm ? (
                <a className="btn" href={p.npm} target="_blank" rel="noopener">
                  npm
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </header>

      <section className="section" style={{ paddingTop: '3rem' }}>
        {p.video.file ? (
          <DemoVideo
            title={p.title}
            src={p.video.file}
            poster={p.video.poster}
            captions={p.video.captions}
            caption={p.video.caption}
          />
        ) : null}
        {shots.length ? (
          <div className="voizy-grid">
            <ScreenshotTabs title={p.title} shots={shots} />
            <aside className={`card side-card bg-${p.color}`}>
              <h3>What it does</h3>
              <ul className="checks">
                {p.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <ul className="chips" aria-label="Built with">
                {p.stack.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </aside>
          </div>
        ) : (
          <div className="voizy-grid voizy-grid--even">
            <aside className={`card side-card bg-${p.color}`}>
              <h3>What it does</h3>
              <ul className="checks">
                {p.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </aside>
            <aside className="card side-card">
              <h3>Built with</h3>
              <ul className="chips">
                {p.stack.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              {p.install ? (
                <div className="install" style={{ marginTop: 'auto', boxShadow: 'none' }}>
                  <code>{p.install}</code>
                  <CopyButton text={p.install} />
                </div>
              ) : null}
            </aside>
          </div>
        )}

        {p.demo === 'voizy-architecture' ? <ArchDiagram /> : null}
        {p.demo === 'stemit-mixer' ? (
          <div style={{ marginTop: '1.75rem' }}>
            <StemitDemo />
          </div>
        ) : null}

        {p.facts.length ? (
          <div className="card facts-card">
            <dl className="facts">
              {p.facts.map((f) => (
                <div key={f.value}>
                  <dt>{f.value}</dt>
                  <dd>{f.label}</dd>
                </div>
              ))}
            </dl>
          </div>
        ) : null}
      </section>

      <section className="section">
        <div className="post-body" style={{ padding: 0, maxWidth: '46rem', marginInline: 0 }}>
          <div className="prose">
            <MarkdocContent node={p.body.node} />
          </div>
        </div>
      </section>

      <section className="section">
        <nav className="pager" aria-label="More projects">
          {prev ? (
            <Link className="card" href={`/projects/${prev.slug}`}>
              <span>Previous project</span>
              <b>{prev.entry.title}</b>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link className="card next" href={`/projects/${next.slug}`}>
              <span>Next project</span>
              <b>{next.entry.title}</b>
            </Link>
          ) : (
            <Link className="card next" href="/projects">
              <span>Back to</span>
              <b>All projects</b>
            </Link>
          )}
        </nav>
      </section>
    </>
  );
}
