'use client';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

// Next scrolls the changed page segment into view, which lands below the
// sticky nav. Jump to the real top on every new page instead.
// Back/forward keeps the browser's restored position.
export default function ScrollToTop() {
  const path = usePathname();
  const fromHistory = useRef(false);
  const first = useRef(true);

  useEffect(() => {
    const onPop = () => (fromHistory.current = true);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (fromHistory.current) {
      fromHistory.current = false;
      return;
    }
    if (window.location.hash) return;
    const top = () => window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    top();
    // Next runs its own segment scroll after commit; win the last word.
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      top();
      raf2 = requestAnimationFrame(top);
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [path]);

  return null;
}
