import type { MetadataRoute } from 'next';
import { getPosts, getProjects } from '@/lib/content';
import { SITE_URL } from '@/lib/seo';

const BASE = SITE_URL;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, posts] = await Promise.all([getProjects(), getPosts()]);
  return [
    ...['', '/projects', '/blog', '/about'].map((p) => ({ url: `${BASE}${p}` })),
    ...projects.map((p) => ({ url: `${BASE}/projects/${p.slug}` })),
    ...posts.map((p) => ({ url: `${BASE}/blog/${p.slug}`, lastModified: p.entry.publishedAt ?? undefined })),
  ];
}
