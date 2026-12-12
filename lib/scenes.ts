import * as THREE from 'three';
import type { Engine, Stem } from './audio';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const COLORS = [0x3b6cff, 0xffd23f, 0xff8fd8, 0x74e8b5];

function toonGradient() {
  const data = new Uint8Array([110, 110, 110, 255, 200, 200, 200, 255, 255, 255, 255, 255]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

type Cleanup = () => void;

function renderLoop(
  canvas: HTMLCanvasElement,
  renderer: THREE.WebGLRenderer,
  draw: (t: number) => void,
): Cleanup & { now: () => void } {
  let visible = true;
  let raf = 0;
  let alive = true;
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf && alive) raf = requestAnimationFrame(frame);
  });
  io.observe(canvas);
  const t0 = performance.now();
  let last = 0;
  function frame(now: number) {
    raf = 0;
    if (!visible || !alive) return;
    last = (now - t0) / 1000;
    draw(last);
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
  const stop = () => {
    alive = false;
    cancelAnimationFrame(raf);
    io.disconnect();
    renderer.dispose();
  };
  // redraw immediately (after a resize clears the buffer while paused)
  return Object.assign(stop, { now: () => alive && draw(last) });
}

function makeRenderer(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  return renderer;
}

/* ================================================================
   Hero: a ring of chunky bars around the portrait, like a speaker.
   Idles with a wave, leans toward the cursor, follows the music.
   ================================================================ */
