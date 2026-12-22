"use client";

// An interactive map of projects, work and skills. Hover or tap a node to light up what it
// connects to; the panel lists those links as buttons, so it works by keyboard too.
// The layout arrives ready-made from the server (lib/graphLayout.js) and is drawn as plain SVG.

import { useMemo, useState } from "react";
import { GRAPH_LINKS, GRAPH_NODES } from "@/content/graph";

const W = 1000;
const H = 640;
const R = { project: 13, work: 17, skill: 8 };

export default function KnowledgeGraph({ graph }) {
  const [hover, setHover] = useState(null);
  const [picked, setPicked] = useState(null);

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
