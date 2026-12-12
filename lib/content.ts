import 'server-only';
import { cache } from 'react';
import { createReader } from '@keystatic/core/reader';
import keystaticConfig from '@/keystatic.config';

export const reader = createReader(process.cwd(), keystaticConfig);

export const getSite = cache(async () => {
  const site = await reader.singletons.site.readOrThrow();
  return site;
});

export const getHome = cache(() => reader.singletons.home.readOrThrow());

export const getAbout = cache(() => reader.singletons.about.readOrThrow({ resolveLinkedFiles: true }));

export const getProjects = cache(async () => {
  const all = await reader.collections.projects.all();
  return all.sort((a, b) => (a.entry.order ?? 99) - (b.entry.order ?? 99));
});

export const getProject = cache((slug: string) =>
  reader.collections.projects.read(slug, { resolveLinkedFiles: true }),
);

export const getPosts = cache(async () => {
  const all = await reader.collections.posts.all({ resolveLinkedFiles: true });
  return all
    .filter((p) => !p.entry.draft)
    .sort((a, b) => (b.entry.publishedAt ?? '').localeCompare(a.entry.publishedAt ?? ''));
});

export const getPost = cache((slug: string) => reader.collections.posts.read(slug, { resolveLinkedFiles: true }));

type WalkNode = { type: string; attributes: Record<string, unknown>; walk(): Iterable<WalkNode> };
export function readingTime(node: unknown): number {
  let words = 0;
  for (const n of (node as WalkNode).walk()) {
    if (n.type === 'text') words += String(n.attributes.content ?? '').split(/\s+/).filter(Boolean).length;
    if (n.type === 'fence') words += String(n.attributes.content ?? '').split(/\s+/).filter(Boolean).length * 0.3;
  }
  return Math.max(1, Math.round(words / 230));
}

export function formatDate(iso: string | null | undefined) {
  if (!iso) return '';
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}
