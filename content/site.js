// Everything the page says lives here, so a copy change never touches layout code.

export const LINKS = {
  email: "tahleelshaikh404@gmail.com",
  github: "https://github.com/Tahleels",
  linkedin: "https://www.linkedin.com/in/tahleel-shaikh",
  topmate: "https://topmate.io/tahleel/",
  resume: "/TahleelShaikhResume.pdf",
};

export const GITHUB_USER = "Tahleels";

// The three featured builds. Each card plays a short muted loop cut from the real demo
// film and links out to the full video, the live app and the code.
export const FEATURED = [
  {
    id: "scalify",
    icon: "/icons/scalify.svg",
    name: "Scalify",
    kicker: "Built solo · Google DeepMind Gemini 4 Sprints, Pune",
    line: "Learn engineering by playing it.",
    desc: "Notes turn into playable system-design labs you can push to 250,000 requests a second and watch break. AI mentors, live-checked coding practice, failure drills and a voice interview with Siwi, its AI interviewer.",
    tags: ["Gemini 4", "FastAPI", "Three.js", "Voice"],
    video: "/videos/scalify.mp4",
    poster: "/videos/scalify.jpg",
    links: [
      { label: "Watch the demo", href: "https://youtu.be/7Oe8yEFXyeU" },
      { label: "Live app", href: "https://scalify-h1wo.onrender.com" },
      { label: "Repo", href: "https://github.com/Tahleels/scalify" },
    ],
    colours: ["#f2c14e", "#d6a13a", "#140e06"],
  },
  {
    id: "panchayat",
    icon: "/icons/panchayat.webp",
    name: "Panchayat AI",
    kicker: "Build with Gemini: Pune Metro Edition · GDG Pune",
    line: "Ask a what-if. A council of agents argues it out.",
    desc: "A live council of AI agents researches the question, debates it in the open, fact-checks itself against the web and hands you the trade-offs instead of one confident answer.",
    tags: ["Google ADK", "Gemini", "Next.js", "Python"],
    video: "/videos/panchayat.mp4",
    poster: "/videos/panchayat.jpg",
    links: [
      { label: "Watch the demo", href: "https://youtu.be/ek39eDWSCRw" },
      { label: "Live app", href: "https://panchayat-ai-nine.vercel.app" },
      { label: "Code", href: "https://github.com/Tahleels/Panchayat-AI" },
    ],
    colours: ["#e08a1e", "#b5562d", "#140e06"],
  },
  {
    id: "repoflare",
    icon: "/icons/repoflare.svg",
    name: "RepoFlare",
    kicker: "IBM Bob 2.0 Hackathon",
    line: "Know exactly what breaks before you ship.",
    desc: "Builds a knowledge graph of a codebase and walks it from your git diff to every affected symbol, with zero AI calls. Ask for the why and Gemini explains it from the graph. A CLI and a VS Code extension.",
    tags: ["Python", "DuckDB", "TypeScript", "VS Code"],
    video: "/videos/repoflare.mp4",
    poster: "/videos/repoflare.jpg",
    links: [
      { label: "Code", href: "https://github.com/Tahleels/repoflare" },
    ],
    colours: ["#ead7b0", "#9c6b2f", "#140e06"],
  },
];

