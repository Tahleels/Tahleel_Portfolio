"use client";

// An interactive map of projects, work and skills. Hover or tap a node to light up what it
// connects to; the panel lists those links as buttons, so it works by keyboard too.
// The layout is computed once with d3-force, then drawn as plain SVG.

import { forceCollide, forceLink, forceManyBody, forceSimulation, forceX, forceY } from "d3-force";
import { useEffect, useMemo, useState } from "react";
import { GRAPH_LINKS, GRAPH_NODES } from "@/content/graph";

const W = 1000;
const H = 640;
const R = { project: 13, work: 17, skill: 8 };

function layout() {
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
  return { nodes, links };
}

export default function KnowledgeGraph() {
  const [graph, setGraph] = useState(null);
  const [hover, setHover] = useState(null);
  const [picked, setPicked] = useState(null);

  useEffect(() => setGraph(layout()), []);

  const neighbours = useMemo(() => {
    const m = new Map(GRAPH_NODES.map((n) => [n.id, new Set()]));
    GRAPH_LINKS.forEach(([a, b]) => {
      m.get(a).add(b);
      m.get(b).add(a);
    });
    return m;
  }, []);

  const focus = hover ?? picked;
  const lit = focus ? new Set([focus, ...neighbours.get(focus)]) : null;
  const byId = useMemo(() => new Map(GRAPH_NODES.map((n) => [n.id, n])), []);
  const current = picked ? byId.get(picked) : null;

  return (
    <div className="kg">
      <div className="kg-stage">
        {graph ? (
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Map of my projects, work and skills">
            <g className="kg-links">
              {graph.links.map((l) => {
                const on = lit && lit.has(l.source.id) && lit.has(l.target.id) && (l.source.id === focus || l.target.id === focus);
                return (
                  <line
                    key={`${l.source.id}-${l.target.id}`}
                    x1={l.source.x}
                    y1={l.source.y}
                    x2={l.target.x}
                    y2={l.target.y}
                    className={on ? "is-on" : lit ? "is-dim" : ""}
                  />
                );
              })}
            </g>
            {graph.nodes.map((n) => {
              const state = !lit ? "" : lit.has(n.id) ? (n.id === focus ? "is-focus" : "is-on") : "is-dim";
              return (
                <g
                  key={n.id}
                  className={`kg-node kg-node--${n.type} ${state}`}
                  transform={`translate(${n.x} ${n.y})`}
                  tabIndex={0}
                  role="button"
                  aria-label={`${n.label}: show what it connects to`}
                  onMouseEnter={() => setHover(n.id)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(n.id)}
                  onBlur={() => setHover(null)}
                  onClick={() => setPicked(n.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setPicked(n.id);
                    }
                  }}
                >
                  <circle r={R[n.type]} />
                  <text y={-R[n.type] - 7} textAnchor="middle">
                    {n.label}
                  </text>
                </g>
              );
            })}
          </svg>
        ) : (
          <div className="kg-wait" aria-hidden="true" />
        )}
        <ul className="kg-legend" aria-label="Legend">
          <li className="kg-key kg-key--work">Work</li>
          <li className="kg-key kg-key--project">Project</li>
          <li className="kg-key kg-key--skill">Skill</li>
        </ul>
      </div>

      <aside className="kg-panel" aria-live="polite">
        {current ? (
          <>
            <p className="label label--dot">{current.type === "skill" ? "Skill" : current.type === "work" ? "Work" : "Project"}</p>
            <h3>{current.label}</h3>
            <p className="kg-blurb">{current.blurb ?? "Used in the projects below."}</p>
            <p className="label kg-sub">{current.type === "skill" ? "Where I used it" : "Connected to"}</p>
            <ul className="kg-chips">
              {[...neighbours.get(picked)].map((id) => (
                <li key={id}>
                  <button type="button" onClick={() => setPicked(id)} onMouseEnter={() => setHover(id)} onMouseLeave={() => setHover(null)}>
                    {byId.get(id).label}
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" className="kg-reset" onClick={() => setPicked(null)}>
              Show everything
            </button>
          </>
        ) : (
          <>
            <p className="label label--dot">How to read it</p>
            <h3>{GRAPH_NODES.filter((n) => n.type !== "skill").length - 1} builds, {GRAPH_NODES.filter((n) => n.type === "skill").length} skills</h3>
            <p className="kg-blurb">
              Gold dots are things I built, white dots are what I built them with, and the black dot is where I work.
              Hover to preview; click to pin a node and see its links here.
            </p>
            <p className="label kg-sub">Start with</p>
            <ul className="kg-chips">
              {["maxnet", "scalify", "agents", "rag"].map((id) => (
                <li key={id}>
                  <button type="button" onClick={() => setPicked(id)}>
                    {byId.get(id).label}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </aside>
    </div>
  );
}
