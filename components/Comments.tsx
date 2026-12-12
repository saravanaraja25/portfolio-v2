'use client';
import { useEffect, useRef } from 'react';

// Comments and reactions via giscus, stored in this repo's GitHub Discussions
// ("Comments" category). These IDs are public; NEXT_PUBLIC_GISCUS_* env vars override them.
const cfg = {
  repo: process.env.NEXT_PUBLIC_GISCUS_REPO || 'saravanaraja25/portfolio-v2',
  repoId: process.env.NEXT_PUBLIC_GISCUS_REPO_ID || 'R_kgDOKphPNQ',
  category: process.env.NEXT_PUBLIC_GISCUS_CATEGORY || 'Comments',
  categoryId: process.env.NEXT_PUBLIC_GISCUS_CATEGORY_ID || 'DIC_kwDOKphPNc4DNSXL',
};
export const commentsEnabled = Boolean(cfg.repo && cfg.repoId && cfg.categoryId);

const themeFor = () => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark_dimmed');

export default function Comments() {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el || !commentsEnabled) return;
    const s = document.createElement('script');
    s.src = 'https://giscus.app/client.js';
    s.async = true;
    s.crossOrigin = 'anonymous';
    const attrs: Record<string, string> = {
      'data-repo': cfg.repo!,
      'data-repo-id': cfg.repoId!,
      'data-category': cfg.category,
      'data-category-id': cfg.categoryId!,
      'data-mapping': 'pathname',
      'data-strict': '1',
      'data-reactions-enabled': '1',
      'data-emit-metadata': '0',
      'data-input-position': 'top',
      'data-theme': themeFor(),
      'data-lang': 'en',
      'data-loading': 'lazy',
    };
    Object.entries(attrs).forEach(([k, v]) => s.setAttribute(k, v));
    el.appendChild(s);

    // Follow the site's light/dark switch.
    const sync = () => {
      const frame = el.querySelector<HTMLIFrameElement>('iframe.giscus-frame');
      frame?.contentWindow?.postMessage({ giscus: { setConfig: { theme: themeFor() } } }, 'https://giscus.app');
    };
    const mo = new MutationObserver(sync);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => {
      mo.disconnect();
      el.innerHTML = '';
    };
  }, []);

  if (!commentsEnabled) return null;
  return (
    <section className="comments" aria-labelledby="comments-h">
      <h2 id="comments-h">Comments</h2>
      <p className="muted">React with an emoji or leave a comment. Sign in with GitHub to join in.</p>
      <div ref={box} className="comments-box" />
    </section>
  );
}
