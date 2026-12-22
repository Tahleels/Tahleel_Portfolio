"use client";

// A neural network that keeps turning into things. About 12,000 neurons wait as a slowly
// spinning, layered network, flow like a liquid into a shape (an AI agent, a chat, a globe,
// code, a gear, an agent graph, "AI"), hold it, dissolve back into the network and become
// something else, picked at random each time. A tap rewires it early, scrolling away
// dissolves it, and the pointer ripples the neurons. Shapes stay flat and front-on.
// Every position is worked out on the GPU from one progress value, so it stays smooth.

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

const SIZE = 2.7; // shape height in world units
const COUNT = 12000;
// One loop, in seconds: form, hold, dissolve, rest as the network.
const FORM = 3.2;
const HOLD = 3.6;
const MELT = 2.6;
const REST = 1.6;
const LOOP = FORM + HOLD + MELT + REST;

// Shared by points and links, so a link always ends exactly on its two neurons.
const MORPH = `
uniform float uProgress, uTime, uPush, uSpin;
uniform vec2 uMouse;
attribute vec3 aStart;
attribute float aSeed;
attribute vec3 aColor;
float ease(float k) { return k * k * k * (k * (k * 6.0 - 15.0) + 10.0); }
vec3 morph(out float e) {
  float delay = aSeed * 0.32 + (0.5 - position.y / ${SIZE.toFixed(1)}) * 0.28;
  float k = clamp(uProgress * 1.6 - delay, 0.0, 1.0);
  e = ease(k);
  float cs = cos(uSpin), sn = sin(uSpin);
  vec3 s0 = vec3(aStart.x * cs + aStart.z * sn, aStart.y, -aStart.x * sn + aStart.z * cs);
  vec3 p = mix(s0, position, e);
  float w = sin(3.14159 * e);
  float s = aSeed * 6.2831;
  p += vec3(
    sin(s * 7.0 + uTime * 1.3 + position.y * 3.0),
    cos(s * 5.0 + uTime * 1.1 + position.x * 3.0),
    sin(s * 3.0 + uTime * 0.9)
  ) * w * 0.42;
  p += vec3(sin(uTime * 0.6 + s), cos(uTime * 0.5 + s * 1.3), sin(uTime * 0.4 + s * 0.7)) * mix(0.05, 0.008, e);
  vec2 d = p.xy - uMouse;
  float r = length(d);
  float f = smoothstep(0.7, 0.0, r) * uPush;
  p.xy += (d / max(r, 0.001)) * f * 0.08;
  return p;
}`;

const POINT_VERT = `
${MORPH}
uniform float uPx;
varying vec3 vCol;
void main() {
  float e;
  vec3 p = morph(e);
  vCol = mix(vec3(1.0, 0.95, 0.86), aColor, e);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = uPx * mix(0.75, 1.0, e) * (5.2 / -mv.z);
  gl_Position = projectionMatrix * mv;
}`;

const POINT_FRAG = `
precision highp float;
varying vec3 vCol;
void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  gl_FragColor = vec4(vCol, smoothstep(0.5, 0.18, d));
}`;

