import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "../..");
const ASSETS = path.join(ROOT, "assets");
fs.mkdirSync(ASSETS, { recursive: true });

const BG = "#0b101b";
const BORDER = "#1e293b";
const WHITE = "#f8fafc";
const MUTED = "#94a3b8";
const CYAN = "#38bdf8";
const EMERALD = "#10b981";
const SANS = `-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif`;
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

// 1. ISOMETRIC HERO (840 x 300)
writeSvg("iso-hero.svg", 840, 300, `
  <defs>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0b101b"/>
      <stop offset="100%" stop-color="#0d1117"/>
    </linearGradient>
    <linearGradient id="deskTop" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1e293b"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
    <linearGradient id="screenGlow" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0ea5e9" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#10b981" stop-opacity="0.06"/>
    </linearGradient>
    <linearGradient id="cubeTop" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#38bdf8"/>
      <stop offset="100%" stop-color="#0284c7"/>
    </linearGradient>
  </defs>

  <rect x="1" y="1" width="838" height="298" fill="url(#bgGrad)" stroke="${BORDER}" stroke-width="1.5"/>

  <g stroke="${BORDER}" stroke-width="0.8" opacity="0.6">
    <path d="M0 70 L840 238 M0 130 L840 298 M0 10 L840 178 M150 0 L840 138"/>
    <path d="M840 70 L0 238 M840 130 L0 298 M840 10 L0 178 M690 0 L0 138"/>
  </g>

  <text x="38" y="64" fill="${CYAN}" font-family='${MONO}' font-size="12" font-weight="700" letter-spacing="2">DUSAN PUDAR // BELGRADE</text>
  <text x="38" y="110" fill="${WHITE}" font-family='${SANS}' font-size="36" font-weight="800" letter-spacing="-1">Web &amp; Frontend</text>
  <text x="38" y="150" fill="${WHITE}" font-family='${SANS}' font-size="36" font-weight="800" letter-spacing="-1">Engineering.</text>
  <text x="38" y="186" fill="${MUTED}" font-family='${SANS}' font-size="14">Multilingual platforms · WordPress &amp; PHP 8.1+</text>
  <text x="38" y="208" fill="${MUTED}" font-family='${SANS}' font-size="14">Zero-dependency JS/TS · 100/100 Performance</text>
  <text x="38" y="248" fill="${CYAN}" font-family='${MONO}' font-size="11.5" letter-spacing="1">MASTER OF ECE · OPEN SOURCE · PUDAR.ME ↗</text>

  <!-- RIGHT: ISOMETRIC 3D WORKSPACE SCENE -->
  <g transform="translate(475, 28)">
    <polygon points="155,235 305,165 155,95 5,165" fill="#020617" opacity="0.8"/>
    <polygon points="155,215 295,150 155,85 15,150" fill="url(#deskTop)" stroke="#334155" stroke-width="1.4"/>
    <polygon points="15,150 155,215 155,227 15,162" fill="#0f172a" stroke="#334155" stroke-width="1.2"/>
    <polygon points="295,150 155,215 155,227 295,162" fill="#1e293b" stroke="#334155" stroke-width="1.2"/>

    <line x1="35" y1="170" x2="35" y2="232" stroke="#334155" stroke-width="4"/>
    <line x1="155" y1="227" x2="155" y2="256" stroke="#475569" stroke-width="4"/>
    <line x1="275" y1="170" x2="275" y2="232" stroke="#334155" stroke-width="4"/>

    <polygon points="150,145 170,136 170,156 150,165" fill="#475569"/>
    <polygon points="135,162 175,144 190,151 150,169" fill="#334155"/>
    <polygon points="95,62 215,6 215,112 95,168" fill="#090d16" stroke="${CYAN}" stroke-width="1.6"/>
    <polygon points="101,67 209,17 209,107 101,157" fill="url(#screenGlow)"/>

    <g stroke-width="2.5" stroke-linecap="round">
      <line x1="110" y1="78" x2="145" y2="62" stroke="#38bdf8"/>
      <line x1="110" y1="90" x2="180" y2="57" stroke="#10b981"/>
      <line x1="118" y1="100" x2="170" y2="75" stroke="#a78bfa"/>
      <line x1="118" y1="112" x2="195" y2="76" stroke="#64748b"/>
      <line x1="110" y1="126" x2="160" y2="103" stroke="#f59e0b"/>
      <line x1="110" y1="138" x2="185" y2="103" stroke="#38bdf8"/>
    </g>

    <polygon points="118,176 178,148 202,159 142,187" fill="#1e293b" stroke="#475569" stroke-width="1"/>
    <polygon points="124,177 176,153 194,161 142,185" fill="#0f172a"/>

    <ellipse cx="222" cy="148" rx="9" ry="5" fill="#f59e0b"/>
    <path d="M213,148 L213,162 A9,5 0 0,0 231,162 L231,148" fill="#d97706"/>
    <path d="M219,138 Q216,130 222,124" fill="none" stroke="#94a3b8" stroke-width="1.2" opacity="0.6"/>
    <path d="M226,136 Q229,128 224,122" fill="none" stroke="#94a3b8" stroke-width="1.2" opacity="0.5"/>

    <g transform="translate(242, 24)">
      <polygon points="24,0 48,12 24,24 0,12" fill="url(#cubeTop)"/>
      <polygon points="0,12 24,24 24,48 0,36" fill="#0369a1"/>
      <polygon points="48,12 24,24 24,48 48,36" fill="#0c4a6e"/>
    </g>
    <g transform="translate(36, 42)">
      <polygon points="18,0 36,9 18,18 0,9" fill="#34d399"/>
      <polygon points="0,9 18,18 18,36 0,27" fill="#059669"/>
      <polygon points="36,9 18,18 18,36 36,27" fill="#065f46"/>
    </g>
    <g transform="translate(262, 92)">
      <polygon points="14,0 28,7 14,14 0,7" fill="#a78bfa"/>
      <polygon points="0,7 14,14 14,28 0,21" fill="#7c3aed"/>
      <polygon points="28,7 14,14 14,28 28,21" fill="#4c1d95"/>
    </g>
  </g>
`);

