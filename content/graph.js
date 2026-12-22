// The skills map: what I built, where, and with what. Every link here is a real use,
// taken from the project pages, the repos and my résumé.

const P = "project";
const S = "skill";
const W = "work";

export const GRAPH_NODES = [
  // Work at Maxnet
  { id: "maxnet", label: "Maxnet Technologies", type: W, blurb: "Founding AI Engineer, full-time since October 2026. Consultant in AI engineering before that, from March to September 2025." },
  { id: "aihub", label: "AI Hub", type: P, blurb: "Ask company data a question in plain English; BI agents answer with dashboards, reports and slide decks, and a feedback loop improves the answers." },
  { id: "mktg", label: "Marketing automation", type: P, blurb: "End-to-end sales and marketing pipeline, from lead generation to automated quote and outreach emails." },
  { id: "orch", label: "Workflow orchestrator", type: P, blurb: "Queue-based orchestrator running 20+ scheduled automations without conflicts, with a natural-language control layer." },

  // Featured builds
  { id: "scalify", label: "Scalify", type: P, href: "#work", blurb: "Learn engineering by playing it. Built solo in 48 hours at Google DeepMind's Gemini 4 Sprints." },
  { id: "panchayat", label: "Panchayat AI", type: P, href: "#work", blurb: "A live council of AI agents that researches a question, argues it out, fact-checks itself and hands you the trade-offs." },
  { id: "repoflare", label: "RepoFlare", type: P, href: "#work", blurb: "A code knowledge graph that tells you what your git diff breaks, built for the IBM Bob 2.0 Hackathon." },

  // More projects
  { id: "nexus", label: "Nexus", type: P, blurb: "Plain-English questions to validated T-SQL through a 17-node workflow, then live dashboards." },
  { id: "omnimind", label: "OmniMind", type: P, blurb: "Hybrid retrieval with reranking, gated in CI by 60+ automated evals." },
  { id: "spiwave", label: "SpiWave", type: P, blurb: "Real-time voice AI that routes every turn through RAG, a tool or a direct answer at sub-second latency." },
  { id: "jsonx", label: "JSON Extract", type: P, blurb: "A small model fine-tuned with QLoRA and DPO to emit schema-valid JSON." },
  { id: "aws", label: "AWS Capstone", type: P, blurb: "Fifteen cloud builds end to end, all provisioned as infrastructure-as-code." },
  { id: "leadgen", label: "LeadGen Agent", type: P, blurb: "An 8-node LangGraph that researches companies and pauses for human approval." },

  // Skills
  { id: "python", label: "Python", type: S },
  { id: "agents", label: "Multi-agent systems", type: S },
  { id: "rag", label: "RAG", type: S },
  { id: "nlq", label: "NLQ-to-SQL", type: S },
  { id: "langgraph", label: "LangGraph", type: S },
  { id: "langchain", label: "LangChain", type: S },
  { id: "gemini", label: "Gemini", type: S },
  { id: "adk", label: "Google ADK", type: S },
  { id: "fastapi", label: "FastAPI", type: S },
  { id: "voice", label: "Voice AI", type: S },
  { id: "kg", label: "Knowledge graphs", type: S },
  { id: "evals", label: "Evals", type: S },
  { id: "finetune", label: "Fine-tuning", type: S },
  { id: "nextjs", label: "Next.js", type: S },
  { id: "threejs", label: "Three.js", type: S },
  { id: "awsk", label: "AWS", type: S },
  { id: "llmapi", label: "LLM APIs", type: S },
  { id: "automation", label: "Automation", type: S },
];

export const GRAPH_LINKS = [
  ["maxnet", "aihub"], ["maxnet", "mktg"], ["maxnet", "orch"],
  ["aihub", "nlq"], ["aihub", "agents"], ["aihub", "python"], ["aihub", "llmapi"],
  ["mktg", "automation"], ["mktg", "llmapi"], ["mktg", "python"],
  ["orch", "automation"], ["orch", "python"], ["orch", "langchain"],
  ["scalify", "gemini"], ["scalify", "fastapi"], ["scalify", "voice"], ["scalify", "threejs"], ["scalify", "python"], ["scalify", "agents"],
  ["panchayat", "adk"], ["panchayat", "gemini"], ["panchayat", "agents"], ["panchayat", "nextjs"], ["panchayat", "threejs"], ["panchayat", "python"],
  ["repoflare", "kg"], ["repoflare", "python"], ["repoflare", "gemini"],
  ["nexus", "nlq"], ["nexus", "langgraph"], ["nexus", "fastapi"], ["nexus", "python"],
  ["omnimind", "rag"], ["omnimind", "evals"], ["omnimind", "python"],
  ["spiwave", "voice"], ["spiwave", "rag"], ["spiwave", "fastapi"], ["spiwave", "python"],
  ["jsonx", "finetune"], ["jsonx", "python"],
  ["aws", "awsk"],
  ["leadgen", "langgraph"], ["leadgen", "agents"], ["leadgen", "python"],
];
