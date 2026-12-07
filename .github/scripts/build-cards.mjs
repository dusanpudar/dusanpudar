// Builds the profile README cards in assets/ from .github/data/profile.json and live GitHub data.
// Run: GITHUB_TOKEN=... node .github/scripts/build-cards.mjs (Node 20+, no dependencies).
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "../..");
const OUT = path.join(ROOT, "assets");
const data = JSON.parse(fs.readFileSync(path.join(ROOT, ".github/data/profile.json"), "utf8"));

const C = { bg: "#141618", card: "#1b1e21", text: "#f3f4f2", muted: "rgba(243,244,242,0.62)", faint: "rgba(243,244,242,0.4)", line: "rgba(243,244,242,0.09)", lime: "#c5f467" };
const SANS = "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', Arial, sans-serif";
const MONO = "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const fmt = (n) => n.toLocaleString("en-US");
// Rough text widths for layout; system fonts differ a little, so every box keeps some slack.
const monoW = (s, size) => [...s].length * size * 0.6;

// Shared look: graphite glass, a slow lime glow and a light sweep. Motion stops for prefers-reduced-motion.
function frame({ w, h, id, label, body, glow = [0.82, 0.1], extraCss = "" }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">
<style>
.glow{animation:drift 14s ease-in-out infinite alternate}
.sweep{animation:sweep 7s ease-in-out infinite}
.in{opacity:0;animation:in .8s ease-out forwards}
@keyframes drift{from{transform:translate(0,0)}to{transform:translate(-${Math.round(w * 0.12)}px,${Math.round(h * 0.18)}px)}}
@keyframes sweep{0%,55%{transform:translateX(-${w}px)}100%{transform:translateX(${w}px)}}
@keyframes in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
${extraCss}
@media (prefers-reduced-motion:reduce){*{animation:none!important;opacity:1!important;transform:none!important}}
</style>
<defs>
<clipPath id="${id}-clip"><rect width="${w}" height="${h}" rx="20"/></clipPath>
<radialGradient id="${id}-glow" cx="${glow[0]}" cy="${glow[1]}" r="0.7"><stop offset="0" stop-color="${C.lime}" stop-opacity="0.2"/><stop offset="0.45" stop-color="${C.lime}" stop-opacity="0.05"/><stop offset="1" stop-color="${C.lime}" stop-opacity="0"/></radialGradient>
<linearGradient id="${id}-sweep" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.05"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="${id}-edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.lime}" stop-opacity="0.45"/><stop offset="0.35" stop-color="${C.text}" stop-opacity="0.08"/><stop offset="1" stop-color="${C.text}" stop-opacity="0.05"/></linearGradient>
</defs>
<g clip-path="url(#${id}-clip)">
<rect width="${w}" height="${h}" fill="${C.bg}"/>
<rect class="glow" x="-${w * 0.2}" y="-${h * 0.5}" width="${w * 1.4}" height="${h * 2}" fill="url(#${id}-glow)"/>
<rect class="sweep" width="${w}" height="${h}" fill="url(#${id}-sweep)" transform="skewX(-20)"/>
${body}
</g>
<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="19.5" fill="none" stroke="url(#${id}-edge)"/>
</svg>
`;
}

const chip = (x, y, s, size = 13) => {
  const w = Math.round(monoW(s, size) + 26);
  return [`<rect x="${x}" y="${y}" width="${w}" height="28" rx="14" fill="rgba(243,244,242,0.05)" stroke="rgba(197,244,103,0.22)"/><text x="${x + w / 2}" y="${y + 19}" text-anchor="middle" font-family="${MONO}" font-size="${size}" fill="${C.text}">${esc(s)}</text>`, w];
};

async function gql(query, variables) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error("GITHUB_TOKEN is not set");
  const res = await fetch("https://api.github.com/graphql", { method: "POST", headers: { authorization: `bearer ${token}`, "content-type": "application/json", "user-agent": "profile-cards" }, body: JSON.stringify({ query, variables }) });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(JSON.stringify(json.errors || json));
  return json.data;
}

async function loadGitHub(login) {
  const d = await gql(`query($login:String!,$q:String!){
    user(login:$login){
      avatarUrl(size:128)
      pullRequests(states:MERGED){totalCount}
      contributionsCollection{totalCommitContributions contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}
    }
    search(query:$q,type:ISSUE,first:50){nodes{...on PullRequest{repository{nameWithOwner}}}}
  }`, { login, q: `author:${login} is:pr is:merged -user:${login}` });
  const u = d.user;
  const external = [...new Set(d.search.nodes.map((n) => n.repository?.nameWithOwner).filter(Boolean))];
  const avatar = await fetch(u.avatarUrl).then(async (r) => `data:${r.headers.get("content-type") || "image/png"};base64,${Buffer.from(await r.arrayBuffer()).toString("base64")}`);
  return { avatar, mergedPrs: u.pullRequests.totalCount, commits: u.contributionsCollection.totalCommitContributions, calendar: u.contributionsCollection.contributionCalendar, external };
}

function hero(h, gh) {
  const W = 1000, H = 250, ax = 112, ay = 125, r = 58;
  let x = 204, chips = "";
  h.chips.forEach((s) => { const [svg, w] = chip(x, 168, s); chips += svg; x += w + 8; });
  const body = `
