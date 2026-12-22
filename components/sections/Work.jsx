// Featured builds on the sky band, then the other projects.

import TiltCard from "@/components/TiltCard";
import DemoLoop from "@/components/DemoLoop";
import { Ext, Head } from "./parts";
import { FEATURED, PROJECTS } from "@/content/site";

export default function Work() {
  return (
    <>
      {/* ---------- 02 Work: sky band ---------- */}
      <section
        id="work"
        className="band band--sky work"
        aria-labelledby="work-title"
      >
        <Head
          id="work-title"
          title="Work"
          sub="Three recent builds, each with a demo you can watch and an app you can open."
        />
        <div className="featured">
          {FEATURED.map((p, i) => (
            <TiltCard
              key={p.id}
              className={`feat ${i === 0 ? "feat--wide" : ""}`}
              max={i === 0 ? 4 : 7}
            >
              <div className="feat-media">
                <DemoLoop
                  src={p.video}
                  poster={p.poster}
                  label={`${p.name} demo, muted loop`}
                />
              </div>
              <div className="feat-body">
                <p className="label">{p.kicker}</p>
                <h3 className="feat-title">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    className="feat-icon"
                    src={p.icon}
                    alt=""
                    width="40"
                    height="40"
                  />
                  {p.name}
                </h3>
                <p className="feat-line">{p.line}</p>
                <p className="feat-desc">{p.desc}</p>
                <ul className="tags" aria-label="Built with">
                  {p.tags.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <div className="feat-links">
                  {p.links.map((l, j) => (
                    <Ext
                      key={l.href}
                      href={l.href}
                      className={j === 0 ? "btn btn--ink btn--sm" : "link"}
                    >
                      {l.label}
                      <span aria-hidden="true"> ↗</span>
                    </Ext>
                  ))}
                </div>
              </div>
            </TiltCard>
          ))}
        </div>
      </section>

      <section className="sec more" aria-labelledby="more-title">
        <h3 id="more-title" className="sub-title">
          More projects
        </h3>
        <div className="grid-projects">
          {PROJECTS.map((p, i) => (
            <TiltCard key={p.name} className="proj" max={7}>
              <div className="proj-head">
                <span className="label">{String(i + 4).padStart(2, "0")}</span>
                <h4>{p.name}</h4>
              </div>
              <p>{p.desc}</p>
              <ul className="tags" aria-label="Built with">
                {p.tags.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <div className="proj-links">
                {p.links.map((l) => (
                  <Ext key={l.href} href={l.href} className="link">
                    {l.label}
                    <span aria-hidden="true"> ↗</span>
                  </Ext>
                ))}
              </div>
            </TiltCard>
          ))}
        </div>
      </section>
    </>
  );
}
