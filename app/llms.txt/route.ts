import { getAbout, getPosts, getProjects, getSite } from '@/lib/content';
import { abs } from '@/lib/seo';

// Plain-text summary for AI assistants and answer engines (llmstxt.org).
export const dynamic = 'force-static';

const LABELS: Record<string, string> = { github: 'GitHub', linkedin: 'LinkedIn', instagram: 'Instagram', facebook: 'Facebook' };

export async function GET() {
  const [site, about, projects, posts] = await Promise.all([getSite(), getAbout(), getProjects(), getPosts()]);
  const lines = [
    `# ${site.name}`,
    '',
    `> ${site.seoDescription || site.heroLede}`,
    '',
    `${site.name} is a ${site.role.replace('@', 'at')} based in ${site.location}, Tamil Nadu, India.`,
    ...about.facts.map((f) => `- ${f.label}: ${f.value}`),
    `- Skills: ${about.skills.flatMap((g) => g.items).join(', ')}`,
    '',
    '## Pages',
    `- [Home](${abs('/')})`,
    `- [About](${abs('/about')})`,
    `- [Projects](${abs('/projects')})`,
    `- [Blog](${abs('/blog')})`,
    '',
    '## Open-source projects',
    ...projects.map((p) => `- [${p.entry.title}](${abs(`/projects/${p.slug}`)}): ${p.entry.tagline}${p.entry.repo ? ` Source: ${p.entry.repo}` : ''}`),
    '',
    '## Blog posts',
    ...posts.map((p) => `- [${p.entry.title}](${abs(`/blog/${p.slug}`)}) (${p.entry.publishedAt}): ${p.entry.summary}`),
    '',
    '## Elsewhere',
    ...Object.entries(site.socials)
      .filter(([, v]) => v)
      .map(([k, v]) => `- ${LABELS[k] ?? k}: ${v}`),
  ];
  return new Response(lines.join('\n') + '\n', { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
}
