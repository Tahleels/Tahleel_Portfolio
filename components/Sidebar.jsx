"use client";

// The black sidebar from the original site: who I am, my photo, numbered sections that light up as
// you scroll, my links, the resume and the theme switch. On phones it becomes a top bar.

import { useEffect, useState } from "react";
import ThemeToggle from "./ThemeToggle";

const SECTIONS = [
  ["home", "home"],
  ["work", "work"],
  ["experience", "experience"],
  ["skills", "skills map"],
  ["open-source", "open source"],
  ["contact", "contact"],
];

const ICONS = {
  github: "M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.33-1.29-1.69-1.29-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z",
  linkedin: "M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.5h4V21H3V9.5Zm6.5 0h3.8v1.6h.06c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.77 2.65 4.77 6.1V21h-4v-5.1c0-1.22-.02-2.79-1.7-2.79-1.7 0-1.96 1.33-1.96 2.7V21h-4V9.5Z",
  topmate: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 2.2a7.8 7.8 0 1 1 0 15.6 7.8 7.8 0 0 1 0-15.6Zm-1.1 3.3v3.4H7.5v2.2h3.4v3.4h2.2v-3.4h3.4v-2.2h-3.4V7.5h-2.2Z",
  mail: "M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm1.3 2v.3l7.7 5.4 7.7-5.4V7H4.3Zm15.4 2.7-7.7 5.4-7.7-5.4V17h15.4V9.7Z",
};

export default function Sidebar({ links }) {
  const [active, setActive] = useState("home");

  useEffect(() => {
    const els = SECTIONS.map(([id]) => document.getElementById(id)).filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => {
        const seen = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (seen[0]) setActive(seen[0].target.id);
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: [0, 0.25, 0.5, 1] },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const social = [
    ["GitHub", links.github, ICONS.github],
    ["LinkedIn", links.linkedin, ICONS.linkedin],
    ["Topmate", links.topmate, ICONS.topmate],
    ["Email", `mailto:${links.email}`, ICONS.mail],
  ];

  return (
    <aside className="side" aria-label="Site">
      <a href="#home" className="side-brand">
        tahleel
      </a>
      <p className="side-role">AI Engineer</p>
      <p className="side-line">Agents, retrieval and evals that hold up outside the demo.</p>

      <div className="side-photo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/profile.jpeg" alt="Tahleel Shaikh" width="1080" height="1068" decoding="async" />
      </div>

      <nav className="side-nav" aria-label="Sections">
        {SECTIONS.map(([id, label], i) => (
          <a key={id} href={`#${id}`} className={active === id ? "is-active" : ""} aria-current={active === id ? "true" : undefined}>
            <span className="side-num">{String(i + 1).padStart(2, "0")}</span>
            {label}
          </a>
        ))}
      </nav>

      <div className="side-foot">
        <p className="side-connect">let&apos;s connect</p>
        <ul className="side-social">
          {social.map(([name, href, d]) => (
            <li key={name}>
              <a href={href} aria-label={name} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d={d} fill="currentColor" />
                </svg>
              </a>
            </li>
          ))}
        </ul>
        <div className="side-actions">
          <a className="btn btn--gold btn--sm" href={links.resume} download>
            Resume
          </a>
          <ThemeToggle />
        </div>
      </div>
    </aside>
  );
}
