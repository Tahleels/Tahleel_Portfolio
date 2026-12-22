"use client";

// Live pull-request counts and the contribution calendar, from /api/github-stats.
// If the server has no token, it falls back to GitHub's public search API for the counts.

import { useEffect, useRef, useState } from "react";

const LEVELS = ["var(--cell-0)", "#f1dfb0", "#e8c46f", "#d6a13a", "#9c6b2f"];

async function getJSON(url, ms = 8000) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(url, { signal: ctl.signal });
    if (!r.ok) throw new Error(String(r.status));
    return await r.json();
  } finally {
    clearTimeout(t);
  }
}

export default function GitHubStats({ user }) {
  const [counts, setCounts] = useState(null);
  const [cal, setCal] = useState(null);
  const [note, setNote] = useState("Loading live GitHub data…");

  // On a narrow screen the calendar scrolls sideways: open it on the latest weeks.
  const scroller = useRef(null);
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, [cal]);

  useEffect(() => {
    let live = true;
    getJSON(`/api/github-stats?user=${user}`)
      .then((d) => {
        if (!live) return;
        setCounts({ merged: d.merged, open: d.open, closed: d.closed });
        if (d.weeks && d.weeks.length) {
          setCal({ weeks: d.weeks, months: d.months, total: d.totalContributions });
          setNote(d.stale ? "Showing the last good snapshot. GitHub is slow right now." : "Live from the GitHub API.");
        } else {
          setNote("The contribution calendar needs a GitHub token on the server.");
        }
      })
      .catch(() => {
        const base = "https://api.github.com/search/issues?per_page=1&q=";
        const qs = [
          `author:${user}+type:pr+is:merged`,
          `author:${user}+type:pr+is:open`,
          `author:${user}+type:pr+is:closed+is:unmerged`,
        ];
        Promise.all(qs.map((q) => getJSON(base + q, 6000)))
          .then((res) => {
            if (!live) return;
            setCounts({ merged: res[0].total_count, open: res[1].total_count, closed: res[2].total_count });
            setNote("Live from GitHub's public API. The contribution calendar needs the server token.");
          })
          .catch(() => live && setNote("GitHub data is unavailable right now."));
      });
    return () => {
      live = false;
    };
  }, [user]);

  const fmt = (n) => (counts && typeof n === "number" ? n.toLocaleString("en-IN") : "···");

  return (
    <div className="gh">
      <div className="gh-counts">
        <div className="gh-count">
          <span className="gh-num gh-num--accent">{fmt(counts?.merged)}</span>
          <span className="label">merged PRs</span>
        </div>
        <div className="gh-count">
          <span className="gh-num">{fmt(counts?.open)}</span>
          <span className="label">open PRs</span>
        </div>
        <div className="gh-count">
          <span className="gh-num">{fmt(counts?.closed)}</span>
          <span className="label">closed PRs</span>
        </div>
      </div>

      {cal && (
        <div className="gh-cal">
          <div className="gh-cal-head">
            <span className="label">Contribution graph</span>
            {typeof cal.total === "number" && (
              <span className="label">{cal.total.toLocaleString("en-IN")} contributions in the last year</span>
            )}
          </div>
          <div className="gh-scroll" ref={scroller}>
            <div className="gh-months" aria-hidden="true">
              {cal.months.map((m, i) => (
                <span key={i}>{m}</span>
              ))}
            </div>
            <div className="gh-grid" role="img" aria-label="GitHub contribution graph for the last year">
              {cal.weeks.map((w, i) =>
                w.map((lvl, d) => <span key={`${i}-${d}`} className="gh-cell" style={{ background: LEVELS[lvl || 0] }} />)
              )}
            </div>
          </div>
        </div>
      )}
      <p className="gh-note">{note}</p>
    </div>
  );
}
