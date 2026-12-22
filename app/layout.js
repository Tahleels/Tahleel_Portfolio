import localFont from "next/font/local";
import "./globals.css";

const sans = localFont({
  src: "../public/fonts/instrument-sans-latin-wdth-normal.woff2",
  variable: "--font-sans",
  weight: "400 700",
  display: "swap",
});

const mono = localFont({
  src: "../public/fonts/azeret-mono-latin-wght-normal.woff2",
  variable: "--font-mono",
  weight: "100 900",
  display: "swap",
});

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

export const viewport = { themeColor: "#fcfaf8", width: "device-width", initialScale: 1, viewportFit: "cover" };

const PERSON = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Tahleel Shaikh",
  jobTitle: "AI Engineer",
  worksFor: { "@type": "Organization", name: "Maxnet Technologies" },
  url: SITE,
  sameAs: ["https://github.com/Tahleels", "https://www.linkedin.com/in/tahleel-shaikh", "https://topmate.io/tahleel/"],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON) }} />
      </body>
    </html>
  );
}
