// Where I have worked and studied.

import TiltCard from "@/components/TiltCard";
import { Ext, Head } from "./parts";
import {
  CGPA,
  EDUCATION,
  EXPERIENCE,
  LINKS,
  RECOGNITION,
} from "@/content/site";

export default function Experience() {
  return (
    <>
      {/* ---------- 03 Experience ---------- */}
      <section id="experience" className="sec" aria-labelledby="exp-title">
        <Head id="exp-title" title="Experience" />
        <div className="exp">
          {EXPERIENCE.map((c) => (
            <article key={c.company} className="exp-co">
              <header className="exp-co-head">
                <h3>{c.company}</h3>
                {c.place && <span className="label">{c.place}</span>}
              </header>
              <ol className="exp-roles">
                {c.roles.map((r) => (
                  <li
                    key={r.title}
                    className={`exp-role ${r.current ? "is-current" : ""}`}
                  >
                    <div className="exp-role-head">
                      <h4>{r.title}</h4>
                      <span className="label">
                        {r.type ? `${r.type} · ` : ""}
                        {r.when}
                      </span>
                    </div>
                    <ul>
                      {r.points.map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            </article>
          ))}
        </div>

        <div className="edu-row">
          <div className="edu">
            <p className="label label--dot">Education</p>
            <ul>
              {EDUCATION.map((e) => (
                <li key={e.school}>
                  <span>{e.school}</span>
                  <span className="label">{e.when}</span>
                </li>
              ))}
            </ul>
            <p className="edu-cgpa">{CGPA}</p>
            <p className="label label--dot edu-sub">Recognition</p>
            <ul>
              {RECOGNITION.map((r) => (
                <li key={r.what}>
                  <span>{r.what}</span>
                  <span className="label">{r.where}</span>
                </li>
              ))}
            </ul>
          </div>
          <TiltCard
            className="mentor print"
            max={6}
            style={{ "--c1": "#ffd36b", "--c2": "#f6a63b", "--c3": "#e0702a" }}
          >
            <p className="label">Work with me</p>
            <p className="mentor-title">1:1 sessions on Topmate</p>
            <p>
              Agentic AI, retrieval systems and shipping LLM products to
              production.
            </p>
            <Ext className="btn btn--ink" href={LINKS.topmate}>
              Book a session<span aria-hidden="true"> ↗</span>
            </Ext>
          </TiltCard>
        </div>
      </section>
    </>
  );
}
