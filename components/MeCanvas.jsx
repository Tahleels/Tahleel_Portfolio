"use client";

import dynamic from "next/dynamic";

// The neural-network portrait only runs in the browser; until it loads, the flat cut-out stands in.
const NeuralMe = dynamic(() => import("./NeuralMe"), {
  ssr: false,
  loading: () => (
    <div className="me me--wait" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/me/me.webp" alt="" />
    </div>
  ),
});

export default function MeCanvas() {
  return <NeuralMe />;
}
