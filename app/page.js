import Sidebar from "@/components/Sidebar";
import Split from "@/components/Split";
import AppIcon from "@/components/AppIcon";
import TiltCard from "@/components/TiltCard";
import DemoLoop from "@/components/DemoLoop";
import KnowledgeGraph from "@/components/KnowledgeGraph";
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

function Head({ id, title, sub }) {
  return (
    <header className="sec-head">
      <Split as="h2" id={id} text={title} />
      {sub && <p className="sec-sub">{sub}</p>}
    </header>
  );
}

export default function Home() {
  return (
    <div className="shell">
      <Sidebar links={LINKS} />

      <main id="main" className="main">
        {/* ---------- 01 Home: a magenta print band with me in 3D ---------- */}
        <section id="home" className="band band--magenta hero" aria-label="Introduction">
          <div className="hero-copy">
            <p className="label label--band">AI Engineer · Maxnet Technologies · Pune</p>
            <Split as="h1" text="Tahleel" />
            <p className="hero-line">I build AI that holds up outside the demo.</p>
            <p className="hero-lede">
              Multi-agent systems, retrieval and evals, shipped and put online. Lately: a game that teaches system
              design, a council of agents that argues before it answers, and a graph that tells you what your diff breaks.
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
                <img src="/me/me.webp" alt="Tahleel Shaikh" width="1080" height="1068" fetchPriority="high" />
              </div>
            </TiltCard>
          </div>
        </section>

        {/* At a glance, for whoever is hiring. */}
        <section className="glance" aria-label="At a glance">
          <div className="glance-item">
            <p className="label label--dot">Now</p>
            <p className="glance-big">AI Engineer, Maxnet</p>
            <p className="glance-small">Full-time since Oct 2026 · leading AI for sales and marketing</p>
          </div>
          <div className="glance-item">
            <p className="label label--dot">Recognition</p>
            <p className="glance-big">AIR 263 · McKinsey.org Forward</p>
            <p className="glance-small">Naukri Campus Young Turks · Core Team, GDG Pune</p>
          </div>
          <div className="glance-item">
            <p className="label label--dot">Education</p>
            <p className="glance-big">B.E. Computer Engineering</p>
            <p className="glance-small">Savitribai Phule Pune University · {CGPA.replace(" in B.E. Computer Engineering", "")}</p>
          </div>
        </section>

        {/* ---------- 02 Work: sky band ---------- */}
        <section id="work" className="band band--sky work" aria-labelledby="work-title">
          <Head id="work-title" title="Work" sub="Three recent builds, each with a demo you can watch and an app you can open." />
          <div className="featured">
            {FEATURED.map((p, i) => (
              <TiltCard key={p.id} className={`feat ${i === 0 ? "feat--wide" : ""}`} max={i === 0 ? 4 : 7}>
                <div className="feat-media">
                  <DemoLoop src={p.video} poster={p.poster} label={`${p.name} demo, muted loop`} />
                </div>
                <div className="feat-body">
                  <p className="label">{p.kicker}</p>
                  <h3 className="feat-title">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img className="feat-icon" src={p.icon} alt="" width="40" height="40" />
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
                      <Ext key={l.href} href={l.href} className={j === 0 ? "btn btn--ink btn--sm" : "link"}>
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
            <TiltCard className="mentor print" max={6} style={{ "--c1": "#ffd36b", "--c2": "#f6a63b", "--c3": "#e0702a" }}>
              <p className="label">Work with me</p>
              <p className="mentor-title">1:1 sessions on Topmate</p>
              <p>Agentic AI, retrieval systems and shipping LLM products to production.</p>
              <Ext className="btn btn--ink" href={LINKS.topmate}>
                Book a session<span aria-hidden="true"> ↗</span>
              </Ext>
            </TiltCard>
          </div>
        </section>

        {/* ---------- 04 Skills map ---------- */}
        <section id="skills" className="sec" aria-labelledby="skills-title">
          <Head
            id="skills-title"
            title="Skills map"
            sub="Everything I've built, linked to what I built it with. Hover or tap any node to see its connections."
          />
          <KnowledgeGraph />
        </section>

        {/* ---------- 05 Open source ---------- */}
        <section id="open-source" className="sec" aria-labelledby="os-title">
          <Head id="os-title" title="Open source" sub="My pull request activity and contribution streak, live from GitHub." />
          <GitHubStats user={GITHUB_USER} />
        </section>

        {/* ---------- 06 Contact: gold band ---------- */}
        <section id="contact" className="band band--gold contact" aria-labelledby="contact-title">
          <Head id="contact-title" title="Say hi" />
          <div className="contact-grid">
            <div className="contact-main">
              <p className="contact-line">Let&apos;s build something that actually makes an impact.</p>
              <p className="contact-mail">
                <a href={`mailto:${LINKS.email}`}>{LINKS.email}</a>
                <CopyEmail email={LINKS.email} />
              </p>
              <ContactForm resume={LINKS.resume} />
            </div>
            <ul className="contact-cards">
              {[
                ["GitHub", "@Tahleels", LINKS.github, "github"],
                ["LinkedIn", "/in/tahleel-shaikh", LINKS.linkedin, "linkedin"],
                ["Topmate", "@tahleel", LINKS.topmate, "topmate"],
                ["Email", "tahleelshaikh404", `mailto:${LINKS.email}`, "gmail"],
              ].map(([name, handle, href, icon]) => (
                <li key={name}>
                  <Ext href={href} className="contact-card">
                    <AppIcon name={icon} />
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

        <footer className="foot">
          <span>© 2026 Tahleel Shaikh</span>
          <span className="label">Pune, India</span>
        </footer>
      </main>
    </div>
  );
}
