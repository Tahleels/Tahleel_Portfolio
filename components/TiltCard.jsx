"use client";

// A card that tilts toward the cursor in 3D, with a moving glare. Writes CSS variables
// straight to the element, so pointer movement never re-renders React.
// Off for touch screens and for people who ask for reduced motion.

import { useRef } from "react";

export default function TiltCard({ as: Tag = "article", className = "", max = 9, style, children }) {
  const el = useRef(null);
  const frame = useRef(0);

  function allowed() {
    return (
      typeof window !== "undefined" &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function onMove(e) {
    if (!allowed()) return;
    const node = el.current;
    const r = node.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      node.style.setProperty("--rx", `${((0.5 - y) * max).toFixed(2)}deg`);
      node.style.setProperty("--ry", `${((x - 0.5) * max).toFixed(2)}deg`);
      node.style.setProperty("--gx", `${(x * 100).toFixed(1)}%`);
      node.style.setProperty("--gy", `${(y * 100).toFixed(1)}%`);
      node.classList.add("is-tilting");
    });
  }

  function onLeave() {
    const node = el.current;
    cancelAnimationFrame(frame.current);
    node.style.setProperty("--rx", "0deg");
    node.style.setProperty("--ry", "0deg");
    node.classList.remove("is-tilting");
  }

  return (
    <Tag ref={el} className={`tilt ${className}`} style={style} onPointerMove={onMove} onPointerLeave={onLeave}>
      <div className="tilt-inner">
        {children}
        <span className="tilt-glare" aria-hidden="true" />
      </div>
    </Tag>
  );
}
