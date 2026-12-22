// Small pieces the homepage sections share.

import Split from "@/components/Split";

// A link that opens outside the site in a new tab; internal links stay put.
export function Ext({ href, children, className = "" }) {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      className={className}
      {...(external ? { target: "_blank", rel: "noopener" } : {})}
    >
      {children}
    </a>
  );
}

// A section's heading, revealed word by word, with an optional line under it.
export function Head({ id, title, sub }) {
  return (
    <header className="sec-head">
      <Split as="h2" id={id} text={title} />
      {sub && <p className="sec-sub">{sub}</p>}
    </header>
  );
}
