import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "../..");
const ASSETS = path.join(ROOT, "assets");
const FONTS_DIR = "c:/xampp/htdocs/pudar.me/assets/fonts";
fs.mkdirSync(ASSETS, { recursive: true });

// Exact pudar.me palette & radii
const BG = "#17191c";
const BG_ALT = "#1b1e21";
const TEXT = "#f3f4f2";
const SECONDARY = "#b8bab8";
const MUTED = "#8e908f";
const DIVIDER = "#2e3237";
const ACCENT = "#c5f467";
const ACCENT_INK = "#151a08";

const SANS_DISPLAY = `"Bricolage Grotesque", "Instrument Sans", -apple-system, BlinkMacSystemFont, sans-serif`;
const SANS_BODY = `"Instrument Sans", -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif`;
const MONO = `ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, monospace`;

const b64 = (f) => fs.readFileSync(path.join(FONTS_DIR, f)).toString("base64");
const FONT_DISPLAY_CSS = `
  @font-face {
    font-family: "Bricolage Grotesque";
    font-style: normal;
    font-weight: 400 800;
    src: url("data:font/woff2;base64,${b64("bricolage-latin-ext.woff2")}") format("woff2");
  }
  @font-face {
    font-family: "Bricolage Grotesque";
    font-style: normal;
    font-weight: 400 800;
    src: url("data:font/woff2;base64,${b64("bricolage-latin.woff2")}") format("woff2");
  }
`;
const FONT_BODY_CSS = `
  @font-face {
    font-family: "Instrument Sans";
    font-style: normal;
    font-weight: 400 700;
    src: url("data:font/woff2;base64,${b64("instrument-latin-ext.woff2")}") format("woff2");
  }
  @font-face {
    font-family: "Instrument Sans";
    font-style: normal;
    font-weight: 400 700;
    src: url("data:font/woff2;base64,${b64("instrument-latin.woff2")}") format("woff2");
  }
`;

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function writeSvg(name, w, h, css, inner) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img">
  <style>${css}</style>
  ${inner}
</svg>\n`;
  fs.writeFileSync(path.join(ASSETS, name), svg, "utf8");
}

// 1. HERO (840 x 218) — iOS-inspired 14px radius + pudar.me Bricolage & Instrument fonts
writeSvg("brutal-hero.svg", 840, 218, FONT_DISPLAY_CSS + FONT_BODY_CSS, `
  <defs>
    <clipPath id="heroClip"><rect x="1" y="1" width="838" height="216" rx="14"/></clipPath>
  </defs>
  <g clip-path="url(#heroClip)">
    <rect x="1" y="1" width="838" height="216" rx="14" fill="${BG}"/>
    <!-- Top meta strip -->
    <rect x="1" y="1" width="838" height="38" fill="${BG_ALT}"/>
    <line x1="0" y1="39" x2="840" y2="39" stroke="${DIVIDER}" stroke-width="1.5"/>
    <text x="18" y="24" fill="${SECONDARY}" font-family='${MONO}' font-size="11.5" letter-spacing="1">BELGRADE, SERBIA</text>
    <line x1="505" y1="0" x2="505" y2="39" stroke="${DIVIDER}" stroke-width="1.5"/>
    <text x="592" y="24" text-anchor="middle" fill="${SECONDARY}" font-family='${MONO}' font-size="11.5" letter-spacing="1">3+ YRS · M.SC. ECE</text>
    <rect x="680" y="1" width="159" height="38" fill="${ACCENT}"/>
    <text x="759" y="24" text-anchor="middle" fill="${ACCENT_INK}" font-family='${MONO}' font-size="11.5" font-weight="700" letter-spacing="0.8">OPEN TO NEW ROLES</text>

    <!-- Display Name -->
    <text x="24" y="114" fill="${TEXT}" font-family='${SANS_DISPLAY}' font-size="54" font-weight="800" letter-spacing="-2">DUŠAN</text>
    <text x="24" y="172" fill="${TEXT}" font-family='${SANS_DISPLAY}' font-size="54" font-weight="800" letter-spacing="-2">PUDAR<tspan fill="${ACCENT}">.</tspan></text>

    <!-- Right Bio Column -->
    <line x1="448" y1="62" x2="448" y2="192" stroke="${DIVIDER}" stroke-width="1.5"/>
    <text x="470" y="84" fill="${ACCENT}" font-family='${MONO}' font-size="12" font-weight="700" letter-spacing="0.8">WEB / FRONTEND DEVELOPER</text>
    <text x="470" y="112" fill="${TEXT}" font-family='${SANS_BODY}' font-size="13.5">Production-ready web platforms in PHP, JS,</text>
    <text x="470" y="133" fill="${TEXT}" font-family='${SANS_BODY}' font-size="13.5">WordPress, TypeScript &amp; Next.js — shipping</text>
    <text x="470" y="154" fill="${TEXT}" font-family='${SANS_BODY}' font-size="13.5">clean, tested code across 300+ live pages.</text>
    <text x="470" y="182" fill="${MUTED}" font-family='${MONO}' font-size="11">PHP • JAVASCRIPT • WORDPRESS • CI/CD</text>
  </g>
  <rect x="1" y="1" width="838" height="216" rx="14" fill="none" stroke="${TEXT}" stroke-width="1.75"/>
