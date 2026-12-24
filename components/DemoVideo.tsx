'use client';
import { useRef, useState } from 'react';

type Props = { title: string; src: string; poster: string | null; captions: string | null; caption: string };

export default function DemoVideo({ title, src, poster, captions, caption }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  return (
    <figure className="demo-video" id="demo">
      <div className="demo-video-frame">
        {/* preload="none": nothing is downloaded until the visitor presses play */}
        <video
          ref={video}
          src={src}
          poster={poster ?? undefined}
          preload="none"
          controls={started}
          playsInline
          width={1920}
          height={1080}
          aria-label={`${title} demo video`}
          onPlay={() => setStarted(true)}
        >
          {captions ? <track kind="captions" src={captions} srcLang="en" label="English" /> : null}
        </video>
        {started ? null : (
          <button
            type="button"
            className="demo-video-play"
            onClick={() => {
              setStarted(true);
              video.current?.focus();
              void video.current?.play();
            }}
          >
            <span>
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                <path d="M7 4.5v15l12.5-7.5z" fill="currentColor" />
              </svg>
              Watch the demo
            </span>
          </button>
        )}
      </div>
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}