<circle cx="${ax}" cy="${ay}" r="${r + 9}" fill="none" stroke="rgba(197,244,103,0.16)" stroke-width="1.5"/>
<circle class="ring" cx="${ax}" cy="${ay}" r="${r + 9}" fill="none" stroke="${C.lime}" stroke-width="2" stroke-linecap="round" stroke-dasharray="70 360"/>
<clipPath id="hero-av"><circle cx="${ax}" cy="${ay}" r="${r}"/></clipPath>
<image class="in" href="${gh.avatar}" x="${ax - r}" y="${ay - r}" width="${r * 2}" height="${r * 2}" clip-path="url(#hero-av)" preserveAspectRatio="xMidYMid slice"/>
<g class="in" style="animation-delay:.1s"><text x="204" y="80" font-family="${MONO}" font-size="13" letter-spacing="0.5" fill="${C.lime}">@${esc(data.login)}</text>
<text x="202" y="124" font-family="${SANS}" font-size="44" font-weight="800" letter-spacing="-1.4" fill="${C.text}">${esc(h.name)}</text>
<text x="204" y="152" font-family="${SANS}" font-size="16" fill="${C.muted}">${esc(h.role)}</text></g>
<g class="in" style="animation-delay:.25s">${chips}</g>
<g class="in" style="animation-delay:.35s"><text x="952" y="104" text-anchor="end" font-family="${SANS}" font-size="52" font-weight="800" letter-spacing="-1.5" fill="${C.lime}">${esc(h.stat)}</text>
<text x="952" y="128" text-anchor="end" font-family="${MONO}" font-size="11" letter-spacing="1.6" fill="${C.faint}">${esc(h.statLabel)}</text>
<text x="952" y="148" text-anchor="end" font-family="${SANS}" font-size="13" fill="${C.muted}">${esc(h.statNote)}</text></g>
<g class="in" style="animation-delay:.45s"><rect x="${952 - monoW(h.status, 12) - 44}" y="168" width="${monoW(h.status, 12) + 44}" height="28" rx="14" fill="rgba(197,244,103,0.1)" stroke="rgba(197,244,103,0.35)"/>
<circle class="pulse" cx="${952 - monoW(h.status, 12) - 26}" cy="182" r="4" fill="${C.lime}"/>
<text x="938" y="186" text-anchor="end" font-family="${MONO}" font-size="12" fill="${C.lime}">${esc(h.status)}</text></g>`;
  return frame({ w: W, h: H, id: "hero", label: `${h.name}, ${h.role}. ${h.chips.join(", ")}. ${h.stat} ${h.statLabel.toLowerCase()}, ${h.statNote}. Status: ${h.status}.`, body, extraCss: `.ring{transform-origin:${ax}px ${ay}px;animation:spin 9s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}.pulse{transform-origin:center;transform-box:fill-box;animation:pulse 2s ease-in-out infinite}@keyframes pulse{50%{opacity:.35;transform:scale(1.5)}}` });
}

function signal(gh) {
  const W = 1000, H = 196, tw = 220, gap = 16, x0 = 32;
  const tiles = [
    { label: "CONTRIBUTIONS", value: fmt(gh.calendar.totalContributions), note: "in the last year", ratio: Math.min(1, gh.calendar.totalContributions / 1000) },
    { label: "COMMITS", value: fmt(gh.commits), note: "in the last year", ratio: Math.min(1, gh.commits / 1000) },
    { label: "PRS MERGED", value: fmt(gh.mergedPrs), note: "across GitHub", ratio: Math.min(1, gh.mergedPrs / 50) },
    { label: "OPEN SOURCE", value: fmt(gh.external.length), note: gh.external.length ? gh.external.slice(0, 2).join(", ") : "projects I contributed to", ratio: Math.min(1, gh.external.length / 5) },
  ];
  const body = `<text class="in" x="32" y="44" font-family="${SANS}" font-size="18" font-weight="700" fill="${C.text}">Profile signal</text>
