import type { Metadata } from 'next';
import { MarkdocContent } from '@/lib/markdoc';
import { getAbout } from '@/lib/content';
import { JsonLd, PERSON_ID, abs } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'About',
  description: 'About Saravana Raja, a senior software engineer in Coimbatore, India: story, skills and education.',
  alternates: { canonical: '/about' },
};

export default async function AboutPage() {
  const about = await getAbout();
  return (
    <>
      <JsonLd data={{ '@type': 'ProfilePage', url: abs('/about'), mainEntity: { '@id': PERSON_ID } }} />
      <header className="page-head">
        <h1>{about.title}</h1>
      </header>
      <section className="section" style={{ paddingTop: '2.5rem' }}>
        <div className="about-grid">
          <div>
            <div className="about-photo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/site/saravana-about.jpg" alt="Illustrated portrait of Saravana Raja" width={800} height={800} />
              <span className="sticker sticker-b">Hi there</span>
            </div>
            <dl className="card facts-list">
              {about.facts.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <div className="card about-story">
              <div className="prose">
                <MarkdocContent node={about.body.node} />
              </div>
            </div>
            <div className="card skills-card">
              <h2>Skills</h2>
              {about.skills.map((g) => (
                <div className="skill-group" key={g.group}>
                  <h3>{g.group}</h3>
                  <ul className="chips">
                    {g.items.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