`);

// 2. 4 LINK CELLS (204 x 44 each)
const links = [
  ["brutal-link-portfolio.svg", "PUDAR.ME"],
  ["brutal-link-linkedin.svg", "LINKEDIN"],
  ["brutal-link-x.svg", "X / @DUSANPUDAR"],
  ["brutal-link-email.svg", "DUSAN@PUDAR.ME"],
];
for (const [file, label] of links) {
  writeSvg(file, 204, 44, FONT_BODY_CSS, `
    <rect x="1" y="1" width="202" height="42" rx="11" fill="${BG_ALT}" stroke="${DIVIDER}" stroke-width="1.5"/>
    <text x="14" y="27" fill="${TEXT}" font-family='${MONO}' font-size="11.5" font-weight="700" letter-spacing="0.5">${esc(label)}</text>
    <text x="190" y="27" text-anchor="end" fill="${ACCENT}" font-family='${MONO}' font-size="14" font-weight="700">↗</text>
  `);
}

// 3. 2 WORK CARDS (414 x 176 each)
const works = [
  {
    file: "brutal-work-pudar-plus.svg",
    idx: "[01] PERSONAL FINANCE & DOCUMENTS",
    badge: "CASE STUDY ↗",
    badgeColor: ACCENT,
    title: "PUDAR+",
    l1: "Private iOS-style household app: fiscal QR",
    l2: "receipts, Apple Pay & Gmail sync, PDF viewer,",
    l3: "offline mode, 2FA & Supabase RLS.",
    tech: "NEXT.JS / TYPESCRIPT / SUPABASE / PWA",
  },
  {
    file: "brutal-work-serbtranslit.svg",
    idx: "[02] WORDPRESS PLUGIN · PHP 8.1+",
    badge: "WP.ORG ↗",
    badgeColor: ACCENT,
    title: "CYRILLAT SEO",
    l1: "Automatic ASCII SEO slug transliteration",
    l2: "(đ → dj), HTML-safe Cyrillic ↔ Latin switcher,",
    l3: "5-tab Settings dashboard & bulk tools.",
    tech: "WORDPRESS / PHP 8.1+ / SEO / 0 DEPS",
  },
];
for (const w of works) {
  writeSvg(w.file, 414, 176, FONT_DISPLAY_CSS + FONT_BODY_CSS, `
    <rect x="1" y="1" width="412" height="174" rx="14" fill="${BG}" stroke="${DIVIDER}" stroke-width="1.5"/>
    <text x="18" y="28" fill="${ACCENT}" font-family='${MONO}' font-size="11" font-weight="700" letter-spacing="0.7">${esc(w.idx)}</text>
    <text x="396" y="28" text-anchor="end" fill="${w.badgeColor}" font-family='${MONO}' font-size="10.5" font-weight="700">${esc(w.badge)}</text>
    <text x="18" y="58" fill="${TEXT}" font-family='${SANS_DISPLAY}' font-size="22" font-weight="800" letter-spacing="-0.5">${esc(w.title)}</text>
    <text x="18" y="86" fill="${SECONDARY}" font-family='${SANS_BODY}' font-size="13">${esc(w.l1)}</text>
    <text x="18" y="105" fill="${SECONDARY}" font-family='${SANS_BODY}' font-size="13">${esc(w.l2)}</text>
    <text x="18" y="124" fill="${SECONDARY}" font-family='${SANS_BODY}' font-size="13">${esc(w.l3)}</text>
    <line x1="18" y1="142" x2="396" y2="142" stroke="${DIVIDER}" stroke-width="1"/>
    <text x="18" y="160" fill="${MUTED}" font-family='${MONO}' font-size="11" letter-spacing="0.5">${esc(w.tech)}</text>
  `);
}

// 4. OPEN SOURCE INDEX ROWS (840 x 40 each)
const osRows = [
  ["brutal-os-1.svg", "A1", "serbian-slug-translit", "Bidirectional Cyrillic ↔ Latin & SEO slug npm library", "NPM ↗"],
  ["brutal-os-2.svg", "A2", "vanilla-command-palette", "Zero-dep Ctrl+K / Cmd+K command palette with fuzzy search", "NPM ↗"],
  ["brutal-os-3.svg", "A3", "vanilla-toast", "Zero-dep, accessible, CSP-safe toast notifications", "NPM ↗"],
  ["brutal-os-4.svg", "A4", "vanilla-modal", "Zero-dep, accessible, CSP-safe modal & confirm dialog", "NPM ↗"],
];
for (const [file, code, pkg, desc, cta] of osRows) {
  writeSvg(file, 840, 40, FONT_BODY_CSS, `
    <rect x="1" y="1" width="838" height="38" rx="10" fill="${BG_ALT}" stroke="${DIVIDER}" stroke-width="1.25"/>
    <text x="24" y="24" text-anchor="middle" fill="${ACCENT}" font-family='${MONO}' font-size="12" font-weight="700">${esc(code)}</text>
    <line x1="48" y1="6" x2="48" y2="34" stroke="${DIVIDER}" stroke-width="1.25"/>
    <text x="66" y="24" fill="${TEXT}" font-family='${MONO}' font-size="12.5" font-weight="700">${esc(pkg)}</text>
    <text x="292" y="24" fill="${SECONDARY}" font-family='${SANS_BODY}' font-size="12.5">${esc(desc)}</text>
    <text x="822" y="24" text-anchor="end" fill="${ACCENT}" font-family='${MONO}' font-size="11.5" font-weight="700">${esc(cta)}</text>
  `);
}

// Write README.md with live WP.org, Pudar+ case study, and npm package links
const readme = `<a href="https://pudar.me/"><img src="assets/brutal-hero.svg" width="100%" alt="Dušan Pudar — Web / Frontend Developer, Belgrade, Serbia"></a>