export function createRing(
  canvas: HTMLCanvasElement,
  { engine, reducedMotion }: { engine?: Engine | null; reducedMotion: boolean },
): Cleanup {
  const renderer = makeRenderer(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10);
  scene.add(new THREE.AmbientLight(0xffffff, 1.5));
  const light = new THREE.DirectionalLight(0xffffff, 2.2);
  light.position.set(-3, 4, 5);
  scene.add(light);

  const N = 60;
  const R0 = 0.33; // in units of canvas size; photo radius is 0.28
  const geo = new THREE.BoxGeometry(1, 1, 1);
  geo.translate(0, 0.5, 0);
  const mat = new THREE.MeshToonMaterial({ gradientMap: toonGradient() });
  const bars = new THREE.InstancedMesh(geo, mat, N);
  const lines = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.BackSide }), N);
  const color = new THREE.Color();
  for (let i = 0; i < N; i++) bars.setColorAt(i, color.setHex(COLORS[i % 4]));
  const ring = new THREE.Group();
  ring.add(lines, bars);
  scene.add(ring);

  let size = 1;
  function resize() {
    const w = canvas.clientWidth;
    if (!w) return;
    size = w;
    renderer.setSize(w, w, false);
    camera.left = -w / 2;
    camera.right = w / 2;
    camera.top = w / 2;
    camera.bottom = -w / 2;
    camera.near = -w;
    camera.far = w;
    camera.updateProjectionMatrix();
    loop?.now();
  }
  let loop: ReturnType<typeof renderLoop> | undefined;
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  // pointer, in canvas-relative coordinates
  const ptr = { x: 0, y: 0, angle: 0, near: 0 };
  const tilt = { x: 0, y: 0 };
  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    ptr.x = Math.max(-1, Math.min(1, dx / r.width));
    ptr.y = Math.max(-1, Math.min(1, dy / r.height));
    ptr.angle = Math.atan2(-dy, dx);
    ptr.near = Math.max(0, 1 - Math.hypot(dx, dy) / r.width);
  };
  window.addEventListener('pointermove', onMove);

  const amp = new Float32Array(N).fill(0.3);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const z = new THREE.Vector3(0, 0, 1);
  const pos = new THREE.Vector3();
  const scl = new THREE.Vector3();

  const stop = (loop = renderLoop(canvas, renderer, (t) => {
    const music = engine?.masterLevels() ?? null;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      let target;
      if (music) {
        const half = N / 2;
        const k = i < half ? i : N - 1 - i; // mirror the spectrum around the ring
        target = 0.12 + (music[Math.floor((k / half) * 36) + 1] / 255) ** 1.4 * 1.1;
      } else if (reducedMotion) {
        target = 0.3;
      } else {
        target = 0.28 + 0.16 * Math.sin(t * 1.8 + i * 0.42) + 0.1 * Math.sin(t * 2.9 - i * 0.83);
      }
      // bars lean toward the cursor
      const d = Math.abs(((a - ptr.angle + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      target += Math.max(0, 1 - d / 0.7) * ptr.near * 0.7;
      amp[i] += (target - amp[i]) * 0.18;

      const len = size * (0.02 + amp[i] * 0.13);
      const w = size * 0.017;
      const depth = size * 0.03;
      const o = size * 0.0045;
      q.setFromAxisAngle(z, a - Math.PI / 2);
      pos.set(Math.cos(a) * R0 * size, Math.sin(a) * R0 * size, 0);
      m.compose(pos, q, scl.set(w, len, depth));
      bars.setMatrixAt(i, m);
      pos.set(Math.cos(a) * (R0 * size - o), Math.sin(a) * (R0 * size - o), 0);
      m.compose(pos, q, scl.set(w + o * 2, len + o * 2, depth + o * 2));
      lines.setMatrixAt(i, m);
    }
    bars.instanceMatrix.needsUpdate = true;
    lines.instanceMatrix.needsUpdate = true;
    if (bars.instanceColor) bars.instanceColor.needsUpdate = true;

    tilt.x += (ptr.y * 0.5 - tilt.x) * 0.06;
    tilt.y += (ptr.x * 0.6 - tilt.y) * 0.06;
    ring.rotation.x = tilt.x;
    ring.rotation.y = tilt.y;
    if (!reducedMotion) ring.rotation.z = t * 0.05;
    renderer.render(scene, camera);
  }));
  return () => {
    stop();
    ro.disconnect();
    window.removeEventListener('pointermove', onMove);
  };
}

/* ================================================================
   stemit: four blocks of bars, one per stem, fed by its analyser.
   Rows behind the front one show the last few frames.
   ================================================================ */
export function createStems(
  canvas: HTMLCanvasElement,
  { engine, stems, reducedMotion }: { engine: Engine; stems: Stem[]; reducedMotion: boolean },
): Cleanup {
  const renderer = makeRenderer(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 2, 0.1, 100);
  camera.position.set(0, 6.2, 10.5);
  camera.lookAt(0, 0.2, 0);
  scene.add(new THREE.AmbientLight(0xffffff, 1.4));
  const light = new THREE.DirectionalLight(0xffffff, 2.4);
  light.position.set(-4, 8, 6);
  scene.add(light);
  const gradientMap = toonGradient();

  const COLS = 6;
  const ROWS = 4;
  const PITCH = 0.36;
  const BLOCK = COLS * PITCH;
  const GAP = 0.55;
  const total = stems.length * BLOCK + (stems.length - 1) * GAP;

  const geo = new RoundedBoxGeometry(0.28, 1, 0.28, 2, 0.05);
  geo.translate(0, 0.5, 0);
  const count = stems.length * COLS * ROWS;
  const bars = new THREE.InstancedMesh(geo, new THREE.MeshToonMaterial({ gradientMap }), count);
  const lines = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.BackSide }), count);
  scene.add(lines, bars);

  // a plate under each stem
  const plateGeo = new RoundedBoxGeometry(BLOCK + 0.3, 0.18, ROWS * PITCH + 0.3, 3, 0.07);
  const color = new THREE.Color();
  stems.forEach((s, si) => {
    const x0 = -total / 2 + si * (BLOCK + GAP) + BLOCK / 2;
    const plate = new THREE.Mesh(plateGeo, new THREE.MeshToonMaterial({ color: new THREE.Color(s.color).lerp(new THREE.Color(0xffffff), 0.55), gradientMap }));
    const edge = new THREE.Mesh(plateGeo, new THREE.MeshBasicMaterial({ color: 0, side: THREE.BackSide }));
    edge.scale.set(1.03, 1.35, 1.05);
    plate.position.set(x0, -0.1, 0);
    edge.position.copy(plate.position);
    scene.add(edge, plate);
    for (let k = 0; k < COLS * ROWS; k++) bars.setColorAt(si * COLS * ROWS + k, color.set(s.color));
  });

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // keep the full width in view on narrow screens
    const needed = total + 1.2;
    const dist = needed / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / camera.aspect;
    const d = Math.max(9, dist * 1.12);
    camera.position.set(0, d * 0.4, d * 0.9);
    camera.lookAt(0, 1.1, 0);
    camera.updateProjectionMatrix();
    loop?.now();
  }
  let loop: ReturnType<typeof renderLoop> | undefined;
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  const hist = stems.map(() => Array.from({ length: ROWS }, () => new Float32Array(COLS)));
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const pos = new THREE.Vector3();
  const scl = new THREE.Vector3();
  let frameN = 0;

  const stop = (loop = renderLoop(canvas, renderer, (t) => {
    frameN++;
    stems.forEach((s, si) => {
      const data = engine.levels(s.id);
      const on = engine.isOn(s.id);
      const h = hist[si];
      if (frameN % 4 === 0) {
        for (let r = ROWS - 1; r > 0; r--) h[r].set(h[r - 1]);
      }
      for (let c = 0; c < COLS; c++) {
        let v;
        if (data) v = (data[c * 2 + 1] / 255) ** 1.3;
        else v = reducedMotion ? 0.12 : 0.1 + 0.06 * Math.sin(t * 2 + c * 0.7 + si * 1.3);
        if (!on) v = 0.02;
        h[0][c] += (v - h[0][c]) * 0.35;
      }
      const x0 = -total / 2 + si * (BLOCK + GAP) + PITCH / 2;
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const i = si * COLS * ROWS + r * COLS + c;
          const height = 0.08 + h[r][c] * 3.2 * (1 - r * 0.18);
          pos.set(x0 + c * PITCH, 0, (ROWS / 2 - r - 0.5) * PITCH);
          m.compose(pos, q, scl.set(1, height, 1));
          bars.setMatrixAt(i, m);
          pos.y = -0.025;
          m.compose(pos, q, scl.set(1.22, height + 0.05, 1.22));
          lines.setMatrixAt(i, m);
        }
      }
    });
    bars.instanceMatrix.needsUpdate = true;
    lines.instanceMatrix.needsUpdate = true;
    renderer.render(scene, camera);
  }));
  return () => {
    stop();
    ro.disconnect();
  };
}
