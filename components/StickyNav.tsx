'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';

export default function StickyNav({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const pathname = usePathname();
  // reading progress only on blog posts, not the blog index or other pages
  const showProgress = /^\/blog\/[^/]+/.test(pathname ?? '');

  useEffect(() => {
    const nav = ref.current;
    if (!nav) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      nav.classList.toggle('is-stuck', window.scrollY > 40);
      if (!showProgress) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      nav.style.setProperty('--progress', progress.toFixed(4));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    // post height changes as images and code blocks load
    const ro = showProgress ? new ResizeObserver(schedule) : null;
    ro?.observe(document.body);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      ro?.disconnect();
    };
  }, [showProgress]);

  return (
    <header className="nav" ref={ref}>
      {children}
      {showProgress && <span className="nav-progress" aria-hidden="true" />}
    </header>
  );
}
