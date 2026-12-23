import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "../..");
const ASSETS = path.join(ROOT, "assets");
fs.mkdirSync(ASSETS, { recursive: true });

const BG = "#09090b";
const WHITE = "#f4f4f0";
const MUTED = "#a1a1aa";
const BODY = "#d4d4d8";
const LINE = "#27272a";
const ORANGE = "#ff4d00";
const SANS = `"Helvetica Neue", Helvetica, Arial, sans-serif`;
const MONO = `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function writeSvg(name, w, h, inner) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img">
  ${inner}
</svg>\n`;
  fs.writeFileSync(path.join(ASSETS, name), svg, "utf8");
}

// 1. HERO (840 x 214)
writeSvg("brutal-hero.svg", 840, 214, `
  <rect x="1" y="1" width="838" height="212" fill="${BG}" stroke="${WHITE}" stroke-width="2" shape-rendering="crispEdges"/>
  <!-- Top meta strip -->
  <line x1="0" y1="36" x2="840" y2="36" stroke="${WHITE}" stroke-width="2" shape-rendering="crispEdges"/>
  <text x="16" y="23" fill="${BODY}" font-family='${MONO}' font-size="11.5" letter-spacing="1.2">BELGRADE, RS · 44.81°N 20.46°E</text>
  <line x1="560" y1="0" x2="560" y2="36" stroke="${WHITE}" stroke-width="2" shape-rendering="crispEdges"/>
  <text x="630" y="23" text-anchor="middle" fill="${BODY}" font-family='${MONO}' font-size="11.5" letter-spacing="1.2">MASTER OF ECE</text>
  <rect x="700" y="2" width="138" height="33" fill="${ORANGE}"/>
  <text x="769" y="23" text-anchor="middle" fill="${BG}" font-family='${MONO}' font-size="11.5" font-weight="700" letter-spacing="1.2">AVAILABLE</text>

  <!-- Giant Swiss Name -->
  <text x="24" y="112" fill="${WHITE}" font-family='${SANS}' font-size="56" font-weight="900" letter-spacing="-2.5">DUŠAN</text>
  <text x="24" y="172" fill="${WHITE}" font-family='${SANS}' font-size="56" font-weight="900" letter-spacing="-2.5">PUDAR<tspan fill="${ORANGE}">.</tspan></text>

  <!-- Right Bio Column -->
  <line x1="470" y1="62" x2="470" y2="188" stroke="${LINE}" stroke-width="2" shape-rendering="crispEdges"/>
  <text x="492" y="88" fill="#ffffff" font-family='${MONO}' font-size="12" font-weight="700" letter-spacing="1">WEB / FRONTEND DEVELOPER</text>
  <text x="492" y="116" fill="${BODY}" font-family='${SANS}' font-size="14">Multilingual production platforms,</text>
  <text x="492" y="138" fill="${BODY}" font-family='${SANS}' font-size="14">zero-dependency WordPress &amp; JS tools,</text>
  <text x="492" y="160" fill="${BODY}" font-family='${SANS}' font-size="14">and 100/100 performance systems.</text>
`);

// 2. 4 LINK CELLS (204 x 44 each)
const links = [
  ["brutal-link-portfolio.svg", "PUDAR.ME"],
  ["brutal-link-linkedin.svg", "LINKEDIN"],
  ["brutal-link-x.svg", "X / TWITTER"],
  ["brutal-link-email.svg", "EMAIL"],
];
for (const [file, label] of links) {
  writeSvg(file, 204, 44, `
    <rect x="1" y="1" width="202" height="42" fill="${BG}" stroke="${WHITE}" stroke-width="2" shape-rendering="crispEdges"/>
    <text x="16" y="27" fill="${WHITE}" font-family='${MONO}' font-size="12.5" font-weight="700" letter-spacing="0.8">${esc(label)}</text>
    <text x="188" y="27" text-anchor="end" fill="${ORANGE}" font-family='${MONO}' font-size="14" font-weight="700">↗</text>
  `);
}

// 3. 2 WORK CARDS (414 x 162 each)
const works = [
  {
    file: "brutal-work-pudar-plus.svg",
    idx: "[01] PERSONAL PRODUCT",
    title: "PUDAR+",
    l1: "Installable iOS-style household finance &",
    l2: "documents PWA. Fiscal QR, Apple Pay, Gmail",
    l3: "sync, 2FA & Supabase RLS.",
    tech: "NEXT.JS / SUPABASE / EDGE / PWA",
  },
  {
    file: "brutal-work-serbtranslit.svg",
    idx: "[02] WORDPRESS.ORG",
    title: "SERBTRANSLIT SEO",
    l1: "Zero-dependency plugin (PHP 8.1+) for",
    l2: "Serbian Cyrillic ↔ Latin transliteration &",
    l3: "clean ASCII SEO slugs (đ → dj).",
    tech: "PHP 8.1+ / WORDPRESS / WP-CLI",
  },
];
for (const w of works) {
  writeSvg(w.file, 414, 168, `
    <rect x="1" y="1" width="412" height="166" fill="${BG}" stroke="${WHITE}" stroke-width="2" shape-rendering="crispEdges"/>
    <text x="18" y="28" fill="${ORANGE}" font-family='${MONO}' font-size="11.5" font-weight="700" letter-spacing="0.8">${esc(w.idx)}</text>
    <text x="396" y="28" text-anchor="end" fill="${MUTED}" font-family='${MONO}' font-size="12" font-weight="700">↗</text>
    <text x="18" y="58" fill="${WHITE}" font-family='${SANS}' font-size="22" font-weight="800" letter-spacing="-0.5">${esc(w.title)}</text>
    <text x="18" y="84" fill="${MUTED}" font-family='${SANS}' font-size="13">${esc(w.l1)}</text>
    <text x="18" y="102" fill="${MUTED}" font-family='${SANS}' font-size="13">${esc(w.l2)}</text>
    <text x="18" y="120" fill="${MUTED}" font-family='${SANS}' font-size="13">${esc(w.l3)}</text>
    <line x1="18" y1="136" x2="396" y2="136" stroke="${LINE}" stroke-width="1" shape-rendering="crispEdges"/>
    <text x="18" y="154" fill="${BODY}" font-family='${MONO}' font-size="11" letter-spacing="0.6">${esc(w.tech)}</text>
  `);
}

