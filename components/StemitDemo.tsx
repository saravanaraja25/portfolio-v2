'use client';
import { useEffect, useRef, useState } from 'react';
import { createEngine, STEMS, type Engine } from '@/lib/audio';

/* ---------- terminal replay ---------- */
const C = (cls: string, t: string) => `<span class="${cls}">${t}</span>`;
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const BANNER = [
  '      _                 _ _',
  '  ___| |_ ___ _ __ ___ (_) |_',
  " / __| __/ _ \\ '_ ` _ \\| | __|",
  ' \\__ \\ ||  __/ | | | | | | |_',
  ' |___/\\__\\___|_| |_| |_|_|\\__|',
].map(esc).join('\n');
const W = 30;
const boxLine = (plain: string, html: string) => `│  ${html}${' '.repeat(Math.max(0, W - 2 - plain.length))}│\n`;

type Step = { type: 'cmd'; text: string } | { type: 'out'; html: string; pause?: number } | { type: 'bar' };
const SCRIPT: Step[] = [
  { type: 'cmd', text: 'npx stemit-cli split "https://youtube.com/watch?v=…"' },
  { type: 'out', html: C('t-cyan', BANNER) + '\n' + C('t-gray', '  stem separator · BPM · key · mix') + '\n', pause: 300 },
  { type: 'out', html: C('t-cyan', 'Separating stems…') + '\n' + C('t-gray', '(model: htdemucs → vocals, drums, bass, other)'), pause: 200 },
  { type: 'bar' },
  { type: 'out', html: C('t-green', '✔ Stems separated  (4 tracks)') + '\n', pause: 300 },
  {
    type: 'out',
    html:
      `╭${'─'.repeat(W)}╮\n` +
      boxLine('stemit — done!', C('t-bold t-cyan', 'stemit — done!')) +
      boxLine('', '') +
      boxLine('BPM   96', `${C('t-gray', 'BPM  ')} ${C('t-yellow', '96')}`) +
      boxLine('Key   A minor', `${C('t-gray', 'Key  ')} ${C('t-yellow', 'A minor')}`) +
      boxLine('', '') +
      boxLine('Stems:', C('t-gray', 'Stems:')) +
      ['vocals', 'drums', 'bass', 'other'].map((n) => boxLine(`  ✔ ${n}.wav`, `  ${C('t-green', '✔')} ${n}.wav`)).join('') +
      `╰${'─'.repeat(W)}╯\n`,
    pause: 600,
  },
  { type: 'cmd', text: 'stemit split ./song.mp3 --mute vocals' },
  { type: 'out', html: C('t-green', '✔ Saved mute-vocals.wav') + C('t-gray', '  (instrumental)') + '\n', pause: 200 },
];

function Terminal() {
  const body = useRef<HTMLPreElement>(null);
  useEffect(() => {
    const el = body.current!;
    const prompt = C('t-green', '❯ ');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const full = () =>
      SCRIPT.map((s) => (s.type === 'cmd' ? prompt + esc(s.text) : s.type === 'bar' ? C('t-cyan', '█'.repeat(24)) + ' 100%' : s.html)).join('\n');
    if (reduced) {
      el.innerHTML = full();
      return;
    }
    let stopped = false;
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
    async function run() {
      let html = '';
      const render = (extra = '') => !stopped && (el.innerHTML = html + extra + '<span class="caret"></span>');
      for (const s of SCRIPT) {
        if (stopped) return;
        if (s.type === 'cmd') {
          html += (html ? '\n' : '') + prompt;
          for (let i = 1; i <= s.text.length; i++) {
            render(esc(s.text.slice(0, i)));
            await sleep(22 + Math.random() * 40);
          }
          html += esc(s.text) + '\n';
          render();
          await sleep(350);
        } else if (s.type === 'bar') {
          for (let p = 0; p <= 24; p++) {
            render(C('t-cyan', '█'.repeat(p)) + C('t-gray', '░'.repeat(24 - p)) + ` ${Math.round((p / 24) * 100)}%`);
            await sleep(55);
          }
          html += C('t-cyan', '█'.repeat(24)) + ' 100%\n';
        } else {
          html += s.html + '\n';
          render();
          await sleep(s.pause ?? 150);
        }
      }
    }
    el.innerHTML = prompt + '<span class="caret"></span>';
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          io.disconnect();
          run();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => {
      stopped = true;
      io.disconnect();
    };
  }, []);
  return (
    <div className="terminal" aria-label="Example stemit session">
      <div className="term-bar">
        <span className="dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span>~/music</span>
      </div>
      <pre className="term-body" ref={body} />
    </div>
  );
}

/* ---------- mixer ---------- */
function Mixer() {
  const engine = useRef<Engine | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [, force] = useState(0);

  useEffect(() => {
    engine.current = createEngine();
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    import('@/lib/scenes').then(({ createStems }) => {
      if (cancelled || !canvas.current || !engine.current) return;
      cleanup = createStems(canvas.current, { engine: engine.current, stems: STEMS, reducedMotion });
    });
    // stop when scrolled away
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting && engine.current?.playing) {
        engine.current.stop();
        setPlaying(false);
      }
    });
    io.observe(root.current!);
    return () => {
      cancelled = true;
      cleanup?.();
      io.disconnect();
      engine.current?.dispose();
    };
  }, []);

  const toggle = async () => {
    const e = engine.current!;
    if (e.playing) e.stop();
    else await e.start();
    setPlaying(e.playing);
  };
  const act = async (id: string, kind: 'mute' | 'solo') => {
    const e = engine.current!;
    if (kind === 'mute') e.toggleMute(id);
    else e.toggleSolo(id);
    if (!e.playing) await toggle();
    force((n) => n + 1);
  };
  const st = engine.current?.state() ?? { muted: new Set<string>(), solo: null };

  return (
    <div className="mixer card" ref={root}>
      <div className="mixer-head">
        <div>
          <h3>Try mute and solo</h3>
          <p>A short loop generated in your browser, split into four tracks the way stemit splits a song.</p>
        </div>
        <button className="btn btn-sun play" type="button" aria-pressed={playing} onClick={toggle}>
          <span className="play-icon" aria-hidden="true" />
          <span>{playing ? 'Stop' : 'Play'}</span>
        </button>
      </div>
      <canvas ref={canvas} aria-hidden="true" />
      <ul className="tracks">
        {STEMS.map((s) => {
          const on = engine.current ? engine.current.isOn(s.id) : true;
          return (
            <li key={s.id} className={on ? 'track' : 'track is-off'}>
              <span className="track-name">
                <i style={{ background: s.color }} />
                {s.label}
              </span>
              <span className="track-btns">
                <button type="button" aria-pressed={st.muted.has(s.id) && !st.solo} aria-label={`Mute ${s.label}`} onClick={() => act(s.id, 'mute')}>
                  M
                </button>
                <button type="button" aria-pressed={st.solo === s.id} aria-label={`Solo ${s.label}`} onClick={() => act(s.id, 'solo')}>
                  S
                </button>
              </span>
            </li>
          );
        })}
      </ul>
      <p className="mixer-meta">
        <span>96 BPM</span>
        <span>A minor</span>
      </p>
    </div>
  );
}

export default function StemitDemo() {
  return (
    <div className="stem-grid">
      <Terminal />
      <Mixer />
    </div>
  );
}
