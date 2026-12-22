import HeroCanvas from "@/components/HeroCanvas";
import ThemeToggle from "@/components/ThemeToggle";
import TiltCard from "@/components/TiltCard";
import DemoLoop from "@/components/DemoLoop";
import GitHubStats from "@/components/GitHubStats";
import ContactForm from "@/components/ContactForm";
import CopyEmail from "@/components/CopyEmail";
import { CGPA, EDUCATION, EXPERIENCE, FEATURED, GITHUB_USER, LINKS, PROJECTS, RECOGNITION } from "@/content/site";

function Ext({ href, children, className = "" }) {
  const external = href.startsWith("http");
  return (
    <a href={href} className={className} {...(external ? { target: "_blank", rel: "noopener" } : {})}>
      {children}
    </a>
  );
}

function SectionHead({ index, title, sub }) {
  return (
    <header className="sec-head">
      <span className="label">{index}</span>
      <h2>{title}</h2>
      {sub && <p className="sec-sub">{sub}</p>}
    </header>
  );
}

export default function Home() {
  return (
    <>
      <header className="top">
        <a href="#home" className="brand">
          Tahleel<span>.</span>
        </a>
        <nav aria-label="Sections" className="top-nav">
          <a href="#work">Work</a>
          <a href="#experience">Experience</a>
          <a href="#open-source">Open source</a>
          <a href="#contact">Contact</a>
        </nav>
        <div className="top-actions">
          <ThemeToggle />
          <a className="btn btn--ink btn--sm" href={LINKS.resume} download>
            Résumé
          </a>
        </div>
      </header>

      <main id="main">
        {/* ---------- Hero ---------- */}
        <section id="home" className="hero" aria-label="Introduction">
          <div className="hero-copy">
            <p className="label label--dot">AI Engineer · Maxnet Technologies · Pune</p>
            <h1>
              I build AI that <em>holds up</em> outside the demo.
            </h1>
            <p className="hero-lede">
              Retrieval, multi-agent systems and evals, shipped and put online. Lately: a game that teaches system
              design, a council of agents that argues before it answers, and a graph that tells you what your diff breaks.
            </p>
            <div className="hero-cta">
              <a className="btn btn--ink" href="#work">
                See the work
              </a>
              <Ext className="btn btn--line" href={LINKS.topmate}>
                Book a 1:1 on Topmate
              </Ext>
            </div>
            <ul className="hero-facts" aria-label="At a glance">
              <li>
                <span className="label">Now</span>AI Engineer, full-time since Oct 2026
              </li>
              <li>
                <span className="label">Stack</span>Python, LangGraph, Gemini, FastAPI, Next.js
              </li>
            </ul>
          </div>
          <HeroCanvas />
        </section>

        {/* ---------- Featured work ---------- */}
        <section id="work" className="sec" aria-labelledby="work-title">
          <SectionHead index="01" title={<span id="work-title">Selected work</span>} sub="Three recent builds, each with a demo you can watch and an app you can open." />
          <div className="featured">
            {FEATURED.map((p, i) => (
              <TiltCard
                key={p.id}
                className={`feat print ${i === 0 ? "feat--wide" : ""}`}
                max={i === 0 ? 5 : 8}
                style={{ "--c1": p.colours[0], "--c2": p.colours[1], "--c3": p.colours[2] }}
              >
                <div className="feat-media">
                  <DemoLoop src={p.video} poster={p.poster} label={`${p.name} demo, muted loop`} />
                </div>
                <div className="feat-body">
                  <p className="label label--light">{p.kicker}</p>
                  <h3>{p.name}</h3>
                  <p className="feat-line">{p.line}</p>
                  <p className="feat-desc">{p.desc}</p>
                  <ul className="tags tags--light" aria-label="Built with">
                    {p.tags.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                  <div className="feat-links">
                    {p.links.map((l, j) => (
                      <Ext key={l.href} href={l.href} className={j === 0 ? "btn btn--paper" : "link-light"}>
                        {l.label}
                        <span aria-hidden="true"> ↗</span>
                      </Ext>
                    ))}
                  </div>
                </div>
              </TiltCard>
            ))}
          </div>

          <h3 className="sub-title">More projects</h3>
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

        {/* ---------- Experience ---------- */}
        <section id="experience" className="sec" aria-labelledby="exp-title">
          <SectionHead index="02" title={<span id="exp-title">Experience</span>} />
          <div className="exp">
            {EXPERIENCE.map((c) => (
              <article key={c.company} className="exp-co">
                <header className="exp-co-head">
                  <h3>{c.company}</h3>
                  {c.place && <span className="label">{c.place}</span>}
                </header>
                <ol className="exp-roles">
                  {c.roles.map((r) => (
                    <li key={r.title} className={`exp-role ${r.current ? "is-current" : ""}`}>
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
            <TiltCard className="mentor print" max={6} style={{ "--c1": "#f7dc8a", "--c2": "#f2c14e", "--c3": "#e08a1e" }}>
              <p className="label">Work with me</p>
              <p className="mentor-title">1:1 sessions on Topmate</p>
              <p>Agentic AI, retrieval systems and shipping LLM products to production.</p>
              <Ext className="btn btn--ink" href={LINKS.topmate}>
                Book a session<span aria-hidden="true"> ↗</span>
              </Ext>
            </TiltCard>
          </div>
        </section>

        {/* ---------- Open source ---------- */}
        <section id="open-source" className="sec" aria-labelledby="os-title">
          <SectionHead
            index="03"
            title={<span id="os-title">Open source</span>}
            sub="My pull request activity and contribution streak, live from GitHub."
          />
          <GitHubStats user={GITHUB_USER} />
        </section>

        {/* ---------- Contact ---------- */}
        <section id="contact" className="sec contact" aria-labelledby="contact-title">
          <SectionHead index="04" title={<span id="contact-title">Say hi</span>} />
          <div className="contact-grid">
            <div>
              <p className="contact-line">Let&apos;s build something that actually makes an impact.</p>
              <p className="contact-mail">
                <a href={`mailto:${LINKS.email}`}>{LINKS.email}</a>
                <CopyEmail email={LINKS.email} />
              </p>
              <ContactForm resume={LINKS.resume} />
            </div>
            <ul className="contact-cards">
              {[
                ["GitHub", "@Tahleels", LINKS.github],
                ["LinkedIn", "/in/tahleel-shaikh", LINKS.linkedin],
                ["Topmate", "@tahleel", LINKS.topmate],
                ["Email", "tahleelshaikh404", `mailto:${LINKS.email}`],
              ].map(([name, handle, href]) => (
                <li key={name}>
                  <Ext href={href} className="contact-card">
                    <span className="contact-card-name">{name}</span>
                    <span className="label">{handle}</span>
                    <span className="contact-card-arrow" aria-hidden="true">
                      ↗
                    </span>
                  </Ext>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <footer className="foot">
        <span>© 2026 Tahleel Shaikh</span>
        <span className="label">Next.js · Three.js · golden print style</span>
      </footer>
    </>
  );
}
