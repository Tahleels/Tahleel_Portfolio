"use client";

// A short muted loop cut from a project's demo film. It plays only while on screen,
// and not at all for people who ask for reduced motion (they see the poster frame).

import { useEffect, useRef } from "react";

export default function DemoLoop({ src, poster, label }) {
  const v = useRef(null);

  useEffect(() => {
    const video = v.current;
    if (!video) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.35 }
    );
    io.observe(video);
    return () => io.disconnect();
  }, []);

  return (
    <video
      ref={v}
      className="demo-loop"
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-label={label}
    />
  );
}
