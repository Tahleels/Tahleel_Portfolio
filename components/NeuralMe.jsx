"use client";

// Me, as a neural network. About 14,000 neurons start as a layered network, wired densely
// together, and flow like a liquid into my face: each one takes its place, colour and depth
// from my cut-out photo and depth map, and the links rewire into a mesh over the face.
// Scrolling the hero away dissolves me back into the network; tapping rewires me again.
// The pointer ripples the neurons, and a drag turns me to show the depth.
// Every position is worked out on the GPU from one progress value, so it stays smooth.

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

const ASPECT = 1080 / 1068;
const SIZE = 3.2; // height of the portrait in world units
const COUNT = 14000;
const MAX_Y = 0.55; // drag turn, about 30 degrees
const MAX_X = 0.2;

// Shared by points and links, so a link always ends exactly on its two neurons.
const MORPH = `
uniform float uProgress, uTime, uPush;
uniform vec2 uMouse;
attribute vec3 aStart;
attribute float aSeed;
attribute vec3 aColor;
float ease(float k) { return k * k * k * (k * (k * 6.0 - 15.0) + 10.0); }
vec3 morph(out float e) {
  // Neurons nearer the bottom and with a lower seed arrive first, so I form like a rising liquid.
  float delay = aSeed * 0.32 + (0.5 - position.y / ${SIZE.toFixed(1)}) * 0.28;
  float k = clamp(uProgress * 1.6 - delay, 0.0, 1.0);
  e = ease(k);
  vec3 p = mix(aStart, position, e);
  // Tendrils: a swirling pull that is strongest mid-flight and gone once in place.
  float w = sin(3.14159 * e);
  float s = aSeed * 6.2831;
  p += vec3(
    sin(s * 7.0 + uTime * 1.3 + position.y * 3.0),
    cos(s * 5.0 + uTime * 1.1 + position.x * 3.0),
    sin(s * 3.0 + uTime * 0.9)
  ) * w * 0.42;
  // The network drifts while it waits; the face only breathes.
  p += vec3(sin(uTime * 0.6 + s), cos(uTime * 0.5 + s * 1.3), sin(uTime * 0.4 + s * 0.7)) * mix(0.05, 0.006, e);
  // The pointer pushes neurons aside a little; they spring back when it leaves.
  vec2 d = p.xy - uMouse;
  float r = length(d);
  float f = smoothstep(0.7, 0.0, r) * uPush;
  p.xy += (d / max(r, 0.001)) * f * 0.07;
  p.z += f * 0.22;
  return p;
}`;

const POINT_VERT = `
${MORPH}
uniform float uPx;
varying vec3 vCol;
varying float vE;
void main() {
  float e;
  vec3 p = morph(e);
  vE = e;
  // Waiting neurons glow cream; arrived ones take the photo's colour.
  vCol = mix(vec3(1.0, 0.95, 0.86), aColor, e);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = uPx * mix(0.75, 1.0, e) * (5.2 / -mv.z);
  gl_Position = projectionMatrix * mv;
}`;

const POINT_FRAG = `
precision highp float;
varying vec3 vCol;
varying float vE;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  float a = smoothstep(0.5, 0.18, d);
  gl_FragColor = vec4(vCol, a);
}`;

