// The top of the page: the magenta band with my photo, then the at-a-glance strip.

import Split from "@/components/Split";
import TiltCard from "@/components/TiltCard";
import { Ext } from "./parts";
import { CGPA, LINKS } from "@/content/site";

export default function Hero() {
  return (
    <>
      {/* ---------- 01 Home: a magenta print band with me in 3D ---------- */}
      <section
        id="home"
        className="band band--magenta hero"
        aria-label="Introduction"
      >
        <div className="hero-copy">
          <p className="label label--band">
            Founding AI Engineer · Maxnet Technologies · Pune
          </p>
          <Split as="h1" text="Tahleel" />
          <p className="hero-line">
            I build AI that holds up outside the demo.
          </p>
          <p className="hero-lede">
            Multi-agent systems, retrieval and evals, shipped and put online.
            Lately: a game that teaches system design, a council of agents that
            argues before it answers, and a graph that tells you what your diff
            breaks.
          </p>
          <div className="hero-cta">
            <a className="btn btn--ink" href="#work">
              See the work
            </a>
            <Ext className="btn btn--paper" href={LINKS.topmate}>
              Book a 1:1 on Topmate
            </Ext>
          </div>
        </div>
        <div className="hero-me">
          <TiltCard as="div" className="me-card" max={10}>
            <div className="me-orb">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/me/tahleel-2026-12.webp"
                alt="Tahleel Shaikh"
                width="900"
                height="900"
                fetchPriority="high"
              />
            </div>
          </TiltCard>
        </div>
      </section>

      {/* At a glance, for whoever is hiring. */}
      <section className="glance" aria-label="At a glance">
        <div className="glance-item">
          <p className="label label--dot">Now</p>
          <p className="glance-big">Founding AI Engineer, Maxnet</p>
          <p className="glance-small">
            Full-time since Oct 2026 · leading AI for sales and marketing
          </p>
        </div>
        <div className="glance-item">
          <p className="label label--dot">Recognition</p>
          <p className="glance-big">AIR 263 · McKinsey.org Forward</p>
          <p className="glance-small">
            Naukri Campus Young Turks · Core Team, GDG Pune
          </p>
        </div>
        <div className="glance-item">
          <p className="label label--dot">Education</p>
          <p className="glance-big">B.E. Computer Engineering</p>
          <p className="glance-small">
            Savitribai Phule Pune University ·{" "}
            {CGPA.replace(" in B.E. Computer Engineering", "")}
          </p>
        </div>
      </section>
    </>
  );
}