export const PROJECTS = [
  {
    name: "Nexus",
    desc: "Turns plain-English business questions into validated T-SQL through a 17-node DAG workflow, then renders the answers as live dashboards and scheduled reports.",
    tags: ["Python", "LangGraph", "FastAPI", "T-SQL"],
    links: [{ label: "Code", href: "https://github.com/Tahleels/nexus" }],
  },
  {
    name: "OmniMind",
    desc: "Dense vector search and BM25 fused by Reciprocal Rank Fusion, cross-encoder reranked, and gated in CI by 60+ automated evals so a regression never ships.",
    tags: ["Python", "Qdrant", "BM25", "Langfuse"],
    links: [{ label: "Code", href: "https://github.com/Tahleels/omnimind" }],
  },
  {
    name: "SpiWave",
    desc: "Every voice turn is intent-classified and routed to RAG, a tool call or a direct answer, holding sub-second audio latency while tracking p50/p95/p99 and cost per stage.",
    tags: ["Python", "FastAPI", "RAG", "WebSockets"],
    links: [
      { label: "Live", href: "https://spi-wave-ai.vercel.app" },
      { label: "Code", href: "https://github.com/Tahleels/SpiWave.ai" },
    ],
  },
  {
    name: "JSON Extract",
    desc: "A small model taught to emit schema-valid JSON through QLoRA adapters and DPO preference alignment, at a fraction of full fine-tuning cost.",
    tags: ["PyTorch", "PEFT", "TRL", "QLoRA"],
    links: [{ label: "Code", href: "https://github.com/Tahleels/json-extract-qlora-dpo" }],
  },
  {
    name: "AWS Capstone",
    desc: "Fifteen cloud builds end to end: ALB/NLB autoscaling, multi-tier VPC deployments, serverless pipelines and automated cost optimisation, all provisioned as infrastructure-as-code.",
    tags: ["AWS", "boto3", "Lambda", "Docker"],
    links: [{ label: "Code", href: "https://github.com/Tahleels/aws-capstone-projects" }],
  },
  {
    name: "LeadGen Agent",
    desc: "An 8-node LangGraph that prospects a niche, crawls and researches each company, extracts C-suite contacts, then halts for human approval. Checkpointed, so a run survives a restart.",
    tags: ["LangGraph", "Crawl4AI", "Supabase", "Streamlit"],
    links: [{ label: "Code", href: "https://github.com/Tahleels/leadgenagent" }],
  },
];

// Roles, newest first. A company with several roles shows them as one progression.
export const EXPERIENCE = [
  {
    company: "Maxnet Technologies",
    place: "Pune",
    roles: [
      {
        title: "Founding AI Engineer",
        type: "Full-time",
        when: "Oct 2026 to present",
        current: true,
        points: [
          "Lead AI for sales and marketing: an end-to-end marketing automation pipeline that runs from lead generation through to automated quote and outreach emails.",
          "Architected AI Hub, a natural-language-to-SQL platform: ask your company's data a question in plain English, and BI agents return dashboards, infographic reports, slide decks and written reports.",
          "Designed a feedback loop for the AI Hub assistant: positive and negative ratings act as rewards and penalties, so its answers improve from user corrections over time.",
        ],
      },
      {
        title: "Junior AI Engineer (Consultant)",
        when: "Mar 2025 to Sep 2025",
        points: [
          "Designed and shipped a queue-based AI workflow orchestrator (Python + UiPath CLI) with safe single-runner execution, running 20+ scheduled automations without conflicts and cutting manual scheduling effort by roughly 90%.",
          "Built a LangChain-powered conversational control layer behind a Flask REST API, letting operators reschedule and query automations in natural language.",
          "Contributed agent and retrieval features to Maxnet's internal AI business insights platform, and supported production LLM integration through prompt tuning, testing and debugging.",
        ],
      },
    ],
  },
  {
    company: "MyEquation",
    roles: [
      {
        title: "Technical Content Curator",
        when: "Mar 2025 to Jun 2025",
        points: [
          "Researched applications of AI and machine learning in robotics, documenting practical use cases as clear technical content.",
          "Recognised by the company's COO for research quality and for identifying novel applications of AI in the industry.",
        ],
      },
    ],
  },
];

export const EDUCATION = [
  { school: "Savitribai Phule Pune University", when: "2023 to 2026" },
  { school: "Ajeenkya DY Patil School of Engineering", when: "2020 to 2023" },
];
export const CGPA = "CGPA 8.21 in B.E. Computer Engineering";

// Recognition and community, shown beside education.
export const RECOGNITION = [
  { what: "1st Place, Avengers: Age of Innovation", where: "MMIT Pune, 2026" },
  { what: "Smart India Hackathon 2025", where: "Cleared the college round" },
  { what: "All India Rank 263", where: "Naukri Campus Young Turks" },
  { what: "McKinsey.org Forward Program", where: "2026" },
  { what: "Core Team Member", where: "GDG Pune, 2026" },
  { what: "Machine Learning Specialization", where: "DeepLearning.AI and Stanford" },
];
