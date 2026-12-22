// The gold band at the end: contact cards and the form.

import AppIcon from "@/components/AppIcon";
import ContactForm from "@/components/ContactForm";
import CopyEmail from "@/components/CopyEmail";
import { Ext, Head } from "./parts";
import { LINKS } from "@/content/site";

export default function Contact() {
  return (
    <>
      {/* ---------- 06 Contact: gold band ---------- */}
      <section
        id="contact"
        className="band band--gold contact"
        aria-labelledby="contact-title"
      >
        <Head id="contact-title" title="Say hi" />
        <div className="contact-grid">
          <div className="contact-main">
            <p className="contact-line">
              Let&apos;s build something that actually makes an impact.
            </p>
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
    </>
  );
}
