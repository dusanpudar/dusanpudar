// Builds every profile README card in assets/ from .github/data/profile.json and live GitHub data.
// Run: GITHUB_TOKEN=... node .github/scripts/build-cards.mjs (Node 20+, no dependencies).
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "../..");
const OUT = path.join(ROOT, "assets");
const data = JSON.parse(fs.readFileSync(path.join(ROOT, ".github/data/profile.json"), "utf8"));

const C = { bg: "#141618", text: "#f3f4f2", muted: "rgba(243,244,242,0.66)", faint: "rgba(243,244,242,0.42)", line: "rgba(243,244,242,0.09)", tile: "rgba(243,244,242,0.035)", lime: "#c5f467" };
const SANS = "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', Arial, sans-serif";
const MONO = "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace";
const W = 1000;
const IMG = path.join(ROOT, ".github/data/img");
const MIME = { ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" };
// Images are inlined: GitHub serves README SVGs as plain images, which cannot load other files.
const img = (file) => `data:${MIME[path.extname(file)]};base64,${fs.readFileSync(path.join(IMG, file)).toString("base64")}`;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const fmt = (n) => n.toLocaleString("en-US");
const compact = (n) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "")}k` : `${n}`);

// Text widths are estimated (no font metrics in a README image), so every layout keeps slack.
const monoW = (s, size) => [...s].length * size * 0.6;
const sansW = (s, size, bold) => [...s].reduce((n, ch) => n + (/[il.,:;'’|!·]/.test(ch) ? 0.28 : /[mwMW—–]/.test(ch) ? 0.85 : /[A-Z0-9]/.test(ch) ? 0.64 : ch === " " ? 0.28 : 0.52), 0) * size * (bold ? 1.06 : 1);
function wrap(text, size, max, bold = false) {
  const lines = [];
  let cur = "";
  for (const word of text.split(" ")) {
    const next = cur ? `${cur} ${word}` : word;
    if (sansW(next, size, bold) > max && cur) { lines.push(cur); cur = word; } else cur = next;
  }
  if (cur) lines.push(cur);
  return lines;
}
const t = (x, y, s, { size = 14, font = SANS, fill = C.text, weight, anchor, ls, cls, style } = {}) =>
  `<text${cls ? ` class="${cls}"` : ""}${style ? ` style="${style}"` : ""} x="${x}" y="${y}"${anchor ? ` text-anchor="${anchor}"` : ""} font-family="${font}" font-size="${size}"${weight ? ` font-weight="${weight}"` : ""}${ls ? ` letter-spacing="${ls}"` : ""} fill="${fill}">${esc(s)}</text>`;
const label = (x, y, s, o = {}) => t(x, y, s, { size: 11, font: MONO, fill: C.faint, ls: 1.4, ...o });

function chip(x, y, s) {
  const w = Math.round(monoW(s, 12.5) + 24);
  return [`<rect x="${x}" y="${y}" width="${w}" height="26" rx="13" fill="rgba(243,244,242,0.05)" stroke="rgba(197,244,103,0.22)"/>${t(x + w / 2, y + 17.5, s, { size: 12.5, font: MONO, anchor: "middle" })}`, w];
}
function chipRow(x, y, items, maxX) {
  let out = "", cx = x, cy = y;
  for (const s of items) {
    const w = Math.round(monoW(s, 12.5) + 24);
    if (cx + w > maxX && cx > x) { cx = x; cy += 34; }
    out += chip(cx, cy, s)[0];
    cx += w + 8;
  }
  return [out, cy + 26];
}

// Shared frame: graphite glass, a slow lime glow and a light sweep. Motion stops under prefers-reduced-motion.
function frame({ w = W, h, id, label: aria, body, glow = [0.85, 0.05], css = "" }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(aria)}">
<style>
.glow{animation:drift 14s ease-in-out infinite alternate}
.sweep{animation:sweep 8s ease-in-out infinite}
.in{opacity:0;animation:in .8s ease-out forwards}
@keyframes drift{from{transform:translate(0,0)}to{transform:translate(-${Math.round(w * 0.12)}px,${Math.round(Math.min(h, 300) * 0.18)}px)}}
@keyframes sweep{0%,55%{transform:translateX(-${w}px)}100%{transform:translateX(${w}px)}}
@keyframes in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
${css}
@media (prefers-reduced-motion:reduce){*{animation:none!important;opacity:1!important;transform:none!important}}
</style>
<defs>
<clipPath id="${id}-clip"><rect width="${w}" height="${h}" rx="20"/></clipPath>
<radialGradient id="${id}-glow" cx="${glow[0]}" cy="${glow[1]}" r="${h > 400 ? 0.45 : 0.7}"><stop offset="0" stop-color="${C.lime}" stop-opacity="0.2"/><stop offset="0.45" stop-color="${C.lime}" stop-opacity="0.05"/><stop offset="1" stop-color="${C.lime}" stop-opacity="0"/></radialGradient>
<linearGradient id="${id}-sweep" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.045"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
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
const header = (title, note) => `<g class="in">${t(32, 46, title, { size: 20, weight: 700 })}${note ? label(968, 46, note, { anchor: "end" }) : ""}</g>`;

async function gql(query, variables) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error("GITHUB_TOKEN is not set");
  const res = await fetch("https://api.github.com/graphql", { method: "POST", headers: { authorization: `bearer ${token}`, "content-type": "application/json", "user-agent": "profile-cards" }, body: JSON.stringify({ query, variables }) });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(JSON.stringify(json.errors || json));
  return json.data;
}

async function loadGitHub(login) {
  const pr = `nodes{...on PullRequest{title url state createdAt mergedAt additions repository{nameWithOwner stargazerCount}}}`;
  const d = await gql(`query($login:String!,$merged:String!,$open:String!){
    user(login:$login){
      pullRequests(states:MERGED){totalCount}
      contributionsCollection{totalCommitContributions contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}
    }
    merged:search(query:$merged,type:ISSUE,first:20){${pr}}
    open:search(query:$open,type:ISSUE,first:10){${pr}}
  }`, { login, merged: `author:${login} is:pr is:merged -user:${login} sort:created-desc`, open: `author:${login} is:pr is:open -user:${login} sort:created-desc` });
  const u = d.user;
  const prs = [...d.open.nodes, ...d.merged.nodes].filter((p) => p.repository);
  return { mergedPrs: u.pullRequests.totalCount, commits: u.contributionsCollection.totalCommitContributions, calendar: u.contributionsCollection.contributionCalendar, prs, external: [...new Set(d.merged.nodes.map((p) => p.repository?.nameWithOwner).filter(Boolean))] };
}

function hero(h) {
  const H = 300, pill = monoW(h.status, 12) + 44, px = 54 + monoW(`@${data.login}`, 13) + 16;
  const about = wrap(h.about, 14.5, 610);
  if (about.length > 3) throw new Error("Hero about text is too long");
  const [role, ...tech] = h.headline.split(" | ");
  let x = 40, chips = "";
  h.chips.forEach((c) => { const [svg, w] = chip(x, 250, c); chips += svg; x += w + 8; });
  const pw = 212, ph = Math.round(pw * 470 / 328);
  const body = `<circle cx="836" cy="196" r="128" fill="rgba(197,244,103,0.07)"/>
