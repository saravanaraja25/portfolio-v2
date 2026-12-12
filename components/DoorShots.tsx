'use client';
import { useEffect, useState } from 'react';

// Quietly cycles project screenshots inside the Projects door.
export default function DoorShots({ images }: { images: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (images.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => setI((x) => (x + 1) % images.length), 3200);
    return () => clearInterval(id);
  }, [images.length]);
  return (
    <div className="door-shots" aria-hidden="true">
      <div className="browser-bar">
        <span className="dots">
          <i />
          <i />
          <i />
        </span>
      </div>
      <div className="door-shots-view">
        {images.map((src, n) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={src} src={src} alt="" loading="lazy" className={n === i ? 'is-on' : undefined} />
        ))}
      </div>
    </div>
  );
}
