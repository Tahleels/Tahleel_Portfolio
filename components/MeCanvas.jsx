"use client";

import dynamic from "next/dynamic";

// The shape-shifting neural network only runs in the browser; until it loads, the space is held.
const NeuralShapes = dynamic(() => import("./NeuralShapes"), {
  ssr: false,
  loading: () => <div className="me" aria-hidden="true" />,
});

export default function MeCanvas() {
  return <NeuralShapes />;
}