<p>
  <a href="https://pudar.me/"><img src="assets/brutal-link-portfolio.svg" width="24.4%" alt="Portfolio: pudar.me"></a>
  <a href="https://www.linkedin.com/in/dusanpudar/"><img src="assets/brutal-link-linkedin.svg" width="24.4%" alt="LinkedIn: /in/dusanpudar"></a>
  <a href="https://x.com/dusanpudar"><img src="assets/brutal-link-x.svg" width="24.4%" alt="X: @dusanpudar"></a>
  <a href="mailto:dusan@pudar.me"><img src="assets/brutal-link-email.svg" width="24.4%" alt="Email: dusan@pudar.me"></a>
</p>

<p>
  <a href="https://pudar.me/blog/pudar-plus/"><img src="assets/brutal-work-pudar-plus.svg" width="49.4%" alt="Pudar+ — Personal Finance & Documents App Case Study"></a>
  <a href="https://wordpress.org/plugins/cyrillat-seo/"><img src="assets/brutal-work-serbtranslit.svg" width="49.4%" alt="CyrilLat SEO — WordPress.org Plugin"></a>
</p>

<a href="https://www.npmjs.com/package/@dusanpudar/serbian-slug-translit"><img src="assets/brutal-os-1.svg" width="100%" alt="@dusanpudar/serbian-slug-translit on npm"></a>
<a href="https://www.npmjs.com/package/@dusanpudar/vanilla-command-palette"><img src="assets/brutal-os-2.svg" width="100%" alt="@dusanpudar/vanilla-command-palette on npm"></a>
<a href="https://www.npmjs.com/package/@dusanpudar/vanilla-toast"><img src="assets/brutal-os-3.svg" width="100%" alt="@dusanpudar/vanilla-toast on npm"></a>
<a href="https://www.npmjs.com/package/@dusanpudar/vanilla-modal"><img src="assets/brutal-os-4.svg" width="100%" alt="@dusanpudar/vanilla-modal on npm"></a>

<sub>
  <strong>Demos &amp; Repos:</strong>
  <a href="https://pudar.me/serbian-slug-translit/">serbian-slug-translit</a> (<a href="https://github.com/dusanpudar/serbian-slug-translit">GitHub</a>) ·
  <a href="https://pudar.me/vanilla-command-palette/">vanilla-command-palette</a> (<a href="https://github.com/dusanpudar/vanilla-command-palette">GitHub</a>) ·
  <a href="https://pudar.me/vanilla-toast/">vanilla-toast</a> (<a href="https://github.com/dusanpudar/vanilla-toast">GitHub</a>) ·
  <a href="https://pudar.me/vanilla-modal/">vanilla-modal</a> (<a href="https://github.com/dusanpudar/vanilla-modal">GitHub</a>) ·
  <a href="https://github.com/dusanpudar/wp-serbian-translit-seo">CyrilLat SEO</a> (<a href="https://pudar.me/blog/cyrillat-seo/">Case Study</a>)
</sub>
`;

fs.writeFileSync(path.join(ROOT, "README.md"), readme, "utf8");
console.log("Generated iOS-polished pudar.me Brutalist SVGs with embedded fonts");
