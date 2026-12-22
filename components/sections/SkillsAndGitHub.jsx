// The skills map and my GitHub activity.

import KnowledgeGraph from "@/components/KnowledgeGraph";
import { layout as graphLayout } from "@/lib/graphLayout";
import GitHubStats from "@/components/GitHubStats";
import { Head } from "./parts";
import { GITHUB_USER } from "@/content/site";

export default function SkillsAndGitHub() {
  return (
    <>
      {/* ---------- 04 Skills map ---------- */}
      <section id="skills" className="sec" aria-labelledby="skills-title">
        <Head
          id="skills-title"
          title="Skills map"
          sub="Everything I've built, linked to what I built it with. Hover or tap any node to see its connections."
        />
        <KnowledgeGraph graph={graphLayout()} />
      </section>

      {/* ---------- 05 Open source ---------- */}
      <section id="open-source" className="sec" aria-labelledby="os-title">
        <Head
          id="os-title"
          title="Open source"
          sub="My pull request activity and contribution streak, live from GitHub."
        />
        <GitHubStats user={GITHUB_USER} />
      </section>
    </>
  );
}