<text class="in" x="968" y="44" text-anchor="end" font-family="${MONO}" font-size="11" letter-spacing="1" fill="${C.faint}">LIVE FROM GITHUB · UPDATED DAILY</text>
${tiles.map((t, i) => {
    const x = x0 + i * (tw + gap), bar = Math.max(6, Math.round((tw - 36) * t.ratio));
    return `<g class="in" style="animation-delay:${0.1 + i * 0.1}s"><rect x="${x}" y="64" width="${tw}" height="104" rx="14" fill="rgba(243,244,242,0.035)" stroke="${C.line}"/>
<text x="${x + 18}" y="88" font-family="${MONO}" font-size="11" letter-spacing="1.4" fill="${C.faint}">${t.label}</text>
<text x="${x + 17}" y="124" font-family="${SANS}" font-size="32" font-weight="800" letter-spacing="-1" fill="${C.text}">${esc(t.value)}</text>
<text x="${x + 18}" y="144" font-family="${SANS}" font-size="12" fill="${C.muted}">${esc(t.note)}</text>
<rect x="${x + 18}" y="154" width="${tw - 36}" height="4" rx="2" fill="rgba(243,244,242,0.07)"/>
<rect class="bar" style="animation-delay:${0.3 + i * 0.12}s" x="${x + 18}" y="154" width="${bar}" height="4" rx="2" fill="${C.lime}"/></g>`;
  }).join("\n")}`;
  return frame({ w: W, h: H, id: "signal", glow: [0.15, 0], label: `Profile signal, live from GitHub: ${tiles.map((t) => `${t.label.toLowerCase()} ${t.value} ${t.note}`).join("; ")}.`, body, extraCss: `.bar{transform-box:fill-box;transform-origin:left;transform:scaleX(0);animation:grow 1.2s cubic-bezier(.2,.8,.2,1) forwards}@keyframes grow{to{transform:scaleX(1)}}` });
}

function activity(gh) {
  const weeks = gh.calendar.weeks, cell = 13, step = 16, x0 = 62, y0 = 78;
  const W = 1000, H = y0 + 7 * step + 46;
  const counts = weeks.flatMap((w) => w.contributionDays.map((d) => d.contributionCount)).filter((n) => n > 0).sort((a, b) => a - b);
  const q = (p) => counts[Math.floor((counts.length - 1) * p)] || 1;
  const cuts = [q(0.25), q(0.5), q(0.75)];
  const level = (n) => (n === 0 ? 0 : n <= cuts[0] ? 1 : n <= cuts[1] ? 2 : n <= cuts[2] ? 3 : 4);
  const fill = ["rgba(243,244,242,0.06)", "rgba(197,244,103,0.24)", "rgba(197,244,103,0.45)", "rgba(197,244,103,0.7)", C.lime];
  let cells = "", months = "", lastMonth = -1;
  weeks.forEach((w, wi) => {
    const x = x0 + wi * step;
    const first = new Date(w.contributionDays[0].date + "T00:00:00Z");
    if (first.getUTCMonth() !== lastMonth && wi < weeks.length - 2) { lastMonth = first.getUTCMonth(); months += `<text x="${x}" y="${y0 - 10}" font-family="${MONO}" font-size="11" fill="${C.faint}">${first.toLocaleString("en-US", { month: "short", timeZone: "UTC" })}</text>`; }
    w.contributionDays.forEach((d) => {
      const day = new Date(d.date + "T00:00:00Z").getUTCDay();
      cells += `<rect class="c" style="animation-delay:${(wi * 0.018).toFixed(3)}s" x="${x}" y="${y0 + day * step}" width="${cell}" height="${cell}" rx="3" fill="${fill[level(d.contributionCount)]}"><title>${d.date}: ${d.contributionCount}</title></rect>`;
    });
  });
  const days = ["Mon", "Wed", "Fri"].map((s, i) => `<text x="${x0 - 12}" y="${y0 + (1 + i * 2) * step + 11}" text-anchor="end" font-family="${MONO}" font-size="11" fill="${C.faint}">${s}</text>`).join("");
  const lx = 930;
  const legend = fill.map((f, i) => `<rect x="${lx - (5 - i) * 17}" y="${H - 32}" width="${cell}" height="${cell}" rx="3" fill="${f}"/>`).join("");
  const body = `<text class="in" x="32" y="44" font-family="${SANS}" font-size="18" font-weight="700" fill="${C.text}">Contribution activity</text>
