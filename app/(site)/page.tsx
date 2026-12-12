import type { Metadata } from 'next';
import Link from 'next/link';
import HeroPortrait from '@/components/HeroPortrait';
import HeroIntro from '@/components/HeroIntro';
import Ticker from '@/components/Ticker';
import SocialIcons from '@/components/SocialIcons';
import DoorShots from '@/components/DoorShots';
import CountUp from '@/components/CountUp';
import { formatDate, getAbout, getHome, getPosts, getProjects, getSite } from '@/lib/content';
import { githubStars, npmMonthlyDownloads } from '@/lib/stats';

export const metadata: Metadata = { alternates: { canonical: '/' } };

// Stars and downloads refresh at most once an hour.
export const revalidate = 3600;

export default async function Home() {
  const [site, home, projects, posts, about] = await Promise.all([getSite(), getHome(), getProjects(), getPosts(), getAbout()]);
  const featured = projects.filter((p) => p.entry.featured);
  const stats = await Promise.all(
    featured.map(async (p) => ({
      slug: p.slug,
      title: p.entry.title,
      tagline: p.entry.tagline,
      stars: await githubStars(p.entry.repo),
      downloads: await npmMonthlyDownloads(p.entry.npm),
    })),
  );
  const shots = projects.flatMap((p) => p.entry.screenshots.map((s) => s.image).filter((x): x is string => !!x));
  const latest = posts[0];
  const [first, ...rest] = site.name.split(' ');

  return (
    <>
      <HeroIntro />
      <section className="hero" aria-labelledby="hero-name">
        <div className="hero-copy">
          <p className="hello">{site.greeting}</p>
          <h1 className="hero-name" id="hero-name" aria-label={site.name}>
            {[first, rest.join(' ')]
              .filter(Boolean)
              .map((line, n) => (
                <span key={n}>
                  {n > 0 ? ' ' : null}
                  <span className="line" aria-hidden="true">
                    {[...line].map((c, i) => (
                      <span className="char" key={i}>
                        {c}
                      </span>
                    ))}
                  </span>
                </span>
              ))}
          </h1>
          <p className="hero-role">{site.role}</p>
          <p className="hero-lede">{site.heroLede}</p>
          <SocialIcons links={site.socials} />
        </div>
        <HeroPortrait src="/images/site/saravana-cutout.webp" alt={site.name} stickers={[...site.heroStickers]} />
      </section>

      <Ticker words={[...site.ticker]} />

      <section className="section" aria-labelledby="work-h">
        <div className="sec-head">
          <h2 id="work-h">{home.workTitle}</h2>
          <p>{home.workIntro}</p>
        </div>
        <div className="bento">
          {home.work.map((w) => (
            <article key={w.title} className={`card work bg-${w.color}`}>
              <h3>{w.title}</h3>
              <p>{w.body}</p>
              <ul className="chips">
                {w.stack.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="section" aria-labelledby="doors-h">
        <div className="sec-head">
          <h2 id="doors-h">Explore</h2>
          <p>The work I do outside my job, what I write, and a bit more about me.</p>
        </div>
        <div className="doors">
          <Link href="/projects" className="card door door-projects bg-pink">
            <div className="door-top">
              <h3>Projects</h3>
              <span className="door-go" aria-hidden="true">
                ↗
              </span>
            </div>
            <ul className="door-stats">
              {stats.map((p) => (
                <li key={p.slug}>
                  <b>{p.title}</b>
                  <span className="muted-ink">{p.tagline}</span>
                  <span className="door-nums">
                    {p.stars !== null ? (
                      <span>
                        <CountUp value={p.stars} /> stars
                      </span>
                    ) : null}
                    {p.downloads !== null ? (
                      <span>
                        <CountUp value={p.downloads} format="compact" /> downloads / month
                      </span>
                    ) : null}
                  </span>
                </li>
              ))}
            </ul>
            {shots.length ? <DoorShots images={shots} /> : null}
          </Link>

          <Link href="/blog" className="card door door-blog bg-sun">
            <div className="door-top">
              <h3>Blog</h3>
              <span className="door-go" aria-hidden="true">
                ↗
              </span>
            </div>
            {latest ? (
              <div className="door-latest">
                <span className="door-kicker">Latest, {formatDate(latest.entry.publishedAt)}</span>
                <b>{latest.entry.title}</b>
                <span className="muted-ink">{latest.entry.summary}</span>
              </div>
            ) : (
              <p>First post coming soon.</p>
            )}
            <span className="door-count">
              <CountUp value={posts.length} /> {posts.length === 1 ? 'post' : 'posts'}
            </span>
          </Link>

          <Link href="/about" className="card door door-about bg-mint">
            <div className="door-top">
              <h3>About</h3>
              <span className="door-go" aria-hidden="true">
                ↗
              </span>
            </div>
            <dl className="door-facts">
              {about.facts.slice(0, 3).map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          </Link>
        </div>
      </section>
    </>
  );
}
