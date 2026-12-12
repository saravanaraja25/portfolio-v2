'use client';
import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const NODES = [
  { id: 'caller', title: 'Caller', sub: 'phone' },
  { id: 'twilio', title: 'Twilio', sub: 'SIP trunk' },
  { id: 'livekit', title: 'LiveKit', sub: 'rooms, SIP' },
  { id: 'worker', title: 'Voice worker', sub: 'LiveKit Agents' },
  { id: 'dash', title: 'Dashboard', sub: 'React' },
  { id: 'api', title: 'API', sub: 'FastAPI' },
  { id: 'db', title: 'Postgres', sub: 'row-level security' },
];
const LINKS: [string, string][] = [
  ['caller', 'twilio'],
  ['twilio', 'livekit'],
  ['livekit', 'worker'],
  ['dash', 'api'],
  ['api', 'livekit'],
  ['api', 'db'],
  ['worker', 'db'],
];

export default function ArchDiagram() {
  const map = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let revealed = false;
    let pulse: gsap.core.Tween | undefined;

    const draw = () => {
      const m = map.current;
      const s = svg.current;
      if (!m || !s) return; // can fire after leaving the page
      const box = m.getBoundingClientRect();
      const rect = (id: string) => {
        const r = m.querySelector(`[data-node="${id}"]`)?.getBoundingClientRect() ?? new DOMRect();
        return { l: r.left - box.left, r: r.right - box.left, t: r.top - box.top, b: r.bottom - box.top, cx: r.left - box.left + r.width / 2, cy: r.top - box.top + r.height / 2 };
      };
      const d = LINKS.map(([a, b]) => {
        const A = rect(a);
        const B = rect(b);
        if (Math.abs(A.cy - B.cy) < 8) {
          const [L, R] = A.cx < B.cx ? [A, B] : [B, A];
          return `M${L.r} ${L.cy} H${R.l}`;
        }
        const [T, D] = A.cy < B.cy ? [A, B] : [B, A];
        if (Math.abs(A.cx - B.cx) < 8) return `M${T.cx} ${T.b} V${D.t}`;
        const midY = (T.b + D.t) / 2;
        return `M${T.cx} ${T.b} V${midY} H${D.cx} V${D.t}`;
      });
      s.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
      s.innerHTML = d.map((p) => `<path class="base" d="${p}"/><path class="pulse" d="${p}"/>`).join('');
      pulse?.kill();
      if (!reduced) pulse = gsap.to(s.querySelectorAll('.pulse'), { strokeDashoffset: -48, duration: 1.2, ease: 'none', repeat: -1 });
      if (!reduced && !revealed) {
        s.querySelectorAll<SVGPathElement>('.base').forEach((p) => {
          const len = p.getTotalLength();
          gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
        });
        gsap.set(s.querySelectorAll('.pulse'), { opacity: 0 });
      }
    };

    draw();
    const ro = new ResizeObserver(() => draw());
    if (map.current) ro.observe(map.current);

    const st = ScrollTrigger.create({
      trigger: map.current,
      start: 'top 75%',
      once: true,
      onEnter: () => {
        const s = svg.current;
        if (reduced || revealed || !s || !map.current) return;
        revealed = true;
        gsap
          .timeline()
          .from(map.current!.querySelectorAll('.node'), { scale: 0.85, opacity: 0, duration: 0.4, stagger: 0.06, ease: 'back.out(2)' })
          .to(s.querySelectorAll('.base'), { strokeDashoffset: 0, duration: 0.6, stagger: 0.08, ease: 'power2.inOut' }, 0.2)
          .to(s.querySelectorAll('.pulse'), { opacity: 1, duration: 0.3 }, '>-0.1');
      },
    });
    return () => {
      ro.disconnect();
      st.kill();
      pulse?.kill();
    };
  }, []);

  return (
    <div className="card arch">
      <div className="arch-head">
        <h3>How a call flows</h3>
        <p>The dashboard and API manage agents. A LiveKit worker runs the voice loop. Twilio carries the phone leg.</p>
      </div>
      <div className="arch-map" ref={map}>
        <svg className="arch-lines" ref={svg} aria-hidden="true" />
        {NODES.map((n) => (
          <div key={n.id} className={`node n-${n.id}`} data-node={n.id}>
            <b>{n.title}</b>
            <span>{n.sub}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
