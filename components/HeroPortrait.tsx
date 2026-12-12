'use client';
import { useEffect, useRef } from 'react';

export default function HeroPortrait({ src, alt, stickers }: { src: string; alt: string; stickers: string[] }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    import('@/lib/scenes').then(({ createRing }) => {
      if (cancelled || !canvas.current) return;
      cleanup = createRing(canvas.current, { reducedMotion });
    });
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);
  return (
    <div className="portrait">
      <canvas ref={canvas} aria-hidden="true" />
      <div className="disc" aria-hidden="true" />
      <div className="pop">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} width={982} height={964} fetchPriority="high" />
      </div>
      {stickers[0] ? <span className="sticker sticker-a">{stickers[0]}</span> : null}
      {stickers[1] ? <span className="sticker sticker-b">{stickers[1]}</span> : null}
    </div>
  );
}