<circle class="spin" cx="836" cy="196" r="146" fill="none" stroke="rgba(197,244,103,0.35)" stroke-width="1.2" stroke-dasharray="3 9"/>
${t(700, 92, "</>", { size: 18, font: MONO, fill: "rgba(197,244,103,0.55)", cls: "float" })}${t(948, 70, "{ }", { size: 16, font: MONO, fill: "rgba(243,244,242,0.3)", cls: "float", style: "animation-delay:1.5s" })}${t(962, 250, ";", { size: 20, font: MONO, fill: "rgba(197,244,103,0.45)", cls: "float", style: "animation-delay:.8s" })}
<g class="in" style="animation-delay:.2s"><image href="${img(h.portrait)}" x="${836 - pw / 2}" y="${H - ph + 22}" width="${pw}" height="${ph}"/></g>
<g class="in">${t(40, 62, `@${data.login}`, { size: 13, font: MONO, fill: C.lime, ls: 0.5 })}
<rect x="${px}" y="44" width="${pill}" height="26" rx="13" fill="rgba(197,244,103,0.1)" stroke="rgba(197,244,103,0.35)"/>
<circle class="pulse" cx="${px + 17}" cy="57" r="4" fill="${C.lime}"/>${t(px + pill - 14, 61, h.status, { size: 12, font: MONO, fill: C.lime, anchor: "end" })}
${t(37, 120, h.name, { size: 52, weight: 800, ls: -1.6 })}
<text x="40" y="152" font-family="${SANS}" font-size="17"><tspan fill="${C.text}" font-weight="600">${esc(role)}</tspan>${tech.length ? `<tspan fill="${C.lime}">  |  </tspan><tspan fill="${C.muted}">${esc(tech.join(" | ")).replace(/ • /g, `</tspan><tspan fill="${C.lime}"> • </tspan><tspan fill="${C.muted}">`)}</tspan>` : ""}</text></g>
<g class="in" style="animation-delay:.15s">${about.map((ln, i) => t(40, 186 + i * 22, ln, { size: 14.5, fill: C.muted })).join("")}</g>
<g class="in" style="animation-delay:.3s">${chips}</g>`;
  return frame({ h: H, id: "hero", glow: [0.88, 0.6], label: `${h.name}, ${h.headline}. ${h.about} Status: ${h.status}.`, body,
    css: `.pulse{transform-origin:center;transform-box:fill-box;animation:pulse 2s ease-in-out infinite}@keyframes pulse{50%{opacity:.35;transform:scale(1.5)}}
