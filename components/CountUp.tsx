'use client';
import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

// Counts a number up once when it scrolls into view.
export default function CountUp({ value, format = 'plain' }: { value: number; format?: 'plain' | 'compact' }) {
  const el = useRef<HTMLSpanElement>(null);
  const fmt = (n: number) =>
    format === 'compact'
      ? new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n)
      : Math.round(n).toLocaleString('en');

  useEffect(() => {
    const node = el.current;
    if (!node || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const obj = { n: 0 };
    node.textContent = fmt(0);
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        gsap.to(obj, { n: value, duration: 1.2, ease: 'power3.out', onUpdate: () => (node.textContent = fmt(obj.n)) });
      },
      { threshold: 0.6 },
    );
    io.observe(node);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return <span ref={el}>{fmt(value)}</span>;
}