const LINE_VERT = `
${MORPH}
attribute float aLong;
varying float vA;
varying vec3 vCol;
void main() {
  float e;
  vec3 p = morph(e);
  // Long links make the dense web of the network and let go as I form; short ones stay as a mesh.
  vA = aLong > 0.5 ? (1.0 - e) * 0.22 : mix(0.012, 0.42, e * e);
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

function pixels(img, w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);
  return ctx.getImageData(0, 0, w, h).data;
}

// Sample neurons from the photo: denser along edges (eyes, jaw, hair line) so the face reads.
function buildNetwork(colorImg, depthImg) {
  const W = 200;
  const H = Math.round(W / ASPECT);
  const col = pixels(colorImg, W, H);
  const dep = pixels(depthImg, W, H);
  const lum = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) {
    lum[i] = col[i * 4 + 3] > 120 ? (col[i * 4] * 0.3 + col[i * 4 + 1] * 0.59 + col[i * 4 + 2] * 0.11) / 255 : -1;
  }
  const cand = [];
  let total = 0;
  for (let y = 1; y < H - 1; y++) {
    const fade = Math.min(1, (1 - y / H) / 0.14); // the torso thins out at the bottom
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      if (lum[i] < 0) continue;
      const gx = Math.abs((lum[i + 1] < 0 ? lum[i] : lum[i + 1]) - (lum[i - 1] < 0 ? lum[i] : lum[i - 1]));
      const gy = Math.abs((lum[i + W] < 0 ? lum[i] : lum[i + W]) - (lum[i - W] < 0 ? lum[i] : lum[i - W]));
      const wgt = (0.55 + Math.min(1, (gx + gy) * 4) * 1.6) * fade;
      if (wgt <= 0.02) continue;
      total += wgt;
      cand.push(i, total);
    }
  }
  const rand = rng(7);
  const n = COUNT;
  const pos = new Float32Array(n * 3);
  const start = new Float32Array(n * 3);
  const color = new Float32Array(n * 3);
  const seed = new Float32Array(n);
  const m = cand.length / 2;
  for (let k = 0; k < n; k++) {
    // Pick a pixel in proportion to its weight (binary search on the running total).
    const t = rand() * total;
    let lo = 0;
    let hi = m - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cand[mid * 2 + 1] < t) lo = mid + 1;
      else hi = mid;
    }
    const i = cand[lo * 2];
    const px = (i % W) + rand() - 0.5;
    const py = Math.floor(i / W) + rand() - 0.5;
    pos[k * 3] = (px / W - 0.5) * SIZE * ASPECT;
    pos[k * 3 + 1] = (0.5 - py / H) * SIZE - 0.05;
    pos[k * 3 + 2] = (dep[i * 4] / 255) * 0.7;
    // Slightly brighter than the photo, so the face holds up as small dots.
    color[k * 3] = Math.min(1, (col[i * 4] / 255) * 1.12 + 0.04);
    color[k * 3 + 1] = Math.min(1, (col[i * 4 + 1] / 255) * 1.12 + 0.03);
    color[k * 3 + 2] = Math.min(1, (col[i * 4 + 2] / 255) * 1.12 + 0.03);
    // Start: a layered network, 8 layers of 12 x 9 neurons, turned so it reads as 3D.
    // Several sparks share each neuron, so the nodes glow and the links between them web up.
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

  // Links: each neuron to its two nearest neighbours on the face (a spatial grid keeps it fast),
  // plus a few long links that make the network look densely wired before it forms.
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

  const points = new THREE.BufferGeometry();
  points.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  points.setAttribute("aStart", new THREE.BufferAttribute(start, 3));
  points.setAttribute("aColor", new THREE.BufferAttribute(color, 3));
  points.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));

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
    }
    lSeed[v] = seed[k];
    for (let c = 0; c < 3; c++) lCol[v * 3 + c] = color[k * 3 + c];
    lLong[v] = longs[v >> 1];
  }
  const lines = new THREE.BufferGeometry();
  lines.setAttribute("position", new THREE.BufferAttribute(lPos, 3));
  lines.setAttribute("aStart", new THREE.BufferAttribute(lStart, 3));
  lines.setAttribute("aColor", new THREE.BufferAttribute(lCol, 3));
  lines.setAttribute("aSeed", new THREE.BufferAttribute(lSeed, 1));
  lines.setAttribute("aLong", new THREE.BufferAttribute(lLong, 1));
  // The morph moves everything far from the stored positions; never cull it.
  const big = new THREE.Sphere(new THREE.Vector3(), 10);
  points.boundingSphere = big;
  lines.boundingSphere = big;
  return { points, lines };
}

function Network({ still, ctl }) {
  const group = useRef();
  const { gl, camera, size } = useThree();
  const [colorTex, depthTex] = useLoader(THREE.TextureLoader, ["/me/me.webp", "/me/me-depth.png"]);
  const { points, lines } = useMemo(() => buildNetwork(colorTex.image, depthTex.image), [colorTex, depthTex]);

  const uniforms = useMemo(
    () => ({
      uProgress: { value: still ? 1 : 0 },
      uTime: { value: 0 },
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
      points.dispose();
      lines.dispose();
      pointMat.dispose();
      lineMat.dispose();
    },
    [points, lines, pointMat, lineMat],
  );

  // Dots keep the same size on screen whatever the canvas size.
  useEffect(() => {
    uniforms.uPx.value = Math.max(2, Math.min(4.2, size.height / 150)) * gl.getPixelRatio();
  }, [size.height, gl, uniforms]);

  useFrame((state, dt) => {
    const c = ctl.current;
    const u = uniforms;
    if (!still) u.uTime.value = state.clock.elapsedTime;
    // Form once on screen; a tap dissolves and reforms; scrolling away dissolves.
    if (still) u.uProgress.value = 1;
    else {
      c.form = Math.min(1, c.form + dt / 3.6);
      if (c.rewire > 0) c.rewire = Math.max(0, c.rewire - dt / 2.6);
      const pulse = c.rewire > 0 ? Math.sin(Math.PI * c.rewire) * 0.85 : 0;
      const target = Math.max(0, c.form * (1 - c.scroll) - pulse);
      u.uProgress.value += (target - u.uProgress.value) * Math.min(1, dt * 6);
    }
    // Pointer: place it on the portrait plane.
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    u.uMouse.value.set(c.px * half * camera.aspect, c.py * half);
    u.uPush.value += ((c.inside && !still ? 1 : 0) - u.uPush.value) * Math.min(1, dt * 5);

    const g = group.current;
    if (!g) return;
    const idle = still ? 0 : Math.sin(state.clock.elapsedTime * 0.45) * 0.05;
    const ty = c.active ? c.y : c.follow.x * 0.12 + idle;
    const tx = c.active ? c.x : -c.follow.y * 0.06;
    const k = c.active ? 0.3 : Math.min(1, dt * 3);
    g.rotation.y += (Math.max(-MAX_Y, Math.min(MAX_Y, ty)) - g.rotation.y) * k;
    g.rotation.x += (Math.max(-MAX_X, Math.min(MAX_X, tx)) - g.rotation.x) * k;
  });

  return (
    <group ref={group}>
      <lineSegments geometry={lines} material={lineMat} frustumCulled={false} />
      <points geometry={points} material={pointMat} frustumCulled={false} />
    </group>
  );
}

export default function NeuralMe() {
  const wrap = useRef();
  const ctl = useRef({
    form: 0, scroll: 0, rewire: 0, active: false, inside: false,
    x: 0, y: 0, sx: 0, sy: 0, ox: 0, oy: 0, px: 9, py: 9, follow: { x: 0, y: 0 },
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
      c.follow.x = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width * 0.9)));
      c.follow.y = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height * 0.9)));
      c.px = ((e.clientX - r.left) / r.width) * 2 - 1;
      c.py = -(((e.clientY - r.top) / r.height) * 2 - 1);
      c.inside = e.pointerType === "mouse" && Math.abs(c.px) < 1 && Math.abs(c.py) < 1;
      if (c.active) {
        c.y = c.oy + (e.clientX - c.sx) / 260;
        c.x = c.ox + (e.clientY - c.sy) / 600;
      }
    };
    const onUp = (e) => {
      const c = ctl.current;
      if (!c.active) return;
      c.active = false;
      // A tap (no real drag) rewires me.
      if (Math.hypot(e.clientX - c.sx, e.clientY - c.sy) < 6 && c.rewire === 0) c.rewire = 1;
    };
    // Scrolling the hero out of view dissolves me back into the network.
    const onScroll = () => {
      const r = wrap.current?.getBoundingClientRect();
      if (!r) return;
      ctl.current.scroll = Math.max(0, Math.min(1, -r.top / (r.height * 0.9)));
    };
    const onLeave = () => (ctl.current.inside = false);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    onScroll();
    return () => {
      mq.removeEventListener("change", onMq);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const onDown = (e) => {
    const c = ctl.current;
    c.active = true;
    c.sx = e.clientX;
    c.sy = e.clientY;
    c.oy = c.follow.x * 0.12;
    c.ox = -c.follow.y * 0.06;
    c.y = c.oy;
    c.x = c.ox;
  };

  return (
    <div ref={wrap} className="me" onPointerDown={onDown} aria-hidden="true">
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