<text class="in" x="968" y="44" text-anchor="end" font-family="${SANS}" font-size="13" fill="${C.muted}"><tspan fill="${C.lime}" font-weight="700">${fmt(gh.calendar.totalContributions)}</tspan> contributions in the last year</text>
${months}${days}${cells}
<text x="${lx - 5 * 17 - 8}" y="${H - 21}" text-anchor="end" font-family="${MONO}" font-size="11" fill="${C.faint}">less</text>${legend}<text x="${lx + 4}" y="${H - 21}" font-family="${MONO}" font-size="11" fill="${C.faint}">more</text>`;
  return frame({ w: W, h: H, id: "activity", glow: [0.5, 1.1], label: `Contribution activity: ${gh.calendar.totalContributions} contributions in the last year.`, body, extraCss: `.c{opacity:0;animation:in .5s ease-out forwards}` });
}

function stack(groups) {
  const W = 1000, X0 = 190, XMAX = 968, LINE = 38, GROUP = 52;
  let y = 76, rows = "";
  groups.forEach((g, gi) => {
    let x = X0, line = `<text x="32" y="${y + 19}" font-family="${MONO}" font-size="13" fill="${C.lime}">"${esc(g.key)}"</text>`;
    g.items.forEach((it) => {
      const w = Math.round(monoW(it, 13) + 26);
      if (x + w > XMAX) { x = X0; y += LINE; }
      line += chip(x, y, it)[0];
      x += w + 8;
    });
    rows += `<g class="in" style="animation-delay:${(0.08 * gi).toFixed(2)}s">${line}</g>`;
    y += GROUP;
  });
  const H = y - GROUP + 28 + 32;
  const body = `<text class="in" x="32" y="44" font-family="${SANS}" font-size="18" font-weight="700" fill="${C.text}">Stack</text>
<text class="in" x="968" y="44" text-anchor="end" font-family="${MONO}" font-size="11" letter-spacing="1" fill="${C.faint}">${groups.reduce((n, g) => n + g.items.length, 0)} TOOLS · SAME LIST AS PUDAR.ME</text>
${rows}`;
  return frame({ w: W, h: H, id: "stack", glow: [0.9, 0], label: "Stack. " + groups.map((g) => `${g.key}: ${g.items.join(", ")}`).join(". ") + ".", body });
}

function caseCard(c) {
  const W = 480, H = 226;
  const body = `<g class="in"><text x="28" y="42" font-family="${MONO}" font-size="12" letter-spacing="1.5" fill="${C.lime}">${esc(c.tag)}</text>
<text x="452" y="42" text-anchor="end" font-family="${MONO}" font-size="12" fill="${C.faint}">case study ↗</text></g>
<g class="in" style="animation-delay:.12s"><text x="26" y="100" font-family="${SANS}" font-size="50" font-weight="800" letter-spacing="-1.5" fill="${C.lime}">${esc(c.metric)}</text>
<text x="28" y="127" font-family="${SANS}" font-size="14" fill="${C.muted}">${esc(c.metricLabel)}</text></g>
<g class="in" style="animation-delay:.24s">${c.title.map((t, i) => `<text x="28" y="${170 + i * 25}" font-family="${SANS}" font-size="19" font-weight="700" fill="${C.text}">${esc(t)}</text>`).join("")}</g>`;
  return frame({ w: W, h: H, id: c.file, glow: [0.95, 0], label: `${c.metric} ${c.metricLabel}. ${c.title.join(" ")}`, body });
}

const gh = await loadGitHub(data.login);
const files = {
  "hero.svg": hero(data.hero, gh),
  "signal.svg": signal(gh),
  "activity.svg": activity(gh),
  "stack.svg": stack(data.stack),
  ...Object.fromEntries(data.cases.map((c) => [`${c.file}.svg`, caseCard(c)])),
};
for (const [name, svg] of Object.entries(files)) fs.writeFileSync(path.join(OUT, name), svg);
console.log(`Wrote ${Object.keys(files).length} cards (${gh.calendar.totalContributions} contributions, ${gh.mergedPrs} merged PRs).`);
