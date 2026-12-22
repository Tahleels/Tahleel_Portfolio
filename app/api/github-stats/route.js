/* ============================================================
   GET /api/github-stats?user=<login>  (Next.js route handler)

   Read-only, identical for every visitor — so almost none of this
   traffic should ever reach the function at all.

   Four layers, cheapest first:
     1. CDN            s-maxage=600 + stale-while-revalidate=86400
                       -> ~1 origin hit per 10 min per region,
                          independent of visitor count
     2. TTLCache       warm-instance memo, skips the upstream call
     3. singleFlight   concurrent misses collapse into one call
     4. lastGood       upstream failure serves the last snapshot

   Worst case at a million page views: GitHub sees a few hundred
   requests a day, because layer 1 already answered the rest.
============================================================ */

import { TTLCache, singleFlight, lastGood } from "@/lib/cache.js";

const TTL_MS = 10 * 60 * 1000;
const memo = new TTLCache(32, TTL_MS);

const GQL = `
query ($login: String!) {
  user(login: $login) {
    repositories(ownerAffiliations: OWNER, privacy: PUBLIC) { totalCount }
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks {
          firstDay
          contributionDays { contributionCount weekday }
        }
      }
    }
  }
}`;

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function level(count) {
  if (count === 0) return 0;
  if (count <= 2) return 1;
  if (count <= 4) return 2;
  if (count <= 7) return 3;
  return 4;
}

async function ghSearch(query, token) {
  const url =
    "https://api.github.com/search/issues?per_page=1&q=" + encodeURIComponent(query);
  const r = await fetch(url, {
    headers: {
      Authorization: "bearer " + token,
      Accept: "application/vnd.github+json",
      "User-Agent": "tahleel-portfolio"
    }
  });
  if (!r.ok) throw new Error("search " + r.status);
  const j = await r.json();
  return j.total_count || 0;
}

async function build(login, token) {
  const gqlReq = fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "bearer " + token,
      "User-Agent": "tahleel-portfolio"
    },
    body: JSON.stringify({ query: GQL, variables: { login } })
  }).then(async (r) => {
    const j = await r.json();
    if (j.errors) throw new Error(j.errors.map((e) => e.message).join("; "));
    if (!j.data || !j.data.user) throw new Error("user not found");
    return j.data.user;
  });

  // All four upstream calls run concurrently, so the function's
  // wall-clock cost is one round trip rather than four.
  const [user, merged, open, closed] = await Promise.all([
    gqlReq,
    ghSearch(`author:${login} type:pr is:merged`, token),
    ghSearch(`author:${login} type:pr is:open`, token),
    ghSearch(`author:${login} type:pr is:closed is:unmerged`, token)
  ]);

  const cal = user.contributionsCollection.contributionCalendar;

  const weeks = [];
  const months = [];
  let prevMonth = -1;

  cal.weeks.forEach((w, i) => {
    const days = new Array(7).fill(0);
    w.contributionDays.forEach((d) => { days[d.weekday] = level(d.contributionCount); });
    weeks.push(days);

    // Label a column only where a new month begins, and skip a
    // first column that would be a stub of the previous month.
    const m = new Date(w.firstDay + "T00:00:00Z").getUTCMonth();
    if (m !== prevMonth && i > 0) {
      months.push(MONTHS[m]);
      prevMonth = m;
    } else {
      months.push("");
      if (i === 0) prevMonth = m;
    }
  });

  return {
    repos: user.repositories.totalCount,
    merged,
    open,
    closed,
    totalContributions: cal.totalContributions,
    weeks,
    months,
    generatedAt: new Date().toISOString()
  };
}

// Without a token: the contribution calendar from GitHub's public contributions page,
// and the pull-request counts from the public search API (which allows a few calls a
// minute, plenty with the caching above).
async function publicCount(query) {
  try {
    const r = await fetch("https://api.github.com/search/issues?per_page=1&q=" + encodeURIComponent(query), {
      headers: { Accept: "application/vnd.github+json", "User-Agent": "portfolio-site" },
    });
    if (!r.ok) return null;
    const j = await r.json();
    return j.total_count ?? null;
  } catch {
    return null;
  }
}

async function buildPublic(login) {
  const [html, merged, open, closed] = await Promise.all([
    fetch(`https://github.com/users/${login}/contributions`, { headers: { "User-Agent": "portfolio-site" } }).then((r) => {
      if (!r.ok) throw new Error("contributions " + r.status);
      return r.text();
    }),
    publicCount(`author:${login} type:pr is:merged`),
    publicCount(`author:${login} type:pr is:open`),
    publicCount(`author:${login} type:pr is:closed is:unmerged`),
  ]);

  const days = [];
  const re = /data-date="(\d{4}-\d{2}-\d{2})"[^>]*?data-level="(\d)"/g;
  let m;
  while ((m = re.exec(html))) days.push([m[1], Number(m[2])]);
  if (!days.length) throw new Error("no contribution days found");
  days.sort((x, y) => (x[0] < y[0] ? -1 : 1));

  const total = Number((html.match(/([\d,]+)\s+contributions?\s+in the last year/) || [])[1]?.replace(/,/g, "")) || null;

  // Columns are weeks starting on Sunday, as on GitHub.
  const weeks = [];
  const months = [];
  let prevMonth = -1;
  let week = null;
  for (const [date, lvl] of days) {
    const d = new Date(date + "T00:00:00Z");
    const wd = d.getUTCDay();
    if (!week || wd === 0) {
      week = new Array(7).fill(0);
      weeks.push(week);
      const mo = d.getUTCMonth();
      if (mo !== prevMonth && weeks.length > 1) {
        months.push(MONTHS[mo]);
        prevMonth = mo;
      } else {
        months.push("");
        if (weeks.length === 1) prevMonth = mo;
      }
    }
    week[wd] = lvl;
  }

  return { merged, open, closed, totalContributions: total, weeks, months, generatedAt: new Date().toISOString() };
}

const CDN_CACHE = "public, max-age=0, s-maxage=600, stale-while-revalidate=86400";

function reply(body, status, cache, xCache) {
  const headers = { "Cache-Control": cache };
  if (xCache) headers["X-Cache"] = xCache;
  return Response.json(body, { status, headers });
}

export async function GET(request) {
  const login = (new URL(request.url).searchParams.get("user") || "").trim();
  if (!/^[A-Za-z0-9-]{1,39}$/.test(login)) {
    return reply({ error: "Invalid ?user=" }, 400, CDN_CACHE);
  }

  // With a token, the GraphQL API; without one, GitHub's public pages.
  const token = process.env.GITHUB_TOKEN;

  // Layer 2 - warm-instance memo.
  const cached = memo.get(login);
  if (cached) return reply(cached, 200, CDN_CACHE, "HIT");

  try {
    // Layer 3 - collapse concurrent misses into one upstream call.
    const data = await singleFlight("gh:" + login, () => (token ? build(login, token).catch(() => buildPublic(login)) : buildPublic(login)));
    memo.set(login, data);
    lastGood.set(login, data);
    return reply(data, 200, CDN_CACHE, "MISS");
  } catch (err) {
    console.error("github-stats:", err.message);

    // Layer 4 - stale beats broken.
    const stale = lastGood.get(login);
    if (stale) return reply(Object.assign({}, stale, { stale: true }), 200, CDN_CACHE, "STALE");

    // Don't let a transient upstream failure get cached for 10 min.
    return reply({ error: "Upstream GitHub request failed." }, 502, "public, max-age=0, s-maxage=30");
  }
}
