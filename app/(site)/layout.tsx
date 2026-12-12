import type { Metadata, Viewport } from 'next';
import { GoogleAnalytics } from '@next/third-parties/google';
import Link from 'next/link';
import '@fontsource-variable/space-grotesk';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/600.css';
import '../styles/base.css';
import '../styles/pages.css';
import NavLinks from '@/components/NavLinks';
import StickyNav from '@/components/StickyNav';
import ScrollToTop from '@/components/ScrollToTop';
import ThemeToggle from '@/components/ThemeToggle';
import CommandPalette, { type Command } from '@/components/CommandPalette';
import SocialIcons from '@/components/SocialIcons';
import { getAbout, getPosts, getProjects, getSite } from '@/lib/content';
import { JsonLd, SITE_URL, personJsonLd, websiteJsonLd } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const description = site.seoDescription || `${site.name}, software engineer in ${site.location}. ${site.heroLede}`;
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: site.seoTitle || site.name, template: `%s | ${site.name}` },
    description,
    applicationName: site.name,
    authors: [{ name: site.name, url: SITE_URL }],
    creator: site.name,
    icons: { icon: '/favicon.svg' },
    openGraph: { type: 'website', siteName: site.name, locale: 'en_IN', url: '/', title: site.seoTitle || site.name, description },
    twitter: { card: 'summary_large_image', title: site.seoTitle || site.name, description },
    verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#0c1330' },
    { media: '(prefers-color-scheme: light)', color: '#eef1ff' },
  ],
};

// Sets the theme before first paint so there is no flash.
const themeScript = `try{var t=localStorage.getItem('theme');document.documentElement.dataset.theme=t||(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark')}catch(e){}`;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [site, projects, posts, about] = await Promise.all([getSite(), getProjects(), getPosts(), getAbout()]);
  const skills = about.skills.flatMap((g) => g.items);
  const commands: Command[] = [
    { label: 'Home', hint: 'page', href: '/' },
    { label: 'Projects', hint: 'page', keywords: 'open source work', href: '/projects' },
    { label: 'Blog', hint: 'page', keywords: 'writing posts', href: '/blog' },
    { label: 'About', hint: 'page', keywords: 'skills story', href: '/about' },
    ...projects.map((p) => ({ label: p.entry.title, hint: 'project', keywords: p.entry.tagline, href: `/projects/${p.slug}` })),
    ...posts.map((p) => ({ label: p.entry.title, hint: 'post', keywords: p.entry.tags.join(' '), href: `/blog/${p.slug}` })),
    { label: 'Switch theme', hint: 'action', keywords: 'dark light mode', action: 'theme' },
    { label: 'GitHub', hint: 'link', keywords: 'code repos', href: site.socials.github ?? undefined },
    { label: 'LinkedIn', hint: 'link', keywords: 'message', href: site.socials.linkedin ?? undefined },
  ];

  return (
    <html lang="en" data-theme="dark" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <JsonLd data={[personJsonLd(site, skills), websiteJsonLd(site)]} />
      </head>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <StickyNav>
          <Link className="logo" href="/">
            <span className="logo-mark" aria-hidden="true">
              &lt;/&gt;
            </span>
            {site.name.split(' ')[0]} <b>{site.name.split(' ').slice(1).join(' ')}</b>
          </Link>
          <NavLinks />
          <div className="nav-tools">
            <ThemeToggle />
            <CommandPalette commands={commands.filter((c) => c.href || c.action)} />
          </div>
        </StickyNav>
        <ScrollToTop />
        <main id="main">{children}</main>
        <footer className="footer">
          <p>{site.footer}</p>
          <nav aria-label="Footer">
            <Link href="/projects">Projects</Link>
            <Link href="/blog">Blog</Link>
            <Link href="/about">About</Link>
          </nav>
          <SocialIcons links={site.socials} small />
        </footer>
      </body>
      {process.env.NEXT_PUBLIC_GA_ID && <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />}
    </html>
  );
}
