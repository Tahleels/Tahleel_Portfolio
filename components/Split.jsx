"use client";

// Headlines rise word by word from a mask the first time they come into view, as on
// Scalify (frontend/landing/index.js, startHeadlines). Screen readers get the plain text.

import { useEffect, useRef } from "react";

export default function Split({ as: Tag = "h2", text, id, className = "" }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.classList.add("is-in");
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.classList.add("is-in");
        io.disconnect();
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const words = text.trim().split(/\s+/);
  return (
    <Tag ref={ref} id={id} className={`split ${className}`} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} aria-hidden="true">
          <span className="word">
            <span style={{ transitionDelay: `${i * 45}ms` }}>{w}</span>
          </span>
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </Tag>
  );
}
