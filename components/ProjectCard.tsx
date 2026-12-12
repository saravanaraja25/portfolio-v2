import Link from 'next/link';

type P = {
  slug: string;
  entry: {
    title: string;
    tagline: string;
    summary: string;
    labels: readonly string[];
    color: string;
    stack: readonly string[];
    install: string;
    screenshots: readonly { image: string | null; tab: string }[];
  };
};

export default function ProjectCard({ p }: { p: P }) {
  const shot = p.entry.screenshots[0]?.image;
  return (
    <article className={`card pcard bg-${p.entry.color}`}>
      <div className="pcard-text">
        <div className="labels">
          {p.entry.labels.map((l) => (
            <span key={l}>{l}</span>
          ))}
        </div>
        <h3>{p.entry.title}</h3>
        <p className="tagline">{p.entry.tagline}</p>
        <p>{p.entry.summary}</p>
        <ul className="chips" aria-label="Built with">
          {p.entry.stack.slice(0, 6).map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <div className="row">
          <Link className="btn btn-ink" href={`/projects/${p.slug}`}>
            Read more
            <span className="sr-only"> about {p.entry.title}</span>
          </Link>
        </div>
      </div>
      <div className="pcard-visual">
        {shot ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={shot} alt="" loading="lazy" width={1440} height={900} />
        ) : (
          <div className="mini-term" aria-hidden="true">
            <div className="term-bar">
              <span className="dots">
                <i />
                <i />
                <i />
              </span>
              <span>~/music</span>
            </div>
            <pre>
              <span className="t-green">❯ </span>
              {p.entry.install}
              {'\n\n'}
              <span className="t-cyan">Separating stems…</span>
              {'\n'}
              <span className="t-cyan">{'█'.repeat(22)}</span> 100%{'\n'}
              <span className="t-green">✔ Stems separated  (4 tracks)</span>
              {'\n\n'}
              <span className="t-gray">BPM  </span>
              <span className="t-yellow">96</span>
              {'\n'}
              <span className="t-gray">Key  </span>
              <span className="t-yellow">A minor</span>
              {'\n\n'}
              {['vocals', 'drums', 'bass', 'other'].map((s) => (
                <span key={s}>
                  {'  '}
                  <span className="t-green">✔</span> {s}.wav{'\n'}
                </span>
              ))}
            </pre>
          </div>
        )}
      </div>
    </article>
  );
}