const LINE_VERT = `
${MORPH}
attribute float aLong;
varying float vA;
varying vec3 vCol;
void main() {
  float e;
  vec3 p = morph(e);
  vA = aLong > 0.5 ? (1.0 - e) * 0.22 : mix(0.012, 0.34, e * e);
  vCol = mix(vec3(1.0, 0.95, 0.86), aColor, e);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

const LINE_FRAG = `
precision highp float;
varying float vA;
varying vec3 vCol;
void main() { gl_FragColor = vec4(vCol, vA); }`;

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---- The shapes, drawn white on a 256px canvas; neurons are sampled from the ink. ----
const C = 256;
function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}
const SHAPES = {
  agent(g) {
    // A robot head: the AI agent.
    g.lineWidth = 7;
    g.beginPath(); g.moveTo(128, 52); g.lineTo(128, 30); g.stroke();
    g.beginPath(); g.arc(128, 24, 10, 0, Math.PI * 2); g.fill();
    rr(g, 52, 52, 152, 128, 30); g.fill();
    rr(g, 34, 92, 18, 48, 8); g.fill();
    rr(g, 204, 92, 18, 48, 8); g.fill();
    rr(g, 88, 190, 80, 40, 14); g.fill();
    g.globalCompositeOperation = "destination-out";
    g.beginPath(); g.arc(98, 108, 17, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(158, 108, 17, 0, Math.PI * 2); g.fill();
    rr(g, 94, 144, 68, 12, 6); g.fill();
    g.globalCompositeOperation = "source-over";
  },
  chat(g) {
    rr(g, 30, 46, 196, 132, 34); g.fill();
    g.beginPath(); g.moveTo(70, 170); g.lineTo(52, 220); g.lineTo(112, 176); g.fill();
    g.globalCompositeOperation = "destination-out";
    for (const x of [86, 128, 170]) { g.beginPath(); g.arc(x, 112, 14, 0, Math.PI * 2); g.fill(); }
    g.globalCompositeOperation = "source-over";
  },
  globe(g) {
    g.lineWidth = 9;
    g.beginPath(); g.arc(128, 128, 100, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.ellipse(128, 128, 44, 100, 0, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(128, 28); g.lineTo(128, 228); g.stroke();
    g.beginPath(); g.moveTo(28, 128); g.lineTo(228, 128); g.stroke();
    g.beginPath(); g.moveTo(44, 78); g.lineTo(212, 78); g.stroke();
    g.beginPath(); g.moveTo(44, 178); g.lineTo(212, 178); g.stroke();
  },
  code(g) {
    g.font = "900 150px Arial, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("</>", 128, 134);
  },
  ai(g) {
    g.font = "900 190px Arial, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("AI", 128, 138);
  },
  gear(g) {
    const teeth = 10;
    g.beginPath();
    for (let i = 0; i < teeth * 2; i++) {
      const a0 = (i / (teeth * 2)) * Math.PI * 2;
      const a1 = ((i + 1) / (teeth * 2)) * Math.PI * 2;
      const r = i % 2 === 0 ? 112 : 88;
      g.arc(128, 128, r, a0, a1);
    }
    g.closePath();
    g.fill();
    g.globalCompositeOperation = "destination-out";
    g.beginPath(); g.arc(128, 128, 40, 0, Math.PI * 2); g.fill();
    g.globalCompositeOperation = "source-over";
  },
  graph(g) {
    // An agent graph: an orchestrator wired to its tools.
    const nodes = [[128, 128, 30], [50, 56, 18], [206, 56, 18], [36, 168, 18], [220, 168, 18], [128, 228, 18], [128, 30, 14]];
    g.lineWidth = 8;
    for (const [x, y] of nodes.slice(1)) { g.beginPath(); g.moveTo(128, 128); g.lineTo(x, y); g.stroke(); }
    g.beginPath(); g.moveTo(50, 56); g.lineTo(36, 168); g.stroke();
    g.beginPath(); g.moveTo(206, 56); g.lineTo(220, 168); g.stroke();
    for (const [x, y, r] of nodes) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
  },
};
const ORDER = Object.keys(SHAPES);

// Warm, bright colours, so the shapes glow on the magenta band.
const PALETTE = [
  [1.0, 0.97, 0.9],
  [1.0, 0.86, 0.52],
  [0.98, 0.76, 0.33],
  [1.0, 1.0, 1.0],
];

function sampleShape(draw, rand) {
  const cv = document.createElement("canvas");
  cv.width = C;
  cv.height = C;
  const g = cv.getContext("2d", { willReadFrequently: true });
  g.fillStyle = "#fff";
  g.strokeStyle = "#fff";
  g.lineCap = "round";
  g.lineJoin = "round";
  draw(g);
  const img = g.getImageData(0, 0, C, C).data;
  const A = (x, y) => (x < 0 || y < 0 || x >= C || y >= C ? 0 : img[(y * C + x) * 4 + 3] / 255);
  const cand = [];
  let total = 0;
  for (let y = 1; y < C - 1; y += 1) {
    for (let x = 1; x < C - 1; x += 1) {
      const a = A(x, y);
      if (a < 0.5) continue;
      const edge = Math.abs(A(x + 1, y) - A(x - 1, y)) + Math.abs(A(x, y + 1) - A(x, y - 1));
      total += 0.5 + edge * 2.5; // outlines get more neurons, so shapes read crisply
      cand.push(y * C + x, total);
    }
  }
  const m = cand.length / 2;
  const pos = new Float32Array(COUNT * 3);
  const color = new Float32Array(COUNT * 3);
  for (let k = 0; k < COUNT; k++) {
    const t = rand() * total;
    let lo = 0;
    let hi = m - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cand[mid * 2 + 1] < t) lo = mid + 1;
      else hi = mid;
    }
    const i = cand[lo * 2];
    const px = (i % C) + rand() - 0.5;
    const py = Math.floor(i / C) + rand() - 0.5;
    pos[k * 3] = (px / C - 0.5) * SIZE;
    pos[k * 3 + 1] = (0.5 - py / C) * SIZE;
    pos[k * 3 + 2] = (rand() - 0.5) * 0.12;
    const c = PALETTE[Math.floor(rand() * PALETTE.length)];
    color.set(c, k * 3);
  }
  return { pos, color };
}

// Links: each neuron to its two nearest neighbours in the shape, plus a few long links that
// make the network look densely wired before it forms.
function linkPairs(pos, rand) {
  const n = COUNT;
  const cell = 0.06;
  const grid = new Map();
  const key = (cx, cy) => cx * 4096 + cy;
  for (let k = 0; k < n; k++) {
    const g = key(Math.floor(pos[k * 3] / cell), Math.floor(pos[k * 3 + 1] / cell));
    if (!grid.has(g)) grid.set(g, []);
    grid.get(g).push(k);
  }
  const pairs = [];
  const longs = [];
  const seen = new Set();
  for (let k = 0; k < n; k++) {
    const x = pos[k * 3];
    const y = pos[k * 3 + 1];
    const cx = Math.floor(x / cell);
    const cy = Math.floor(y / cell);
    let b1 = -1, b2 = -1, d1 = 1e9, d2 = 1e9;
    for (let ox = -1; ox <= 1; ox++) {
      for (let oy = -1; oy <= 1; oy++) {
        const list = grid.get(key(cx + ox, cy + oy));
        if (!list) continue;
        for (const j of list) {
          if (j === k) continue;
          const dx = pos[j * 3] - x;
          const dy = pos[j * 3 + 1] - y;
          const d = dx * dx + dy * dy;
          if (d < d1) { d2 = d1; b2 = b1; d1 = d; b1 = j; }
          else if (d < d2) { d2 = d; b2 = j; }
        }
      }
    }
    for (const j of [b1, b2]) {
      if (j < 0) continue;
      const id = k < j ? k * n + j : j * n + k;
      if (seen.has(id)) continue;
      seen.add(id);
      pairs.push(k, j);
      longs.push(0);
    }
    if (rand() < 0.05) {
      pairs.push(k, Math.floor(rand() * n));
      longs.push(1);
    }
  }
  return { pairs, longs };
}

function buildAll() {
  const rand = rng(11);
  // The network every shape starts from: 8 layers of 12 x 9 neurons, turned so it reads as 3D.
  const start = new Float32Array(COUNT * 3);
  const seed = new Float32Array(COUNT);
  for (let k = 0; k < COUNT; k++) {
    const layer = Math.floor(rand() * 8);
    const lx = -1.1 + layer * (2.2 / 7);
    const ly = -0.95 + Math.floor(rand() * 12) * (1.9 / 11) + (rand() - 0.5) * 0.02;
    const lz = -0.65 + Math.floor(rand() * 9) * (1.3 / 8) + (rand() - 0.5) * 0.02;
    const a = 0.75;
    const tilt = 0.18;
    const sx = lx * Math.cos(a) + lz * Math.sin(a);
    const sz = -lx * Math.sin(a) + lz * Math.cos(a);
    start[k * 3] = sx;
    start[k * 3 + 1] = ly * Math.cos(tilt) - sz * Math.sin(tilt);
    start[k * 3 + 2] = ly * Math.sin(tilt) + sz * Math.cos(tilt);
    seed[k] = rand();
  }
  const big = new THREE.Sphere(new THREE.Vector3(), 10);
  return ORDER.map((name) => {
    const { pos, color } = sampleShape(SHAPES[name], rand);
    const points = new THREE.BufferGeometry();
    points.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    points.setAttribute("aStart", new THREE.BufferAttribute(start, 3));
    points.setAttribute("aColor", new THREE.BufferAttribute(color, 3));
    points.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    points.boundingSphere = big;

    const { pairs, longs } = linkPairs(pos, rand);
    const L = pairs.length;
    const lPos = new Float32Array(L * 3);
    const lStart = new Float32Array(L * 3);
    const lCol = new Float32Array(L * 3);
    const lSeed = new Float32Array(L);
    const lLong = new Float32Array(L);
    for (let v = 0; v < L; v++) {
      const k = pairs[v];
      for (let c = 0; c < 3; c++) {
        lPos[v * 3 + c] = pos[k * 3 + c];
        lStart[v * 3 + c] = start[k * 3 + c];
        lCol[v * 3 + c] = color[k * 3 + c];
      }
      lSeed[v] = seed[k];
      lLong[v] = longs[v >> 1];
    }
    const lines = new THREE.BufferGeometry();
    lines.setAttribute("position", new THREE.BufferAttribute(lPos, 3));
    lines.setAttribute("aStart", new THREE.BufferAttribute(lStart, 3));
    lines.setAttribute("aColor", new THREE.BufferAttribute(lCol, 3));
    lines.setAttribute("aSeed", new THREE.BufferAttribute(lSeed, 1));
    lines.setAttribute("aLong", new THREE.BufferAttribute(lLong, 1));
    lines.boundingSphere = big;
    return { name, points, lines };
  });
}

// A random next shape, never the same one twice in a row.
function nextShape(cur) {
  let n = cur;
  while (n === cur) n = Math.floor(Math.random() * ORDER.length);
  return n;
}

function Network({ still, ctl }) {
  const { gl, camera, size } = useThree();
  const shapes = useMemo(() => buildAll(), []);
  const pointsRef = useRef();
  const linesRef = useRef();

  const uniforms = useMemo(
    () => ({
      uProgress: { value: still ? 1 : 0 },
      uTime: { value: 0 },
      uSpin: { value: 0 },
      uPush: { value: 0 },
      uMouse: { value: new THREE.Vector2(9, 9) },
      uPx: { value: 2.4 },
    }),
    [still],
  );
  const pointMat = useMemo(
    () => new THREE.ShaderMaterial({ vertexShader: POINT_VERT, fragmentShader: POINT_FRAG, uniforms, transparent: true, depthWrite: false }),
    [uniforms],
  );
  const lineMat = useMemo(
    () => new THREE.ShaderMaterial({ vertexShader: LINE_VERT, fragmentShader: LINE_FRAG, uniforms, transparent: true, depthWrite: false }),
    [uniforms],
  );

  useEffect(
    () => () => {
      shapes.forEach((s) => {
        s.points.dispose();
        s.lines.dispose();
      });
      pointMat.dispose();
      lineMat.dispose();
    },
    [shapes, pointMat, lineMat],
  );

  useEffect(() => {
    uniforms.uPx.value = Math.max(2, Math.min(4.2, size.height / 150)) * gl.getPixelRatio();
  }, [size.height, gl, uniforms]);

  useFrame((state, dt) => {
    const c = ctl.current;
    const u = uniforms;
    if (!still) u.uTime.value = state.clock.elapsedTime;
    if (still) u.uProgress.value = 1;
    else {
      c.t += Math.min(dt, 0.1);
      u.uSpin.value += dt * 0.25;
      const ph = c.t % LOOP;
      let loop;
      if (ph < FORM) loop = ph / FORM;
      else if (ph < FORM + HOLD) loop = 1;
      else if (ph < FORM + HOLD + MELT) loop = 1 - (ph - FORM - HOLD) / MELT;
      else loop = 0;
      // Once it has melted back into the network, quietly pick what it becomes next.
      if (ph >= FORM + HOLD + MELT && !c.swapped && u.uProgress.value < 0.02) {
        c.shape = nextShape(c.shape);
        c.swapped = true;
      }
      if (ph < FORM) c.swapped = false;
      if (c.rewire > 0) c.rewire = Math.max(0, c.rewire - dt / 2.6);
      const pulse = c.rewire > 0 ? Math.sin(Math.PI * c.rewire) * 0.85 : 0;
      const target = Math.max(0, loop * (1 - c.scroll) - pulse);
      u.uProgress.value += (target - u.uProgress.value) * Math.min(1, dt * 6);
    }
    const s = shapes[c.shape];
    if (pointsRef.current && pointsRef.current.geometry !== s.points) pointsRef.current.geometry = s.points;
    if (linesRef.current && linesRef.current.geometry !== s.lines) linesRef.current.geometry = s.lines;

    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    u.uMouse.value.set(c.px * half * camera.aspect, c.py * half);
    u.uPush.value += ((c.inside && !still ? 1 : 0) - u.uPush.value) * Math.min(1, dt * 5);
  });

  return (
    <group>
      <lineSegments ref={linesRef} geometry={shapes[ctl.current.shape].lines} material={lineMat} frustumCulled={false} />
      <points ref={pointsRef} geometry={shapes[ctl.current.shape].points} material={pointMat} frustumCulled={false} />
    </group>
  );
}

export default function NeuralShapes() {
  const wrap = useRef();
  const ctl = useRef({
    t: 0, scroll: 0, rewire: 0, inside: false, px: 9, py: 9, swapped: false,
    shape: Math.floor(Math.random() * ORDER.length),
  });
  const [still, setStill] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setStill(mq.matches);
    const onMq = (e) => setStill(e.matches);
    mq.addEventListener("change", onMq);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    if (wrap.current) io.observe(wrap.current);

    const onMove = (e) => {
      const r = wrap.current?.getBoundingClientRect();
      if (!r) return;
      const c = ctl.current;
      c.px = ((e.clientX - r.left) / r.width) * 2 - 1;
      c.py = -(((e.clientY - r.top) / r.height) * 2 - 1);
      c.inside = e.pointerType === "mouse" && Math.abs(c.px) < 1 && Math.abs(c.py) < 1;
    };
    const onScroll = () => {
      const r = wrap.current?.getBoundingClientRect();
      if (!r) return;
      ctl.current.scroll = Math.max(0, Math.min(1, -r.top / (r.height * 0.9)));
    };
    const onLeave = () => (ctl.current.inside = false);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    onScroll();
    return () => {
      mq.removeEventListener("change", onMq);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const onTap = () => {
    if (ctl.current.rewire === 0) ctl.current.rewire = 1;
  };

  return (
    <div ref={wrap} className="me" onClick={onTap} aria-hidden="true">
      <Canvas
        flat
        linear
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 5.2], fov: 36 }}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        frameloop={visible ? "always" : "demand"}
      >
        <Network still={still} ctl={ctl} />
      </Canvas>
    </div>
  );
}