.spin{transform-origin:836px 196px;animation:spin 60s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
.float{animation:float 5s ease-in-out infinite alternate}@keyframes float{to{transform:translateY(-8px)}}` });
}

function link(l) {
  const w = 240, h = 64;
  const body = `${label(18, 26, l.label, { ls: 1.3 })}${t(w - 18, 26, "↗", { size: 13, font: MONO, fill: C.lime, anchor: "end" })}
${t(18, 47, l.value, { size: [...l.value].length > 14 ? 13 : 14.5, font: MONO, fill: C.text })}`;
  return frame({ w, h, id: l.file, glow: [1, 0], label: `${l.label}: ${l.value}`, body });
}

function impact(s) {
  const tw = 301, th = 118, gap = 15, x0 = 32, y0 = 32;
  const rows = Math.ceil(s.items.length / 3), H = y0 + rows * (th + gap) - gap + 32;
  const tiles = s.items.map((it, i) => {
    const x = x0 + (i % 3) * (tw + gap), y = y0 + Math.floor(i / 3) * (th + gap);
    const lines = wrap(it.label, 13.5, tw - 40).slice(0, 2);
    return `<g class="in" style="animation-delay:${(0.08 * i + 0.1).toFixed(2)}s"><rect x="${x}" y="${y}" width="${tw}" height="${th}" rx="14" fill="${C.tile}" stroke="${C.line}"/>
<rect x="${x}" y="${y + 18}" width="3" height="30" rx="1.5" fill="${C.lime}"/>
${t(x + 20, y + 46, it.value, { size: 34, weight: 800, fill: C.lime, ls: -1 })}
${lines.map((ln, j) => t(x + 20, y + 74 + j * 19, ln, { size: 13.5, fill: C.muted })).join("")}</g>`;
  }).join("\n");
  return frame({ h: H, id: "impact", glow: [0.1, 0], label: "Impact in numbers: " + s.items.map((i) => `${i.value} ${i.label}`).join("; ") + ".", body: tiles });
}

function signal(gh) {
  const H = 196, tw = 220, gap = 16, x0 = 32;
  const tiles = [
    { label: "CONTRIBUTIONS", value: fmt(gh.calendar.totalContributions), note: "in the last year", ratio: Math.min(1, gh.calendar.totalContributions / 1000) },
    { label: "COMMITS", value: fmt(gh.commits), note: "in the last year", ratio: Math.min(1, gh.commits / 1000) },
    { label: "PRS MERGED", value: fmt(gh.mergedPrs), note: "across GitHub", ratio: Math.min(1, gh.mergedPrs / 50) },
    { label: "OPEN SOURCE", value: fmt(gh.external.length), note: gh.external.length ? gh.external.slice(0, 2).join(", ") : "projects contributed to", ratio: Math.min(1, gh.external.length / 5) },
  ];
  const body = `${header("Profile signal", "LAST 12 MONTHS")}
${tiles.map((tl, i) => {
    const x = x0 + i * (tw + gap), bar = Math.max(6, Math.round((tw - 36) * tl.ratio));
    return `<g class="in" style="animation-delay:${0.1 + i * 0.1}s"><rect x="${x}" y="68" width="${tw}" height="100" rx="14" fill="${C.tile}" stroke="${C.line}"/>
${label(x + 18, 92, tl.label)}${t(x + 17, 127, tl.value, { size: 32, weight: 800, ls: -1 })}${t(x + 18, 146, tl.note, { size: 12, fill: C.muted })}
<rect x="${x + 18}" y="156" width="${tw - 36}" height="4" rx="2" fill="rgba(243,244,242,0.07)"/>
<rect class="bar" style="animation-delay:${0.3 + i * 0.12}s" x="${x + 18}" y="156" width="${bar}" height="4" rx="2" fill="${C.lime}"/></g>`;
  }).join("\n")}`;
  return frame({ h: H, id: "signal", glow: [0.15, 0], label: `Profile signal, live from GitHub: ${tiles.map((tl) => `${tl.label.toLowerCase()} ${tl.value} ${tl.note}`).join("; ")}.`, body, css: `.bar{transform-box:fill-box;transform-origin:left;transform:scaleX(0);animation:grow 1.2s cubic-bezier(.2,.8,.2,1) forwards}@keyframes grow{to{transform:scaleX(1)}}` });
}

function activity(gh) {
  const weeks = gh.calendar.weeks, cell = 13, step = 16, x0 = 62, y0 = 86;
  const H = y0 + 7 * step + 46;
  const counts = weeks.flatMap((w) => w.contributionDays.map((d) => d.contributionCount)).filter((n) => n > 0).sort((a, b) => a - b);
  const q = (p) => counts[Math.floor((counts.length - 1) * p)] || 1;
  const cuts = [q(0.25), q(0.5), q(0.75)];
  const level = (n) => (n === 0 ? 0 : n <= cuts[0] ? 1 : n <= cuts[1] ? 2 : n <= cuts[2] ? 3 : 4);
  const fill = ["rgba(243,244,242,0.06)", "rgba(197,244,103,0.24)", "rgba(197,244,103,0.45)", "rgba(197,244,103,0.7)", C.lime];
  let cells = "", months = "", lastMonth = -1;
  weeks.forEach((w, wi) => {
    const x = x0 + wi * step;
    const first = new Date(w.contributionDays[0].date + "T00:00:00Z");
    if (first.getUTCMonth() !== lastMonth && wi < weeks.length - 2) { lastMonth = first.getUTCMonth(); months += t(x, y0 - 10, first.toLocaleString("en-US", { month: "short", timeZone: "UTC" }), { size: 11, font: MONO, fill: C.faint }); }
    w.contributionDays.forEach((d) => {
      const day = new Date(d.date + "T00:00:00Z").getUTCDay();
      cells += `<rect class="c" style="animation-delay:${(wi * 0.018).toFixed(3)}s" x="${x}" y="${y0 + day * step}" width="${cell}" height="${cell}" rx="3" fill="${fill[level(d.contributionCount)]}"><title>${d.date}: ${d.contributionCount}</title></rect>`;
    });
  });
  const days = ["Mon", "Wed", "Fri"].map((s, i) => t(x0 - 12, y0 + (1 + i * 2) * step + 11, s, { size: 11, font: MONO, fill: C.faint, anchor: "end" })).join("");
  const lx = 930;
  const legend = fill.map((f, i) => `<rect x="${lx - (5 - i) * 17}" y="${H - 32}" width="${cell}" height="${cell}" rx="3" fill="${f}"/>`).join("");
  const body = `${header("Contribution activity", `${fmt(gh.calendar.totalContributions)} CONTRIBUTIONS IN THE LAST YEAR`)}
${months}${days}${cells}
${t(lx - 5 * 17 - 8, H - 21, "less", { size: 11, font: MONO, fill: C.faint, anchor: "end" })}${legend}${t(lx + 4, H - 21, "more", { size: 11, font: MONO, fill: C.faint })}`;
  return frame({ h: H, id: "activity", glow: [0.5, 1.1], label: `Contribution activity: ${gh.calendar.totalContributions} contributions in the last year.`, body, css: `.c{opacity:0;animation:in .5s ease-out forwards}` });
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const ym = (s) => { const [y, m] = s.split("-").map(Number); return { y, m }; };
const showDate = (s) => { const { y, m } = ym(s); return `${MONTHS[m - 1]} ${y}`; };
function span(from, to) {
  const a = ym(from), b = ym(to), months = (b.y - a.y) * 12 + (b.m - a.m) + 1;
  const y = Math.floor(months / 12), m = months % 12;
  return [y && `${y} yr${y > 1 ? "s" : ""}`, m && `${m} mo${m > 1 ? "s" : ""}`].filter(Boolean).join(" ");
}

// Timeline card for experience and education: dates on the left, a lime rail, details on the right.
function timeline(s, id, title) {
  const xr = 236, xd = 270, maxX = 968, textW = maxX - xd;
  let y = 36, body = "";
  const blocks = s.items.map((it, i) => {
    const top = y;
    let g = `${t(32, y + 16, `${showDate(it.from)} —`, { size: 12.5, font: MONO, fill: C.lime })}${t(32, y + 34, showDate(it.to), { size: 12.5, font: MONO, fill: C.lime })}${s.showSpan === false ? "" : t(32, y + 54, span(it.from, it.to), { size: 12, fill: C.faint })}`;
    g += `<circle cx="${xr}" cy="${y + 11}" r="6" fill="${C.bg}" stroke="${C.lime}" stroke-width="2"/><circle cx="${xr}" cy="${y + 11}" r="2.5" fill="${C.lime}"/>`;
    g += t(xd, y + 18, it.role, { size: 19, weight: 700 });
    g += t(xd, y + 41, it.org, { size: 14, fill: C.muted });
    let cy = y + 41;
    if (it.note) { cy += 21; g += t(xd, cy, it.note, { size: 12.5, font: MONO, fill: C.faint }); }
    cy += 12;
    for (const p of it.points) {
      const lines = wrap(p, 14, textW - 18);
      lines.forEach((ln, j) => { cy += j ? 20 : 24; g += (j ? "" : `<rect x="${xd}" y="${cy - 9}" width="6" height="6" rx="1.5" fill="${C.lime}" opacity="0.8"/>`) + t(xd + 16, cy, ln, { size: 14, fill: "rgba(243,244,242,0.82)" }); });
    }
    const [chips, bottom] = chipRow(xd, cy + 16, it.chips, maxX);
    g += chips;
    y = bottom + (i < s.items.length - 1 ? 34 : 0);
    return { svg: `<g class="in" style="animation-delay:${(0.1 + i * 0.12).toFixed(2)}s">${g}</g>`, top };
  });
  const H = y + 34;
  const rail = `<line x1="${xr}" y1="${blocks[0].top + 11}" x2="${xr}" y2="${blocks[blocks.length - 1].top + 11}" stroke="rgba(197,244,103,0.25)" stroke-width="2"/><line class="rail" x1="${xr}" y1="${blocks[0].top + 11}" x2="${xr}" y2="${blocks[blocks.length - 1].top + 11}" stroke="${C.lime}" stroke-width="2"/>`;
  body += rail + blocks.map((b) => b.svg).join("\n");
  return frame({ h: H, id, glow: [0.95, 0], label: `${title}. ` + s.items.map((it) => `${it.role}, ${it.org}, ${showDate(it.from)} to ${showDate(it.to)}: ${it.points.join(" ")}`).join(" "), body, css: `.rail{stroke-dasharray:2000;stroke-dashoffset:2000;animation:draw 2.4s ease-out .2s forwards}@keyframes draw{to{stroke-dashoffset:0}}` });
}

function section(key, s) {
  const hint = "CLICK TO OPEN / CLOSE";
  const body = `<rect x="24" y="22" width="4" height="24" rx="2" fill="${C.lime}"/>${t(40, 42, s.title, { size: 21, weight: 700 })}
${label(40 + sansW(s.title, 21, true) + 18, 41, s.note)}${label(958, 41, hint, { anchor: "end", fill: C.lime })}`;
  return frame({ w: 980, h: 68, id: `section-${key}`, glow: [0, 0], label: `${s.title} (${hint.toLowerCase()})`, body });
}

function caseCard(c) {
  const body = `<g class="in">${label(28, 42, c.tag, { fill: C.lime, ls: 1.5 })}${t(452, 42, "case study ↗", { size: 12, font: MONO, fill: C.faint, anchor: "end" })}</g>
<g class="in" style="animation-delay:.12s">${t(26, 100, c.metric, { size: 50, weight: 800, fill: C.lime, ls: -1.5 })}${t(28, 127, c.metricLabel, { size: 14, fill: C.muted })}</g>
<g class="in" style="animation-delay:.24s">${c.title.map((ln, i) => t(28, 170 + i * 25, ln, { size: 19, weight: 700 })).join("")}</g>`;
  return frame({ w: 480, h: 226, id: c.file, glow: [0.95, 0], label: `${c.metric} ${c.metricLabel}. ${c.title.join(" ")}`, body });
}

function projectCard(p) {
  const lines = wrap(p.text, 13.5, 424);
  if (lines.length > 4) throw new Error(`Project text too long: ${p.title}`);
  const ty = 296, [chips] = chipRow(28, ty + 66 + 3 * 21 + 24, p.chips, 452);
  const body = `<clipPath id="${p.file}-shot"><rect x="16" y="16" width="448" height="252" rx="12"/></clipPath>
<g class="in"><image href="${img(p.image)}" x="16" y="16" width="448" height="252" preserveAspectRatio="xMidYMid slice" clip-path="url(#${p.file}-shot)"/>
<rect x="16.5" y="16.5" width="447" height="251" rx="11.5" fill="none" stroke="${C.line}"/></g>
<g class="in" style="animation-delay:.12s">${label(28, ty, p.tag, { fill: C.lime, ls: 1.5 })}${t(452, ty, `${p.host}${p.url ? " ↗" : ""}`, { size: 12, font: MONO, fill: C.faint, anchor: "end" })}
${t(27, ty + 36, p.title, { size: 23, weight: 800, ls: -0.6 })}
${lines.map((ln, i) => t(28, ty + 66 + i * 21, ln, { size: 13.5, fill: C.muted })).join("")}</g>
<g class="in" style="animation-delay:.24s">${chips}</g>`;
  return frame({ w: 480, h: ty + 66 + 3 * 21 + 24 + 26 + 28, id: p.file, glow: [0.95, 1], label: `${p.title}: ${p.text} Stack: ${p.chips.join(", ")}.`, body });
}

function openSource(gh) {
  const rows = gh.prs.slice(0, 5);
  let y = 32;
  const items = rows.map((p, i) => {
    const merged = p.state === "MERGED", top = y;
    const date = new Date(merged ? p.mergedAt : p.createdAt).toLocaleString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
    const pill = merged ? "merged" : "in review", pw = monoW(pill, 11.5) + 26;
    const g = `<rect x="32" y="${top}" width="936" height="74" rx="14" fill="${C.tile}" stroke="${C.line}"/>
${t(54, top + 30, p.repository.nameWithOwner, { size: 13, font: MONO, fill: C.lime })}${t(54 + monoW(p.repository.nameWithOwner, 13) + 14, top + 30, `★ ${compact(p.repository.stargazerCount)}`, { size: 12.5, font: MONO, fill: C.faint })}
${t(54, top + 55, p.title, { size: 16, weight: 600 })}
<rect x="${946 - pw}" y="${top + 16}" width="${pw}" height="24" rx="12" fill="${merged ? "rgba(197,244,103,0.12)" : "rgba(243,244,242,0.06)"}" stroke="${merged ? "rgba(197,244,103,0.4)" : C.line}"/>${t(946 - pw / 2, top + 32, pill, { size: 11.5, font: MONO, fill: merged ? C.lime : C.muted, anchor: "middle" })}
${t(946, top + 58, `${date} · +${fmt(p.additions)} lines`, { size: 12, font: MONO, fill: C.faint, anchor: "end" })}`;
    y += 86;
    return `<g class="in" style="animation-delay:${(0.1 + i * 0.1).toFixed(2)}s">${g}</g>`;
  });
  if (!rows.length) { items.push(t(32, 100, "First contributions coming soon.", { size: 15, fill: C.muted })); y += 40; }
  const H = y - 12 + 28;
  return frame({ h: H, id: "opensource", glow: [0.9, 0], label: "Open source contributions: " + rows.map((p) => `${p.title} in ${p.repository.nameWithOwner} (${p.state === "MERGED" ? "merged" : "in review"})`).join("; ") + ".", body: items.join("\n") });
}

// Same look as the stack.json window on pudar.me: a terminal bar, lime keys, white values, muted JSON punctuation.
function stack(groups) {
  const size = 15.5, cw = size * 0.6, lh = 29.5, px = 28, bar = 44, maxCh = Math.floor((W - 2 * px) / cw) - 2;
  const lines = [[{ s: "{", c: C.faint }]];
  groups.forEach((g, gi) => {
    let line = [{ s: "  " }, { s: '"', c: C.faint }, { s: g.key, c: C.lime }, { s: '": [', c: C.faint }], used = 2 + g.key.length + 5;
    g.items.forEach((it, i) => {
      const end = i < g.items.length - 1 ? '",' : gi < groups.length - 1 ? '"],' : '"]';
      const unit = [{ s: '"', c: C.faint }, { s: it, c: C.text }, { s: end, c: C.faint }], len = it.length + 1 + end.length + 1;
      if (used + len > maxCh) { lines.push(line); line = [{ s: "    " }]; used = 4; }
      line.push(...unit, { s: " " }); used += len;
    });
    lines.push(line);
  });
  lines.push([{ s: "}", c: C.faint }]);
  const H = bar + 26 + lines.length * lh + 18;
  const code = lines.map((ln, i) => `<text class="in" style="animation-delay:${(0.04 * i).toFixed(2)}s" x="${px}" y="${bar + 26 + (i + 0.72) * lh}" font-family="${MONO}" font-size="${size}" xml:space="preserve">${ln.map((p) => (p.c ? `<tspan fill="${p.c}">${esc(p.s)}</tspan>` : esc(p.s))).join("")}</text>`).join("\n");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc("Stack. " + groups.map((g) => `${g.key}: ${g.items.join(", ")}`).join(". ") + ".")}">
<style>
.in{opacity:0;animation:in .6s ease-out forwards}
@keyframes in{from{opacity:0;transform:translateX(-4px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;opacity:1!important;transform:none!important}}
</style>
<clipPath id="stack-clip"><rect width="${W}" height="${H}" rx="20"/></clipPath>
<g clip-path="url(#stack-clip)">
<rect width="${W}" height="${H}" fill="#121416"/>
<rect width="${W}" height="${bar}" fill="#24272b"/><rect y="${bar}" width="${W}" height="1" fill="${C.line}"/>
<circle cx="22" cy="22" r="5.5" fill="#ff5f57"/><circle cx="41" cy="22" r="5.5" fill="#febc2e"/><circle cx="60" cy="22" r="5.5" fill="#28c840"/>
${t(82, 27, "~/pudar.me — cat stack.json", { size: 13, font: MONO, fill: "rgba(243,244,242,0.55)" })}
${code}
</g>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="19.5" fill="none" stroke="rgba(197,244,103,0.35)"/>
</svg>
`;
}