// 2. 4 LINK CELLS (204 x 42 each)
const links = [
  ["iso-link-portfolio.svg", "pudar.me"],
  ["iso-link-linkedin.svg", "LinkedIn"],
  ["iso-link-x.svg", "X / @dusanpudar"],
  ["iso-link-email.svg", "dusan@pudar.me"],
];
for (const [file, label] of links) {
  writeSvg(file, 204, 42, `
    <rect x="1" y="1" width="202" height="40" fill="${BG}" stroke="${BORDER}" stroke-width="1.5"/>
    <text x="14" y="25" fill="${WHITE}" font-family='${MONO}' font-size="12" font-weight="600">${esc(label)}</text>
    <text x="190" y="25" text-anchor="end" fill="${CYAN}" font-family='${MONO}' font-size="13" font-weight="700">↗</text>
  `);
}

// 3. 2 WORK CARDS (414 x 162 each)
const works = [
  {
    file: "iso-work-pudar-plus.svg",
    idx: "01 · FEATURED PWA",
    title: "Pudar+",
    l1: "iOS-style household finance & documents app",
    l2: "with fiscal QR, Apple Pay, Gmail sync, 2FA",
    l3: "and Supabase RLS.",
    tech: "Next.js  ·  Supabase  ·  Edge  ·  PWA",
  },
  {
    file: "iso-work-serbtranslit.svg",
    idx: "02 · WORDPRESS.ORG",
    title: "SerbTranslit SEO",
    l1: "Zero-dependency plugin (PHP 8.1+) for Serbian",
    l2: "Cyrillic ↔ Latin transliteration & clean",
    l3: "ASCII SEO slugs (đ → dj).",
    tech: "PHP 8.1+  ·  WordPress  ·  WP-CLI",
  },
];
for (const w of works) {
  writeSvg(w.file, 414, 162, `
    <rect x="1" y="1" width="412" height="160" fill="${BG}" stroke="${BORDER}" stroke-width="1.5"/>
    <text x="18" y="26" fill="${CYAN}" font-family='${MONO}' font-size="11" font-weight="700" letter-spacing="0.8">${esc(w.idx)}</text>
    <text x="396" y="26" text-anchor="end" fill="${MUTED}" font-family='${MONO}' font-size="12">↗</text>
    <text x="18" y="54" fill="${WHITE}" font-family='${SANS}' font-size="19" font-weight="700">${esc(w.title)}</text>
    <text x="18" y="79" fill="${MUTED}" font-family='${SANS}' font-size="12.5">${esc(w.l1)}</text>
    <text x="18" y="97" fill="${MUTED}" font-family='${SANS}' font-size="12.5">${esc(w.l2)}</text>
    <text x="18" y="115" fill="${MUTED}" font-family='${SANS}' font-size="12.5">${esc(w.l3)}</text>
    <line x1="18" y1="131" x2="396" y2="131" stroke="${BORDER}" stroke-width="1"/>
    <text x="18" y="149" fill="#cbd5e1" font-family='${MONO}' font-size="11">${esc(w.tech)}</text>
  `);
}

