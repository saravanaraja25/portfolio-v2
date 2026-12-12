'use client';
import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export default function Ticker({ words }: { words: string[] }) {
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !track.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const loop = gsap.to(track.current, { xPercent: -50, duration: 32, ease: 'none', repeat: -1 });
    const st = ScrollTrigger.create({
      onUpdate: (s) => {
        gsap.to(loop, { timeScale: 1 + Math.min(Math.abs(s.getVelocity()) / 300, 5), duration: 0.2, overwrite: true });
        gsap.to(loop, { timeScale: 1, duration: 1, delay: 0.2 });
      },
    });
    return () => {
      loop.kill();
      st.kill();
    };
  }, []);
  const all = [...words, ...words];
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker-track" ref={track}>
        {all.map((w, i) => (
          <span key={i}>
            <span>{w}</span>
            <span className="star">✶</span>
          </span>
        ))}
      </div>
    </div>
  );
}