function cta(c, status) {
  const pill = monoW(status, 12) + 44;
  const body = `<g class="in">${t(32, 70, c.title, { size: 34, weight: 800, ls: -1 })}${t(33, 100, c.text, { size: 15, fill: C.muted })}</g>
<g class="in" style="animation-delay:.15s"><text x="33" y="140" font-family="${MONO}" font-size="16"><tspan fill="${C.lime}">${esc(c.email)}</tspan><tspan fill="${C.faint}">  ·  </tspan><tspan fill="${C.text}">${esc(c.site)}</tspan></text></g>
<g class="in" style="animation-delay:.3s"><rect x="${968 - pill}" y="48" width="${pill}" height="28" rx="14" fill="rgba(197,244,103,0.1)" stroke="rgba(197,244,103,0.35)"/><circle class="pulse" cx="${968 - pill + 18}" cy="62" r="4" fill="${C.lime}"/>${t(954, 66, status, { size: 12, font: MONO, fill: C.lime, anchor: "end" })}
${t(968, 140, "write to me ↗", { size: 13, font: MONO, fill: C.faint, anchor: "end" })}</g>`;
  return frame({ h: 176, id: "cta", glow: [0.1, 1], label: `${c.title} ${c.text}. Email ${c.email}, website ${c.site}.`, body, css: `.pulse{transform-origin:center;transform-box:fill-box;animation:pulse 2s ease-in-out infinite}@keyframes pulse{50%{opacity:.35;transform:scale(1.5)}}` });
}