// 4. OPEN SOURCE ROWS (840 x 38 each)
const osRows = [
  ["iso-os-1.svg", "01", "serbian-slug-translit", "Bidirectional Cyrillic ↔ Latin npm library", "npm ↗"],
  ["iso-os-2.svg", "02", "vanilla-command-palette", "Zero-dep Ctrl+K / Cmd+K command menu", "repo ↗"],
  ["iso-os-3.svg", "03", "vanilla-toast", "Zero-dep CSP-safe toast notifications", "repo ↗"],
  ["iso-os-4.svg", "04", "vanilla-modal", "Zero-dep accessible modal & confirm dialog", "repo ↗"],
];
for (const [file, code, pkg, desc, cta] of osRows) {
  writeSvg(file, 840, 38, `
    <rect x="1" y="1" width="838" height="36" fill="${BG}" stroke="${BORDER}" stroke-width="1.2"/>
    <text x="22" y="23" text-anchor="middle" fill="${CYAN}" font-family='${MONO}' font-size="11.5" font-weight="700">${esc(code)}</text>
    <line x1="46" y1="0" x2="46" y2="38" stroke="${BORDER}" stroke-width="1"/>
    <text x="64" y="23" fill="${WHITE}" font-family='${MONO}' font-size="12" font-weight="700">${esc(pkg)}</text>
    <text x="290" y="23" fill="${MUTED}" font-family='${SANS}' font-size="12.5">${esc(desc)}</text>
    <text x="822" y="23" text-anchor="end" fill="${CYAN}" font-family='${MONO}' font-size="11.5" font-weight="600">${esc(cta)}</text>
  `);
}

// 5. SNAKE HEADER (840 x 34)
writeSvg("iso-snake-header.svg", 840, 34, `
  <rect x="1" y="1" width="838" height="32" fill="${BG}" stroke="${BORDER}" stroke-width="1.5"/>
  <text x="16" y="21" fill="${CYAN}" font-family='${MONO}' font-size="11" font-weight="700" letter-spacing="1">CONTRIBUTION ACTIVITY</text>
  <text x="824" y="21" text-anchor="end" fill="${EMERALD}" font-family='${MONO}' font-size="11" font-weight="600">live snake.svg</text>
`);

const readme = `<a href="https://pudar.me/"><img src="assets/iso-hero.svg" width="100%" alt="Dušan Pudar — Web & Frontend Engineering, Isometric 3D"></a>

<p>
  <a href="https://pudar.me/"><img src="assets/iso-link-portfolio.svg" width="24.4%" alt="Portfolio: pudar.me"></a>
  <a href="https://www.linkedin.com/in/dusanpudar/"><img src="assets/iso-link-linkedin.svg" width="24.4%" alt="LinkedIn: /in/dusanpudar"></a>
  <a href="https://x.com/dusanpudar"><img src="assets/iso-link-x.svg" width="24.4%" alt="X: @dusanpudar"></a>
  <a href="mailto:dusan@pudar.me"><img src="assets/iso-link-email.svg" width="24.4%" alt="Email: dusan@pudar.me"></a>
</p>

<p>
  <a href="https://pudar.me/#projects"><img src="assets/iso-work-pudar-plus.svg" width="49.4%" alt="Pudar+ — Featured PWA"></a>
  <a href="https://github.com/dusanpudar/wp-serbian-translit-seo"><img src="assets/iso-work-serbtranslit.svg" width="49.4%" alt="SerbTranslit SEO — WordPress plugin"></a>
</p>

<a href="https://github.com/dusanpudar/serbian-slug-translit"><img src="assets/iso-os-1.svg" width="100%" alt="serbian-slug-translit"></a>
<a href="https://github.com/dusanpudar/vanilla-command-palette"><img src="assets/iso-os-2.svg" width="100%" alt="vanilla-command-palette"></a>
<a href="https://github.com/dusanpudar/vanilla-toast"><img src="assets/iso-os-3.svg" width="100%" alt="vanilla-toast"></a>
<a href="https://github.com/dusanpudar/vanilla-modal"><img src="assets/iso-os-4.svg" width="100%" alt="vanilla-modal"></a>

<br>

<img src="assets/iso-snake-header.svg" width="100%" alt="Contribution Activity">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="dist/github-contribution-grid-snake-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="dist/github-contribution-grid-snake.svg" />
  <img alt="GitHub contribution grid snake animation" src="dist/github-contribution-grid-snake-dark.svg" width="100%" />
</picture>
`;

fs.writeFileSync(path.join(ROOT, "README.md"), readme, "utf8");
console.log("Generated Isometric 3D SVGs and README.md");
