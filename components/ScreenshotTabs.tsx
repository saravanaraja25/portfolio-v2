'use client';
import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';

export type Shot = { image: string | null; tab: string; caption: string };

export default function ScreenshotTabs({ shots, title }: { shots: Shot[]; title: string }) {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  const view = useRef<HTMLDivElement>(null);
  const fig = useRef<HTMLElement>(null);
  const visible = useRef(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) setAuto(false);
    const io = new IntersectionObserver(([e]) => (visible.current = e.isIntersecting), { threshold: 0.4 });
    if (fig.current) io.observe(fig.current);
    shots.forEach((s) => s.image && (new Image().src = s.image));
    return () => io.disconnect();
  }, [shots]);

  useEffect(() => {
    if (!auto) return;
    const id = setInterval(() => visible.current && setI((x) => (x + 1) % shots.length), 5000);
    return () => clearInterval(id);
  }, [auto, shots.length]);

  useEffect(() => {
    if (!view.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.fromTo(view.current, { opacity: 0.2, y: 8 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' });
  }, [i]);

  const pick = (n: number) => {
    setAuto(false);
    setI((n + shots.length) % shots.length);
  };
  const s = shots[i];

  return (
    <figure className="browser" ref={fig}>
      <div className="browser-bar">
        <span className="dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <div className="tabs" role="tablist" aria-label={`${title} screens`}>
          {shots.map((x, n) => (
            <button
              key={x.tab}
              ref={(el) => {
                tabs.current[n] = el;
              }}
              role="tab"
              type="button"
              aria-selected={n === i}
              tabIndex={n === i ? 0 : -1}
              onClick={() => pick(n)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                  const next = (n + (e.key === 'ArrowRight' ? 1 : -1) + shots.length) % shots.length;
                  pick(next);
                  tabs.current[next]?.focus();
                }
              }}
            >
              {x.tab}
            </button>
          ))}
        </div>
      </div>
      <div className="browser-view" ref={view} role="tabpanel">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {s.image ? <img src={s.image} alt={`${title}: ${s.tab}`} width={1440} height={900} /> : null}
      </div>
      <figcaption>{s.caption}</figcaption>
    </figure>
  );
}