const gh = await loadGitHub(data.login);
const files = {
  "hero.svg": hero(data.hero),
  ...Object.fromEntries(data.links.map((l) => [`${l.file}.svg`, link(l)])),
  ...Object.fromEntries(Object.entries(data.sections).map(([key, sec]) => [`section-${key}.svg`, section(key, sec)])),
  "impact.svg": impact(data.impact),
  "signal.svg": signal(gh),
  "activity.svg": activity(gh),
  "experience.svg": timeline(data.experience, "experience", data.sections.experience.title),
  ...Object.fromEntries(data.cases.map((c) => [`${c.file}.svg`, caseCard(c)])),
  ...Object.fromEntries(data.projects.map((p) => [`${p.file}.svg`, projectCard(p)])),
  "opensource.svg": openSource(gh),
  "stack.svg": stack(data.stack),
  "education.svg": timeline(data.education, "education", data.sections.education.title),
  "cta.svg": cta(data.cta, data.hero.status),
};
const keep = new Set(Object.keys(files));
for (const f of fs.readdirSync(OUT)) if (f.endsWith(".svg") && !keep.has(f)) fs.rmSync(path.join(OUT, f));
for (const [name, svg] of Object.entries(files)) fs.writeFileSync(path.join(OUT, name), svg);
// GitHub caches README images by URL, so each card link carries a hash of its content.
const readmePath = path.join(ROOT, "README.md");
const readme = fs.readFileSync(readmePath, "utf8").replace(/assets\/([\w-]+\.svg)(\?v=[0-9a-f]+)?/g, (m, name) =>
  files[name] ? `assets/${name}?v=${crypto.createHash("sha1").update(files[name]).digest("hex").slice(0, 8)}` : m);
fs.writeFileSync(readmePath, readme);
console.log(`Wrote ${keep.size} cards (${gh.calendar.totalContributions} contributions, ${gh.mergedPrs} merged PRs, ${gh.prs.length} open source PRs).`);
