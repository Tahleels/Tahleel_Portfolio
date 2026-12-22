"use client";

// The hero's 3D piece: an agent graph (a faceted core with nodes and links orbiting it),
// lit in the portfolio's gold palette and re-screened through Scalify's own print pass, a 45 degree
// halftone with animated film grain. Drawn with React Three Fiber.

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useTheme } from "./useTheme";

const PALETTE = ["#d6a13a", "#f2c14e", "#e08a1e", "#9c6b2f", "#b5562d", "#ead7b0"];
const BG = { light: "#efede8", dark: "#0a0a0a" };
const LINE = { light: "#1a1208", dark: "#d9c7a3" };

const VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

// Scalify's landing/grain-pass.js, plus a linear-to-sRGB step.
const FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D tScene;
uniform vec2 uRes;
uniform float uTime, uCell, uDots, uGrain;

float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float luma(vec3 c){ return dot(c, vec3(0.299, 0.587, 0.114)); }
// The scene texture is linear; convert to sRGB here, since a ShaderMaterial skips the output transform.
vec3 toS(vec3 c){ return pow(max(c, 0.0), vec3(0.4545)); }

void main(){
  vec2 px = vUv * uRes;
  vec4 src = vec4(toS(texture2D(tScene, vUv).rgb), 1.0);
  mat2 rot = mat2(0.7071, -0.7071, 0.7071, 0.7071);
  vec2 g = rot * px / uCell;
  vec2 centre = (floor(g) + 0.5) * uCell;
  vec2 cuv = clamp((transpose(rot) * centre) / uRes, 0.0, 1.0);
  float l = luma(toS(texture2D(tScene, cuv).rgb));
  float r = sqrt(clamp(l, 0.02, 1.0)) * 0.72;
  float dot_ = 1.0 - smoothstep(r - 0.16, r + 0.16, length(fract(g) - 0.5));
  float amount = uDots * (1.0 - smoothstep(0.35, 0.95, l));
  vec3 col = mix(src.rgb, src.rgb * mix(0.62, 1.28, dot_), amount);
  float t = floor(uTime * 14.0);
  float n = hash(px + t * 17.13) - 0.5;
  float coarse = hash(floor(px / 2.0) + t * 5.7) - 0.5;
  col += (n * 0.65 + coarse * 0.35) * uGrain * (0.55 + 0.9 * (1.0 - l));
  gl_FragColor = vec4(col, 1.0);
}`;

// Seeded so the graph is the same on every visit.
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

function useGraph() {
  return useMemo(() => {
    const rand = rng(20261020);
    const nodes = [];
    const count = 34;
    for (let i = 0; i < count; i++) {
      // Fibonacci sphere, pushed in and out so it reads as a cloud rather than a ball.
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = i * 2.399963;
      const rad = 1.9 + rand() * 0.9;
      nodes.push({
        p: new THREE.Vector3(Math.cos(th) * r * rad, y * rad * 0.82, Math.sin(th) * r * rad),
        s: 0.06 + rand() * 0.11,
        c: PALETTE[Math.floor(rand() * PALETTE.length)],
      });
    }
    // Link every node to its two nearest neighbours, and a few to the core.
    const seg = [];
    nodes.forEach((n, i) => {
      const near = nodes
        .map((m, j) => ({ j, d: n.p.distanceTo(m.p) }))
        .filter((x) => x.j !== i)
        .sort((a, b) => a.d - b.d)
        .slice(0, 2);
      near.forEach(({ j }) => seg.push(n.p, nodes[j].p));
      if (i % 4 === 0) seg.push(n.p, new THREE.Vector3(0, 0, 0));
    });
    const lines = new THREE.BufferGeometry().setFromPoints(seg);
    return { nodes, lines };
  }, []);
}

function Graph({ still, theme }) {
  const group = useRef();
  const core = useRef();
  const { nodes, lines } = useGraph();
  const pointer = useThree((s) => s.pointer);

  useFrame((state, dt) => {
    if (!group.current || still) return;
    const g = group.current;
    g.rotation.y += dt * 0.12;
    // Ease toward the pointer for a little parallax.
    g.rotation.x += (pointer.y * 0.25 - g.rotation.x) * 0.04;
    g.position.x += (pointer.x * 0.25 - g.position.x) * 0.04;
    core.current.rotation.x += dt * 0.18;
    core.current.rotation.z += dt * 0.07;
  });

  return (
    <group ref={group} rotation={[0.25, 0.6, 0]}>
      <mesh ref={core}>
        <icosahedronGeometry args={[1.05, 1]} />
        <meshStandardMaterial color="#d6a13a" roughness={0.32} metalness={0.55} flatShading />
      </mesh>
      <mesh scale={1.32}>
        <icosahedronGeometry args={[1.05, 1]} />
        <meshBasicMaterial color="#f2c14e" wireframe transparent opacity={0.32} />
      </mesh>
      {nodes.map((n, i) => (
        <mesh key={i} position={n.p} scale={n.s}>
          <sphereGeometry args={[1, 20, 20]} />
          <meshStandardMaterial color={n.c} roughness={0.35} />
        </mesh>
      ))}
      <lineSegments geometry={lines}>
        <lineBasicMaterial color={LINE[theme]} transparent opacity={theme === "dark" ? 0.28 : 0.32} />
      </lineSegments>
    </group>
  );
}

// Takes over rendering: scene to a texture, then the print pass to the screen.
function PrintPass({ theme }) {
  const { gl, scene, camera, size } = useThree();
  const pass = useMemo(() => {
    const target = new THREE.WebGLRenderTarget(2, 2, { samples: 4 });
    const uniforms = {
      tScene: { value: target.texture },
      uRes: { value: new THREE.Vector2(2, 2) },
      uTime: { value: 0 },
      uCell: { value: 3.4 },
      uDots: { value: 0.85 },
      uGrain: { value: 0.22 },
    };
    const material = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, depthTest: false, depthWrite: false });
    const quad = new THREE.Scene();
    quad.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material));
    return { target, uniforms, material, quad, cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1) };
  }, []);

  useEffect(() => {
    const dpr = gl.getPixelRatio();
    const w = Math.max(2, Math.floor(size.width * dpr));
    const h = Math.max(2, Math.floor(size.height * dpr));
    pass.target.setSize(w, h);
    pass.uniforms.uRes.value.set(w, h);
    pass.uniforms.uCell.value = 3.4 * Math.max(1, dpr * 0.85);
  }, [gl, size, pass]);

  useEffect(() => () => {
    pass.target.dispose();
    pass.material.dispose();
  }, [pass]);

  useEffect(() => {
    // Grain reads stronger on black, so it is eased off in the dark theme.
    pass.uniforms.uGrain.value = theme === "dark" ? 0.12 : 0.22;
  }, [theme, pass]);

  useFrame((state) => {
    pass.uniforms.uTime.value = state.clock.elapsedTime;
    gl.setRenderTarget(pass.target);
    gl.render(scene, camera);
    gl.setRenderTarget(null);
    gl.render(pass.quad, pass.cam);
  }, 1);

  return null;
}

export default function HeroScene() {
  const theme = useTheme();
  const [still, setStill] = useState(false);
  const [visible, setVisible] = useState(true);
  const wrap = useRef();

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setStill(mq.matches);
    const onChange = (e) => setStill(e.matches);
    mq.addEventListener("change", onChange);
    // Stop drawing while the hero is scrolled away.
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0 });
    if (wrap.current) io.observe(wrap.current);
    return () => {
      mq.removeEventListener("change", onChange);
      io.disconnect();
    };
  }, []);

  return (
    <div ref={wrap} className="hero-scene" aria-hidden="true">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 8.4], fov: 40 }}
        frameloop={still || !visible ? "demand" : "always"}
        gl={{ antialias: false, powerPreference: "high-performance" }}
      >
        <color attach="background" args={[BG[theme]]} />
        <ambientLight intensity={0.55} />
        <directionalLight position={[4, 5, 6]} intensity={2.2} color="#fff4e6" />
        <directionalLight position={[-5, -2, -3]} intensity={1.2} color="#ffb347" />
        <Graph still={still} theme={theme} />
        <PrintPass theme={theme} />
      </Canvas>
    </div>
  );
}
