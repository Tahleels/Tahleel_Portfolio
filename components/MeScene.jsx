"use client";

// Me, in 2.5D. The cut-out photo is laid on a finely divided plane and pushed forward by a
// depth map (head and shoulders rounded out), then lit from that depth and given film grain.
// I lean slightly toward the pointer, turn up to about 14 degrees when dragged, and settle back
// facing front. The turn never narrows the photo: the plane is stretched to keep its width.

import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

const VERT = `
uniform sampler2D tDepth;
uniform float uDepth;
varying vec2 vUv;
void main() {
  vUv = uv;
  vec3 p = position;
  p.z += texture2D(tDepth, uv).r * uDepth;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

const FRAG = `
precision highp float;
uniform sampler2D tColor;
uniform sampler2D tDepth;
uniform vec2 uTexel;
uniform vec3 uLight;
uniform float uTime, uGrain;
varying vec2 vUv;
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main() {
  vec4 c = texture2D(tColor, vUv);
  // Fade the cut at the bottom of the photo so the torso ends softly.
  float a = c.a * smoothstep(0.0, 0.16, vUv.y);
  if (a < 0.03) discard;
  float dx = texture2D(tDepth, vUv + vec2(uTexel.x, 0.0)).r - texture2D(tDepth, vUv - vec2(uTexel.x, 0.0)).r;
  float dy = texture2D(tDepth, vUv + vec2(0.0, uTexel.y)).r - texture2D(tDepth, vUv - vec2(0.0, uTexel.y)).r;
  vec3 n = normalize(vec3(-dx * 7.0, -dy * 7.0, 1.0));
  float l = clamp(dot(n, normalize(uLight)), 0.0, 1.0);
  vec3 col = c.rgb * (0.84 + 0.26 * l);
  float rim = pow(1.0 - n.z, 1.6);
  col += vec3(1.0, 0.72, 0.32) * rim * 0.45;
  float t = floor(uTime * 14.0);
  col += (hash(gl_FragCoord.xy + t * 17.13) - 0.5) * uGrain;
  gl_FragColor = vec4(col, a);
}`;

const ASPECT = 1080 / 1068;
const MAX_Y = 0.24; // about 14 degrees, only while dragging
const MAX_X = 0.12;

function Me({ still, drag }) {
  const group = useRef();
  const [color, depth] = useLoader(THREE.TextureLoader, ["/me/me.webp", "/me/me-depth.png"]);
  const material = useMemo(() => {
    color.colorSpace = THREE.NoColorSpace;
    depth.colorSpace = THREE.NoColorSpace;
    color.anisotropy = 4;
    return new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      uniforms: {
        tColor: { value: color },
        tDepth: { value: depth },
        uDepth: { value: 0.62 },
        uTexel: { value: new THREE.Vector2(1 / 300, 1 / 297) },
        uLight: { value: new THREE.Vector3(-0.5, 0.6, 1) },
        uTime: { value: 0 },
        uGrain: { value: 0.07 },
      },
    });
  }, [color, depth]);

  useEffect(() => () => material.dispose(), [material]);

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    material.uniforms.uTime.value = state.clock.elapsedTime;
    const d = drag.current;
    const idle = still ? 0 : Math.sin(state.clock.elapsedTime * 0.5) * 0.025;
    // While dragging, follow the drag; otherwise follow the pointer and settle.
    const ty = d.active ? d.y : d.follow.x * 0.1 + idle;
    const tx = d.active ? d.x : -d.follow.y * 0.05;
    const k = d.active ? 0.35 : Math.min(1, dt * 4);
    g.rotation.y += (Math.max(-MAX_Y, Math.min(MAX_Y, ty)) - g.rotation.y) * k;
    g.rotation.x += (Math.max(-MAX_X, Math.min(MAX_X, tx)) - g.rotation.x) * k;
    // A turned plane looks narrower; stretch it back so the photo always keeps its real width.
    g.scale.set(1 / Math.cos(g.rotation.y), 1 / Math.cos(g.rotation.x), 1);
    // Light swings with the turn, so the face reads as round.
    material.uniforms.uLight.value.set(-0.5 - g.rotation.y * 0.8, 0.6 + g.rotation.x, 1);
  });

  return (
    <group ref={group}>
      <mesh material={material} position={[0, -0.05, 0]}>
        <planeGeometry args={[3.2 * ASPECT, 3.2, 220, 220]} />
      </mesh>
    </group>
  );
}

export default function MeScene() {
  const wrap = useRef();
  const drag = useRef({ active: false, x: 0, y: 0, sx: 0, sy: 0, follow: { x: 0, y: 0 } });
  const [still, setStill] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setStill(mq.matches);
    const onMq = (e) => setStill(e.matches);
    mq.addEventListener("change", onMq);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    if (wrap.current) io.observe(wrap.current);
    // Follow the pointer anywhere on the page, relative to where I am.
    const onMove = (e) => {
      const r = wrap.current?.getBoundingClientRect();
      if (!r) return;
      const d = drag.current;
      d.follow.x = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width * 0.9)));
      d.follow.y = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height * 0.9)));
      if (d.active) {
        d.y = d.oy + (e.clientX - d.sx) / 320;
        d.x = d.ox + (e.clientY - d.sy) / 700;
      }
    };
    const onUp = () => (drag.current.active = false);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      mq.removeEventListener("change", onMq);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, []);

  const onDown = (e) => {
    const d = drag.current;
    d.active = true;
    d.sx = e.clientX;
    d.sy = e.clientY;
    d.oy = d.follow.x * 0.1;
    d.ox = -d.follow.y * 0.05;
    d.y = d.oy;
    d.x = d.ox;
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
        <Me still={still} drag={drag} />
      </Canvas>
    </div>
  );
}
