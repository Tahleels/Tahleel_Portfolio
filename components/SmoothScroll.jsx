"use client";

// Smooth scroll, ported as-is from Scalify (frontend/landing/scroll.js): the same Lenis
// settings and rules. Only the wheel is smoothed, inner panels scroll natively, keys and
// #links glide with an ease-out curve, and reduced-motion users get native scrolling.

import Lenis from "lenis";
import { useEffect } from "react";

const easeOutExpo = (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t));

// On phones the sidebar is a sticky bar at the top; land sections just below it.
const topOffset = () => {
  const side = document.querySelector(".side");
  const sticky = side && getComputedStyle(side).flexDirection === "row";
  return sticky ? -(side.offsetHeight + 8) : 0;
};

export default function SmoothScroll() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lenis = null;
    let raf = 0;

    const scrollToY = (target, { offset = 0, duration = 1.6 } = {}) => {
      if (lenis) return lenis.scrollTo(target, { offset, duration, easing: easeOutExpo });
      const y = typeof target === "number" ? target : target.getBoundingClientRect().top + window.scrollY;
      window.scrollTo(0, y + offset);
    };

    const onKey = (e) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || !lenis) return;
      const t = e.target instanceof HTMLElement ? e.target : null;
      if (t?.closest("input, textarea, select, [contenteditable='true'], [role='tablist'], [role='slider'], [role='dialog']")) return;
      const page = window.innerHeight * 0.85;
      const now = lenis.targetScroll;
      const moves = {
        ArrowDown: [now + 140, 0.8],
        ArrowUp: [now - 140, 0.8],
        PageDown: [now + page, 1.3],
        PageUp: [now - page, 1.3],
        " ": [now + (e.shiftKey ? -page : page), 1.3],
        Home: [0, 1.8],
        End: [lenis.limit, 1.8],
      };
      const move = moves[e.key];
      if (!move) return;
      if (e.key === " " && t?.closest("button, a, summary, [role='button']")) return;
      for (let el = t; el && el !== document.body; el = el.parentElement) {
        const s = getComputedStyle(el).overflowY;
        if ((s === "auto" || s === "scroll") && el.scrollHeight > el.clientHeight) return;
      }
      e.preventDefault();
      lenis.scrollTo(move[0], { duration: move[1], easing: easeOutExpo });
    };

    const onClick = (e) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target instanceof Element ? e.target.closest("a[href^='#']") : null;
      if (!a || a.classList.contains("skip")) return;
      const id = decodeURIComponent(a.hash.slice(1));
      const el = id === "home" ? 0 : document.getElementById(id);
      if (el === null) return;
      e.preventDefault();
      history.pushState(null, "", a.hash);
      scrollToY(el, { offset: el === 0 ? 0 : topOffset() });
    };

    if (!reduced) {
      lenis = new Lenis({
        lerp: 0.055,
        wheelMultiplier: 0.85,
        syncTouch: false,
        autoRaf: false,
        allowNestedScroll: true,
        stopInertiaOnNavigate: true,
      });
      const tick = (now) => {
        lenis.raf(now);
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      window.addEventListener("keydown", onKey);
    }
    document.addEventListener("click", onClick, true);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick, true);
      lenis?.destroy();
    };
  }, []);

  return null;
}
