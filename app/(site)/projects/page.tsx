import type { Metadata } from 'next';
import ProjectCard from '@/components/ProjectCard';
import { getProjects, getSite } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Open-source tools by Saravana Raja: Voizy, a self-hostable AI voice agent platform, and stemit-cli, a stem separation CLI.',
  alternates: { canonical: '/projects' },
};

export default async function ProjectsPage() {
  const [projects, site] = await Promise.all([getProjects(), getSite()]);
  return (
    <>
      <header className="page-head">
        <h1>Projects</h1>
        <p>Open-source tools I build and maintain outside work. Everything is on GitHub.</p>
      </header>
      <section className="section" style={{ paddingTop: '2.5rem' }}>
        <div className="pcards">
          {projects.map((p) => (
            <ProjectCard key={p.slug} p={p} />
          ))}
          {site.socials.github ? (
            <a className="card more-card" href={site.socials.github} target="_blank" rel="noopener">
              <span>
                <b>More on GitHub</b>
                <br />
                <span>Smaller CLIs, experiments and forks.</span>
              </span>
              <span className="btn btn-ink">Open GitHub</span>
            </a>
          ) : null}
        </div>
      </section>
    </>
  );
}
