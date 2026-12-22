"use client";

// Loads the WebGL scene only in the browser, after the page's text is on screen.
import dynamic from "next/dynamic";

const HeroScene = dynamic(() => import("./HeroScene"), {
  ssr: false,
  loading: () => <div className="hero-scene hero-scene--wait" aria-hidden="true" />,
});

export default function HeroCanvas() {
  return <HeroScene />;
}