// 4. OPEN SOURCE INDEX ROWS (840 x 40 each)
const osRows = [
  ["brutal-os-1.svg", "A1", "serbian-slug-translit", "Bidirectional Cyrillic ↔ Latin npm library", "NPM ↗"],
  ["brutal-os-2.svg", "A2", "vanilla-command-palette", "Zero-dep Ctrl+K / Cmd+K command menu", "REPO ↗"],
  ["brutal-os-3.svg", "A3", "vanilla-toast", "Zero-dep CSP-safe toast notifications", "REPO ↗"],
  ["brutal-os-4.svg", "A4", "vanilla-modal", "Zero-dep accessible modal & confirm dialog", "REPO ↗"],
];
for (const [file, code, pkg, desc, cta] of osRows) {
  writeSvg(file, 840, 40, `
    <rect x="1" y="1" width="838" height="38" fill="${BG}" stroke="${WHITE}" stroke-width="1.5" shape-rendering="crispEdges"/>
    <text x="22" y="24" text-anchor="middle" fill="${ORANGE}" font-family='${MONO}' font-size="12" font-weight="700">${esc(code)}</text>
    <line x1="46" y1="0" x2="46" y2="40" stroke="${LINE}" stroke-width="1.5" shape-rendering="crispEdges"/>
    <text x="64" y="24" fill="${WHITE}" font-family='${MONO}' font-size="12.5" font-weight="700">${esc(pkg)}</text>
    <text x="290" y="24" fill="${MUTED}" font-family='${SANS}' font-size="12.5">${esc(desc)}</text>
    <text x="822" y="24" text-anchor="end" fill="${WHITE}" font-family='${MONO}' font-size="11.5" font-weight="700">${esc(cta)}</text>
  `);
}

// 5. SNAKE HEADER (840 x 34)
writeSvg("brutal-snake-header.svg", 840, 34, `
  <rect x="1" y="1" width="838" height="32" fill="${BG}" stroke="${WHITE}" stroke-width="2" shape-rendering="crispEdges"/>
  <text x="16" y="21" fill="${MUTED}" font-family='${MONO}' font-size="11.5" letter-spacing="0.8">CONTRIBUTION MATRIX // LIVE</text>
  <text x="824" y="21" text-anchor="end" fill="${ORANGE}" font-family='${MONO}' font-size="11.5" font-weight="700" letter-spacing="0.8">SNAKE.SVG</text>
`);

// Write README.md
const readme = `<a href="https://pudar.me/"><img src="assets/brutal-hero.svg" width="100%" alt="Dušan Pudar — Web / Frontend Developer, Belgrade, Serbia"></a>

<p>
  <a href="https://pudar.me/"><img src="assets/brutal-link-portfolio.svg" width="24.4%" alt="Portfolio: pudar.me"></a>
  <a href="https://www.linkedin.com/in/dusanpudar/"><img src="assets/brutal-link-linkedin.svg" width="24.4%" alt="LinkedIn: /in/dusanpudar"></a>
  <a href="https://x.com/dusanpudar"><img src="assets/brutal-link-x.svg" width="24.4%" alt="X: @dusanpudar"></a>
  <a href="mailto:dusan@pudar.me"><img src="assets/brutal-link-email.svg" width="24.4%" alt="Email: dusan@pudar.me"></a>
</p>

<p>
  <a href="https://pudar.me/#projects"><img src="assets/brutal-work-pudar-plus.svg" width="49.4%" alt="Pudar+ — Household finance & documents PWA"></a>
  <a href="https://github.com/dusanpudar/wp-serbian-translit-seo"><img src="assets/brutal-work-serbtranslit.svg" width="49.4%" alt="SerbTranslit SEO — WordPress plugin"></a>
</p>

<a href="https://github.com/dusanpudar/serbian-slug-translit"><img src="assets/brutal-os-1.svg" width="100%" alt="serbian-slug-translit"></a>
<a href="https://github.com/dusanpudar/vanilla-command-palette"><img src="assets/brutal-os-2.svg" width="100%" alt="vanilla-command-palette"></a>
<a href="https://github.com/dusanpudar/vanilla-toast"><img src="assets/brutal-os-3.svg" width="100%" alt="vanilla-toast"></a>
<a href="https://github.com/dusanpudar/vanilla-modal"><img src="assets/brutal-os-4.svg" width="100%" alt="vanilla-modal"></a>

<br>

<img src="assets/brutal-snake-header.svg" width="100%" alt="Contribution Matrix">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="dist/github-contribution-grid-snake-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="dist/github-contribution-grid-snake.svg" />
  <img alt="GitHub contribution grid snake animation" src="dist/github-contribution-grid-snake-dark.svg" width="100%" />
</picture>
`;

fs.writeFileSync(path.join(ROOT, "README.md"), readme, "utf8");
console.log("Generated Brutalist SVGs and README.md");
