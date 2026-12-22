// Lays out the skills map once, on the server at build time, so visitors download
// no physics code and their browser does no layout work. The result is plain data.

import { forceCollide, forceLink, forceManyBody, forceSimulation, forceX, forceY } from "d3-force";
import { GRAPH_LINKS, GRAPH_NODES } from "@/content/graph";

export const W = 1000;
export const H = 640;
export const R = { project: 13, work: 17, skill: 8 };

export function layout() {
  const nodes = GRAPH_NODES.map((n) => ({ ...n }));
  const links = GRAPH_LINKS.map(([source, target]) => ({ source, target }));
  const sim = forceSimulation(nodes)
    .force("link", forceLink(links).id((d) => d.id).distance((l) => (l.source.type === "work" ? 70 : 92)).strength(0.55))
    .force("charge", forceManyBody().strength((d) => (d.type === "skill" ? -160 : -320)))
    .force("x", forceX(W / 2).strength(0.045))
    .force("y", forceY(H / 2).strength(0.075))
    .force("collide", forceCollide((d) => R[d.type] + 34))
    .stop();
  for (let i = 0; i < 400; i++) sim.tick();
  // Stretch the result to fill the frame, leaving room for labels.
  const xs = nodes.map((n) => n.x);
  const ys = nodes.map((n) => n.y);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  nodes.forEach((n) => {
    n.x = 90 + ((n.x - x0) / (x1 - x0 || 1)) * (W - 180);
    n.y = 50 + ((n.y - y0) / (y1 - y0 || 1)) * (H - 100);
  });
  const plain = (n) => ({ id: n.id, x: n.x, y: n.y });
  return {
    nodes: nodes.map(({ vx, vy, index, ...n }) => n),
    links: links.map((l) => ({ source: plain(l.source), target: plain(l.target) })),
  };
}
