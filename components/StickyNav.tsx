'use client';
import { useEffect, useRef, type ReactNode } from 'react';

export default function StickyNav({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const onScroll = () => ref.current?.classList.toggle('is-stuck', window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <header className="nav" ref={ref}>
      {children}
    </header>
  );
}
