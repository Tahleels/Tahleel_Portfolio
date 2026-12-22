import { IBM_Plex_Mono, Inter, Oswald } from "next/font/google";
// Order matters: later files override earlier ones.
import "./styles/base.css";
import "./styles/shell.css";
import "./styles/sections.css";
import "./styles/responsive.css";
import "./styles/details.css";
import SmoothScroll from "@/components/SmoothScroll";

// Self-hosted at build time by next/font, so no request goes to Google from the page.
const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const display = Oswald({ subsets: ["latin"], weight: ["700"], variable: "--font-display", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-mono", display: "swap" });

// Runs before first paint so the saved (or system) theme shows with no flash.
const THEME_SCRIPT = `document.documentElement.classList.add("js");try{var t=localStorage.getItem("portfolio-theme");if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.setAttribute("data-theme",t);}catch(e){}`;

const SITE = "https://tahleel-portfolio.vercel.app";
const DESC =
  "Tahleel Shaikh is an AI engineer at Maxnet Technologies, Pune, building retrieval systems, multi-agent apps and evals that hold up outside the demo.";

export const metadata = {
  metadataBase: new URL(SITE),
  title: "Tahleel Shaikh, AI Engineer",
  description: DESC,
  keywords: ["Tahleel Shaikh", "AI Engineer", "RAG", "LangGraph", "Multi-agent systems", "Gemini", "LLM", "Python", "FastAPI"],
  authors: [{ name: "Tahleel Shaikh" }],
  alternates: { canonical: "/" },
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/favicon-180.png",
  },
  openGraph: {
    type: "website",
    url: SITE,
    siteName: "Tahleel Shaikh",
    title: "Tahleel Shaikh, AI Engineer",
    description: "AI that holds up outside the demo: retrieval, agents and evals, shipped and put online.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Tahleel Shaikh, AI Engineer" }],
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", site: "@xtahleelx", images: ["/og-image.png"] },
  robots: { index: true, follow: true },
};

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#efede8" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ], width: "device-width", initialScale: 1, viewportFit: "cover" };

const PERSON = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Tahleel Shaikh",
  jobTitle: "Founding AI Engineer",
  worksFor: { "@type": "Organization", name: "Maxnet Technologies" },
  url: SITE,
  sameAs: ["https://github.com/Tahleels", "https://www.linkedin.com/in/tahleel-shaikh", "https://topmate.io/tahleel/"],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="light" className={`${sans.variable} ${display.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        {children}
        <SmoothScroll />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON) }} />
      </body>
    </html>
  );
}
