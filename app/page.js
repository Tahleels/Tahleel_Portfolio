import Sidebar from "@/components/Sidebar";
import Hero from "@/components/sections/Hero";
import Work from "@/components/sections/Work";
import Experience from "@/components/sections/Experience";
import SkillsAndGitHub from "@/components/sections/SkillsAndGitHub";
import Contact from "@/components/sections/Contact";
import { LINKS } from "@/content/site";

// The homepage is a list of sections; each one lives in components/sections/.
export default function Home() {
  return (
    <div className="shell">
      <Sidebar links={LINKS} />
      <main id="main" className="main">
        <Hero />
        <Work />
        <Experience />
        <SkillsAndGitHub />
        <Contact />

        <footer className="foot">
          <span>© 2026 Tahleel Shaikh</span>
          <span className="label">Pune, India</span>
        </footer>
      </main>
    </div>
  );
}
