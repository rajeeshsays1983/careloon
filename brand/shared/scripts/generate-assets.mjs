/**
 * CARELUNE identity asset generator
 * ---------------------------------
 * Generates the Option A / Option B logo family, app icons, favicon,
 * concept explorers, typography specimens and application mockups.
 *
 * Run from anywhere: node brand/shared/scripts/generate-assets.mjs
 * Requires: sharp (already present in the project), local Sora/Fraunces/Manrope
 * fonts for best application rendering.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const BRAND = path.join(ROOT, "brand");
const PUBLIC = path.join(ROOT, "public");
const W = JSON.parse(fs.readFileSync(path.join(BRAND, "shared/assets/wordmarks.json"), "utf8"));

const A = {
  ink: "#071B33",
  navy: "#0B2545",
  navy800: "#133B63",
  tealStrong: "#0B6F68",
  teal: "#0D7F76",
  aqua: "#12B5A5",
  aquaLight: "#5EE6D8",
  aquaSoft: "#DDF8F4",
  mist: "#F1F7F6",
  white: "#FFFFFF",
  muted: "#5B6B7C",
  border: "#D6E3E1",
  success: "#187A55",
  warning: "#8A5A00",
  danger: "#B42318",
};

const B = {
  forest: "#1F4D3A",
  forestDeep: "#173D2E",
  sage: "#8FAF9B",
  ivory: "#FFFDF8",
  ochre: "#C98A4B",
  bark: "#3F2F25",
  moss: "#557A65",
  mist: "#F3F0E8",
  white: "#FFFFFF",
  muted: "#667267",
  border: "#DED8CA",
  clay: "#B4563A",
};

const FONT = {
  aDisplay: "Sora, 'DejaVu Sans', sans-serif",
  aUi: "Manrope, 'DejaVu Sans', sans-serif",
  bDisplay: "Fraunces, 'DejaVu Serif', serif",
  bUi: "Manrope, 'DejaVu Sans', sans-serif",
};

function ensure(dir) {
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}
function esc(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
function svg(width, height, body, background = null) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${
    background ? `<rect width="${width}" height="${height}" fill="${background}"/>` : ""
  }${body}</svg>`;
}
function text(x, y, size, fill, content, options = {}) {
  const {
    family = FONT.aUi,
    weight = 500,
    anchor = "start",
    spacing = 0,
    opacity = 1,
    style = "",
    letter = "",
  } = options;
  return `<text x="${x}" y="${y}" font-family="${family}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" letter-spacing="${letter || spacing}" opacity="${opacity}" ${style}>${esc(content)}</text>`;
}
function rule(x, y, w, color, opacity = 0.18, h = 1) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}" opacity="${opacity}"/>`;
}
function word(key, x, y, size, fill, opacity = 1) {
  return `<g transform="translate(${x} ${y}) scale(${size / 100})" opacity="${opacity}"><path d="${W[key].d}" fill="${fill}"/></g>`;
}
function markA(primary, accent) {
  return `<path fill="${primary}" fill-rule="evenodd" d="M28 6a26 26 0 1 0 0 52 26 26 0 0 0 0-52Zm10 6a20 20 0 1 1 0 40 20 20 0 0 1 0-40Z"/><circle cx="49" cy="32" r="5.6" fill="${accent}"/>`;
}
function markB(forest, sage, ochre) {
  return `<g fill="none" stroke-linecap="round"><path d="M38.6 12.6a18.3 18.3 0 1 0 11.7 28.7" stroke="${forest}" stroke-width="5.4"/><path d="M25.4 51.4a18.3 18.3 0 1 0-11.7-28.7" stroke="${sage}" stroke-width="5.4"/></g><circle cx="32" cy="32" r="4.7" fill="${ochre}"/>`;
}

function logoColors(option, theme) {
  if (option === "a") {
    if (theme === "color") return { primary: A.navy, accent: A.aqua, word: A.ink, desc: A.teal };
    if (theme === "reversed") return { primary: A.white, accent: A.aquaLight, word: A.white, desc: A.aquaLight };
    if (theme === "white") return { primary: A.white, accent: A.white, word: A.white, desc: A.white };
    if (theme === "mono") return { primary: A.ink, accent: A.ink, word: A.ink, desc: A.ink };
    return { primary: A.white, accent: A.white, word: A.white, desc: A.white };
  }
  if (theme === "color") return { primary: B.forest, accent: B.ochre, word: B.forest, desc: B.moss };
  if (theme === "reversed") return { primary: B.ivory, accent: B.ochre, word: B.ivory, desc: B.sage };
  if (theme === "white") return { primary: B.ivory, accent: B.ivory, word: B.ivory, desc: B.ivory };
  if (theme === "mono") return { primary: B.bark, accent: B.bark, word: B.bark, desc: B.bark };
  return { primary: B.ivory, accent: B.ivory, word: B.ivory, desc: B.ivory };
}

function lockupGroup(option, layout, theme, tagline = false) {
  const c = logoColors(option, theme);
  if (option === "a") {
    if (layout === "horizontal") {
      return `<g>
        <g transform="translate(16 52) scale(2.4)">${markA(c.primary, c.accent)}</g>
        ${word("a_word", 196, 150, 108, c.word)}
        ${word("a_health", 199, 194, 27, c.desc)}
        ${tagline ? text(199, 232, 15, c.desc, "CARE CONTINUES", { family: FONT.aUi, weight: 600, spacing: 4.2 }) : ""}
      </g>`;
    }
    return `<g>
      <g transform="translate(207 34) scale(2.9)">${markA(c.primary, c.accent)}</g>
      ${word("a_word", 52, 320, 78, c.word)}
      ${word("a_health", 231, 354, 23, c.desc)}
      ${tagline ? text(300, 392, 13, c.desc, "CARE CONTINUES", { family: FONT.aUi, weight: 600, spacing: 3.7, anchor: "middle" }) : ""}
    </g>`;
  }
  if (layout === "horizontal") {
    return `<g>
      <g transform="translate(16 52) scale(2.4)">${markB(c.primary, theme === "white" || theme === "mono" ? c.primary : theme === "reversed" ? B.sage : B.sage, theme === "white" || theme === "mono" ? c.primary : B.ochre)}</g>
      ${word("b_word", 200, 154, 144, c.word)}
      ${word("b_health", 205, 196, 24, c.desc)}
      ${tagline ? text(205, 232, 14, c.desc, "CARE CONTINUES", { family: FONT.bUi, weight: 600, spacing: 3.6 }) : ""}
    </g>`;
  }
  return `<g>
    <g transform="translate(217 34) scale(2.9)">${markB(c.primary, theme === "white" || theme === "mono" ? c.primary : theme === "reversed" ? B.sage : B.sage, theme === "white" || theme === "mono" ? c.primary : B.ochre)}</g>
    ${word("b_word", 95, 330, 110, c.word)}
    ${word("b_health", 248, 366, 21, c.desc)}
    ${tagline ? text(310, 404, 12, c.desc, "CARE CONTINUES", { family: FONT.bUi, weight: 600, spacing: 3.2, anchor: "middle" }) : ""}
  </g>`;
}

function logoAsset(option, layout, theme, tagline = false) {
  if (layout === "horizontal") return svg(1120, 260, lockupGroup(option, "horizontal", theme, tagline));
  if (layout === "vertical") return svg(option === "a" ? 600 : 620, 480, lockupGroup(option, "vertical", theme, tagline));
  if (layout === "wordmark") {
    return option === "a"
      ? svg(720, 100, word("a_word", 0, 78, 100, logoColors("a", theme).word))
      : svg(440, 100, word("b_word", 0, 82, 100, logoColors("b", theme).word));
  }
  return svg(64, 64, option === "a" ? markA(logoColors("a", theme).primary, logoColors("a", theme).accent) : markB(logoColors("b", theme).primary, theme === "white" || theme === "mono" ? logoColors("b", theme).primary : B.sage, theme === "white" || theme === "mono" ? logoColors("b", theme).primary : B.ochre));
}

async function writeAsset(dir, name, content, pngWidths = []) {
  const svgPath = path.join(dir, `${name}.svg`);
  fs.writeFileSync(svgPath, content);
  for (const width of pngWidths) {
    const pngPath = path.join(dir, `${name}-${width}.png`);
    await sharp(Buffer.from(content), { density: 240 }).resize({ width, fit: "inside" }).png().toFile(pngPath);
  }
  return svgPath;
}

function appIcon(option, maskable = false) {
  const size = 512;
  const inset = maskable ? 0.22 : 0.12;
  const markSize = maskable ? 300 : 360;
  const x = (size - markSize) / 2;
  const y = (size - markSize) / 2;
  const radius = maskable ? 0 : 112;
  if (option === "a") {
    return svg(
      size,
      size,
      `<rect width="${size}" height="${size}" rx="${radius}" fill="${A.navy}"/><g transform="translate(${x} ${y}) scale(${markSize / 64})">${markA(A.white, A.aquaLight)}</g>`,
    );
  }
  return svg(
    size,
    size,
    `<rect width="${size}" height="${size}" rx="${radius}" fill="${B.forest}"/><g transform="translate(${x} ${y}) scale(${markSize / 64})">${markB(B.ivory, B.sage, B.ochre)}</g>`,
  );
}

function favicon(option) {
  const size = 64;
  if (option === "a") {
    return svg(size, size, `<rect width="64" height="64" rx="14" fill="${A.navy}"/><g transform="translate(4 4) scale(0.875)">${markA(A.white, A.aquaLight)}</g>`);
  }
  return svg(size, size, `<rect width="64" height="64" rx="14" fill="${B.forest}"/><g transform="translate(4 4) scale(0.875)">${markB(B.ivory, B.sage, B.ochre)}</g>`);
}

async function makeIco(option, outPath) {
  const sizes = [16, 32, 48];
  const pngs = [];
  const base = favicon(option);
  for (const size of sizes) {
    pngs.push(await sharp(Buffer.from(base), { density: 300 }).resize(size, size).png().toBuffer());
  }
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  const entries = [];
  let offset = 6 + 16 * pngs.length;
  for (let i = 0; i < pngs.length; i++) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(sizes[i] >= 256 ? 0 : sizes[i], 0);
    entry.writeUInt8(sizes[i] >= 256 ? 0 : sizes[i], 1);
    entry.writeUInt8(0, 2);
    entry.writeUInt8(0, 3);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(pngs[i].length, 8);
    entry.writeUInt32LE(offset, 12);
    entries.push(entry);
    offset += pngs[i].length;
  }
  fs.writeFileSync(outPath, Buffer.concat([header, ...entries, ...pngs]));
}

function conceptSheet(option) {
  const isA = option === "a";
  const primary = isA ? A.navy : B.forest;
  const accent = isA ? A.aqua : B.ochre;
  const bg = isA ? "#F8FBFA" : "#FBF8F1";
  const card = "#FFFFFF";
  const label = isA ? A.muted : B.muted;
  const marks = isA
    ? [
        [`A1`, "Continuum C", markA(A.navy, A.aqua), "Final direction"],
        ["A2", "Open orbit", `<g fill="none" stroke-linecap="round"><path d="M50.5 15.5A24 24 0 1 0 52 44" stroke="${A.navy}" stroke-width="6"/><path d="M44 47.5A14 14 0 1 1 40 18" stroke="${A.aqua}" stroke-width="5"/><circle cx="54" cy="32" r="4.5" fill="${A.aqua}"/></g>`, "Precision + signal"],
        ["A3", "Continuum spiral", `<g fill="none" stroke-linecap="round"><path d="M32 4a28 28 0 1 0 21 46.2C47 44 40 39 34.5 36.8 28 34.2 22.5 36 20.6 41.2c-1.7 4.6 1.6 8.8 6.4 9.4 5.8.7 10.7-3 12.3-8.2" stroke="${A.navy}" stroke-width="6"/><circle cx="51" cy="13" r="4.5" fill="${A.aqua}"/></g>`, "Longitudinal care"],
        ["A4", "Meridian ring", `<g fill="none"><circle cx="32" cy="32" r="24" stroke="${A.navy}" stroke-width="6"/><path d="M32 8v48" stroke="${A.navy}" stroke-width="6"/><path d="M10 38c7 4 14 6 22 6s15-2 22-6" stroke="${A.aqua}" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="18" r="4.5" fill="${A.aqua}"/></g>`, "Data + clinical"],
      ]
    : [
        ["B1", "Interlocking care loops", markB(B.forest, B.sage, B.ochre), "Final direction"],
        ["B2", "Ribbon spiral", `<g fill="none" stroke-linecap="round"><path d="M48 55C31 55 19 47 16 34 13 20 22 9 34 10c10 1 17 8 16 17-1 8-9 13-16 11-6-2-9-7-7-12 2-4 7-6 11-4" stroke="${B.forest}" stroke-width="6"/><circle cx="47" cy="15" r="4.5" fill="${B.ochre}"/></g>`, "Continuity + warmth"],
        ["B3", "Recovery path", `<g fill="none"><path d="M12 48C20 46 24 38 28 31s10-14 24-15" stroke="${B.sage}" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 7"/><circle cx="13" cy="48" r="5" fill="${B.forest}"/><circle cx="30" cy="29" r="6" fill="${B.sage}"/><circle cx="49" cy="16" r="8" fill="${B.ochre}"/></g>`, "Progress + goals"],
        ["B4", "Woven cross", `<g fill="none"><path d="M14 14C24 20 28 28 32 32s10 12 18 18" stroke="${B.forest}" stroke-width="8" stroke-linecap="round"/><path d="M50 14C42 22 36 27 31 32 26 37 22 44 14 50" stroke="${B.sage}" stroke-width="8" stroke-linecap="round"/><circle cx="32" cy="32" r="4.5" fill="${B.ochre}"/></g>`, "MDT + connection"],
      ];
  let body = `<rect width="1200" height="760" fill="${bg}"/>`;
  body += text(56, 76, 18, primary, isA ? "OPTION A / INTELLIGENT RECOVERY" : "OPTION B / HUMAN RECOVERY", { family: isA ? FONT.aDisplay : FONT.bDisplay, weight: 600, spacing: 2.4 });
  body += text(56, 128, 44, primary, isA ? "Four logo territories" : "Four identity territories", { family: isA ? FONT.aDisplay : FONT.bDisplay, weight: 600 });
  body += text(56, 160, 18, label, "Each concept is evaluated for clinical trust, distinctiveness and 16 px survivability. A1 and B1 are the final directions.", { family: isA ? FONT.aUi : FONT.bUi });
  marks.forEach((m, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 56 + col * 552;
    const y = 204 + row * 248;
    body += `<rect x="${x}" y="${y}" width="520" height="212" rx="22" fill="${card}"/>`;
    body += `<rect x="${x}" y="${y}" width="520" height="4" rx="2" fill="${i === 0 ? accent : primary}" opacity="${i === 0 ? 1 : 0.25}"/>`;
    body += `<g transform="translate(${x + 34} ${y + 32}) scale(1.45)">${m[2]}</g>`;
    body += text(x + 154, y + 72, 13, label, m[0], { family: isA ? FONT.aUi : FONT.bUi, weight: 700, spacing: 1.8 });
    body += text(x + 154, y + 106, 24, primary, m[1], { family: isA ? FONT.aDisplay : FONT.bDisplay, weight: 600 });
    body += text(x + 154, y + 138, 14, label, m[3], { family: isA ? FONT.aUi : FONT.bUi });
    body += `<g transform="translate(${x + 34} ${y + 160}) scale(0.45)">${m[2]}</g>`;
    body += text(x + 76, y + 184, 10, label, "16 px test", { family: isA ? FONT.aUi : FONT.bUi, weight: 600, spacing: 1.2 });
  });
  body += text(56, 728, 13, label, isA ? "CARELUNE HEALTH · IDENTITY CONCEPTS · V1.0" : "carelune health · identity concepts · v1.0", { family: isA ? FONT.aUi : FONT.bUi, weight: 600, spacing: 2 });
  return svg(1200, 760, body);
}

// ---------------------------------------------------------------------------
// Application mockups
// ---------------------------------------------------------------------------

function labelChip(x, y, label, fill, fg, option, w = null) {
  const width = w || Math.max(86, label.length * 8.4 + 24);
  return `<rect x="${x}" y="${y}" width="${width}" height="28" rx="14" fill="${fill}"/>${text(x + 13, y + 19, 11, fg, label, { family: option === "a" ? FONT.aUi : FONT.bUi, weight: 700, spacing: 0.6 })}`;
}
function shadowCard(x, y, w, h, r, fill = "#FFFFFF", shadow = "#071B33") {
  return `<rect x="${x + 8}" y="${y + 10}" width="${w}" height="${h}" rx="${r}" fill="${shadow}" opacity=".07"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
}
function logoForMockup(option, x, y, scale, theme = "color", vertical = false) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">${lockupGroup(option, vertical ? "vertical" : "horizontal", theme)}</g>`;
}
function mockBase(option, eyebrow, title, body, extra = "") {
  const isA = option === "a";
  const bg = isA ? "#E9F1EF" : "#EFEAE0";
  const ink = isA ? A.ink : B.bark;
  const accent = isA ? A.aqua : B.ochre;
  return `<rect width="1600" height="1000" fill="${bg}"/>
    <circle cx="1480" cy="70" r="240" fill="${isA ? A.aqua : B.ochre}" opacity=".07"/>
    <circle cx="80" cy="930" r="210" fill="${isA ? A.teal : B.forest}" opacity=".06"/>
    ${text(64, 58, 13, ink, eyebrow.toUpperCase(), { family: isA ? FONT.aUi : FONT.bUi, weight: 700, spacing: 2.4, opacity: 0.7 })}
    ${text(64, 94, 29, ink, title, { family: isA ? FONT.aDisplay : FONT.bDisplay, weight: 600 })}
    ${logoForMockup(option, 1330, 34, 0.22)}
    ${body}
    ${extra}
    ${text(64, 960, 12, ink, "ILLUSTRATIVE MOCKUP · PLACEHOLDER CONTENT · NO PATIENT DATA", { family: isA ? FONT.aUi : FONT.bUi, weight: 700, spacing: 1.8, opacity: 0.54 })}
    ${text(1536, 960, 12, ink, isA ? "CARELUNE / A" : "carelune / b", { family: isA ? FONT.aUi : FONT.bUi, weight: 600, anchor: "end", opacity: 0.54 })}`;
}

function twinCard(option, x, y, w, h) {
  const isA = option === "a";
  const ink = isA ? A.ink : B.bark;
  const muted = isA ? A.muted : B.muted;
  const line = isA ? A.border : B.border;
  const bg = isA ? "#F8FBFA" : "#FFFDF8";
  const accent = isA ? A.teal : B.forest;
  const aqua = isA ? A.aqua : B.ochre;
  let out = shadowCard(x, y, w, h, 24, bg);
  out += text(x + 28, y + 40, 12, muted, "DIGITAL PMR TWIN · STRUCTURE PREVIEW", { family: isA ? FONT.aUi : FONT.bUi, weight: 700, spacing: 1.5 });
  out += text(x + 28, y + 74, 25, ink, "One longitudinal record", { family: isA ? FONT.aDisplay : FONT.bDisplay, weight: 600 });
  const railY = y + 124;
  out += `<path d="M${x + 34} ${railY}H${x + w - 34}" stroke="${line}" stroke-width="2"/>`;
  const nodes = [
    ["Assessment", "recorded"],
    ["Goals", "active"],
    ["MDT note", "review"],
    ["Trajectory", "next"],
  ];
  nodes.forEach((n, i) => {
    const nx = x + 60 + i * ((w - 120) / 3);
    out += `<circle cx="${nx}" cy="${railY}" r="11" fill="${i === 3 ? "#FFFFFF" : accent}" stroke="${accent}" stroke-width="2"/>`;
    out += text(nx, railY + 36, 11, ink, n[0], { family: isA ? FONT.aUi : FONT.bUi, weight: 700, anchor: "middle" });
    out += text(nx, railY + 54, 10, muted, n[1], { family: isA ? FONT.aUi : FONT.bUi, anchor: "middle" });
  });
  const rows = [
    ["Functional history", "Baseline → review → next"],
    ["Range of motion", "Segmented, source-linked"],
    ["Mobility & dose", "Schedule bands, not streaks"],
    ["MDT & goals", "Owner, status, review date"],
  ];
  rows.forEach((r, i) => {
    const ry = y + 218 + i * 48;
    out += `<rect x="${x + 28}" y="${ry}" width="${w - 56}" height="38" rx="10" fill="${i % 2 ? "#FFFFFF" : "none"}" opacity=".8"/>`;
    out += `<circle cx="${x + 44}" cy="${ry + 19}" r="4" fill="${i === 3 ? aqua : accent}"/>`;
    out += text(x + 58, ry + 23, 12, ink, r[0], { family: isA ? FONT.aUi : FONT.bUi, weight: 600 });
    out += text(x + w - 42, ry + 23, 11, muted, r[1], { family: isA ? FONT.aUi : FONT.bUi, anchor: "end" });
  });
  return out;
}

function application(option, type, index) {
  const isA = option === "a";
  const ink = isA ? A.ink : B.bark;
  const primary = isA ? A.navy : B.forest;
  const accent = isA ? A.aqua : B.ochre;
  const secondary = isA ? A.teal : B.moss;
  const soft = isA ? A.aquaSoft : "#E8E2D5";
  const paper = isA ? "#FFFFFF" : B.ivory;
  const display = isA ? FONT.aDisplay : FONT.bDisplay;
  const ui = isA ? FONT.aUi : FONT.bUi;
  const eyebrow = `Application ${String(index).padStart(2, "0")} / 15`;

  if (type === "website") {
    const body = `
      ${shadowCard(110, 140, 1380, 760, 26, paper)}
      <rect x="110" y="140" width="1380" height="54" rx="26" fill="${soft}"/>
      ${[0, 1, 2].map((i) => `<circle cx="${140 + i * 20}" cy="167" r="5" fill="${primary}" opacity=".28"/>`).join("")}
      <rect x="220" y="158" width="360" height="18" rx="9" fill="#FFFFFF" opacity=".72"/>
      ${logoForMockup(option, 146, 220, 0.36)}
      ${text(146, 390, 64, ink, isA ? "CARE CONTINUES." : "care continues.", { family: display, weight: 600 })}
      ${text(146, 430, 18, secondary, "The longitudinal infrastructure for rehabilitation.", { family: ui, weight: 500 })}
      ${text(146, 480, 15, isA ? A.muted : B.muted, "Clinical assessment, MDT coordination and functional history in one accountable record.", { family: ui })}
      ${labelChip(146, 520, "EXPLORE THE PLATFORM", primary, isA ? "#FFFFFF" : B.ivory, option, 210)}
      <rect x="146" y="572" width="430" height="1" fill="${isA ? A.border : B.border}"/>
      ${text(146, 606, 12, isA ? A.muted : B.muted, "FOR REHABILITATION CENTRES · HOSPITALS · COMMUNITY TEAMS", { family: ui, weight: 700, spacing: 1.4 })}
      ${twinCard(option, 720, 232, 700, 560)}
      ${labelChip(146, 660, "ASSESSMENT", "#FFFFFF", primary, option)}
      ${labelChip(306, 660, "PMR TWIN", "#FFFFFF", primary, option)}
      ${labelChip(446, 660, "MDT", "#FFFFFF", primary, option)}
      ${labelChip(536, 660, "TRAJECTORY", "#FFFFFF", primary, option)}`;
    return mockBase(option, eyebrow, "Website / desktop", body);
  }

  if (type === "login") {
    const body = `
      <rect x="0" y="0" width="690" height="1000" fill="${primary}"/>
      <circle cx="90" cy="830" r="340" fill="${accent}" opacity=".13"/>
      <circle cx="600" cy="170" r="240" fill="${isA ? A.teal : B.sage}" opacity=".2"/>
      ${logoForMockup(option, 80, 86, 0.43, "reversed")}
      ${text(80, 420, 54, isA ? "#FFFFFF" : B.ivory, isA ? "Care, in continuity." : "Care that stays close.", { family: display, weight: 600 })}
      ${text(80, 462, 17, isA ? A.aquaLight : B.sage, "A clinical workspace for the whole rehabilitation team.", { family: ui })}
      ${text(80, 860, 12, isA ? A.aquaLight : B.sage, "CARELUNE HEALTH · CLINICAL REHABILITATION TECHNOLOGY", { family: ui, weight: 700, spacing: 1.7, opacity: 0.75 })}
      ${shadowCard(790, 250, 620, 500, 28, paper)}
      ${logoForMockup(option, 840, 294, 0.32)}
      ${text(840, 420, 32, ink, "Welcome back", { family: display, weight: 600 })}
      ${text(840, 450, 14, isA ? A.muted : B.muted, "Sign in to your care workspace.", { family: ui })}
      <rect x="840" y="486" width="520" height="50" rx="12" fill="#FFFFFF" stroke="${isA ? A.border : B.border}"/>
      ${text(860, 517, 13, isA ? A.muted : B.muted, "Username", { family: ui })}
      <rect x="840" y="552" width="520" height="50" rx="12" fill="#FFFFFF" stroke="${isA ? A.border : B.border}"/>
      ${text(860, 583, 13, isA ? A.muted : B.muted, "Password", { family: ui })}
      <rect x="840" y="622" width="520" height="48" rx="12" fill="${primary}"/>
      ${text(1100, 652, 14, isA ? "#FFFFFF" : B.ivory, "Sign in", { family: ui, weight: 700, anchor: "middle" })}
      ${text(840, 704, 11, isA ? A.muted : B.muted, "DEMO ENVIRONMENT · AUTHENTICATION STORED LOCALLY", { family: ui, weight: 600, spacing: 0.8 })}
      ${labelChip(820, 800, "SECURE · ROLE-SCOPED · AUDIT-READY", "#FFFFFF", primary, option, 260)}`;
    return mockBase(option, eyebrow, "Sign-in / authentication", body);
  }

  if (type === "patient-pwa") {
    const phone = (x, y, screen) => `
      ${shadowCard(x, y, 290, 590, 42, "#0C1B2A", "#071B33")}
      <rect x="${x + 12}" y="${y + 12}" width="266" height="566" rx="34" fill="${paper}"/>
      <rect x="${x + 110}" y="${y + 24}" width="70" height="7" rx="4" fill="${primary}" opacity=".22"/>
      ${screen(x + 28, y + 46)}
      <rect x="${x + 100}" y="${y + 568}" width="90" height="4" rx="2" fill="${primary}" opacity=".2"/>`;
    const s1 = (x, y) => `
      <g transform="translate(${x} ${y}) scale(.2)">${lockupGroup(option, "vertical", "color")}</g>
      ${text(x, y + 124, 12, isA ? A.muted : B.muted, "TODAY", { family: ui, weight: 700, spacing: 1.4 })}
      ${text(x, y + 154, 25, ink, "Your care plan", { family: display, weight: 600 })}
      ${shadowCard(x, y + 176, 234, 132, 16, isA ? "#F5FAF9" : "#FBF8F1", primary)}
      ${text(x + 18, y + 206, 11, secondary, "NEXT REVIEW", { family: ui, weight: 700, spacing: 1.2 })}
      ${text(x + 18, y + 234, 18, ink, "Team check-in", { family: display, weight: 600 })}
      ${text(x + 18, y + 258, 11, isA ? A.muted : B.muted, "Date and time appear here", { family: ui })}
      ${labelChip(x + 18, y + 274, "VIEW DETAILS", "#FFFFFF", primary, option, 115)}
      ${text(x, y + 344, 12, isA ? A.muted : B.muted, "MY GOALS", { family: ui, weight: 700, spacing: 1.4 })}
      ${["Mobility", "Self-care", "Communication"].map((g, i) => `<rect x="${x}" y="${y + 360 + i * 44}" width="234" height="34" rx="9" fill="#FFFFFF" stroke="${isA ? A.border : B.border}"/>${text(x + 12, y + 382 + i * 44, 12, ink, g, { family: ui, weight: 600 })}<circle cx="${x + 214}" cy="${y + 377 + i * 44}" r="5" fill="${i === 0 ? accent : secondary}" opacity=".8"/>`).join("")}`;
    const s2 = (x, y) => `
      ${text(x, y + 20, 12, isA ? A.muted : B.muted, "CARE TIMELINE", { family: ui, weight: 700, spacing: 1.4 })}
      ${text(x, y + 50, 25, ink, "One story", { family: display, weight: 600 })}
      ${text(x, y + 72, 12, isA ? A.muted : B.muted, "Assessment, goals and team notes.", { family: ui })}
      <path d="M${x + 12} ${y + 110}V${y + 448}" stroke="${isA ? A.border : B.border}" stroke-width="2"/>
      ${["Assessment recorded", "Goal review", "MDT note added", "Next review planned"]
        .map((r, i) => `<circle cx="${x + 12}" cy="${y + 126 + i * 88}" r="7" fill="${i === 0 ? accent : "#FFFFFF"}" stroke="${i === 0 ? accent : secondary}" stroke-width="2"/>${text(x + 30, y + 130 + i * 88, 12, ink, r, { family: ui, weight: 600 })}${text(x + 30, y + 148 + i * 88, 10, isA ? A.muted : B.muted, i === 0 ? "Illustrative event" : "Status label", { family: ui })}`)
        .join("")}`;
    const s3 = (x, y) => `
      ${text(x, y + 20, 12, isA ? A.muted : B.muted, "PMR TWIN", { family: ui, weight: 700, spacing: 1.4 })}
      ${text(x, y + 50, 25, ink, "Function, over time", { family: display, weight: 600 })}
      <rect x="${x}" y="${y + 76}" width="234" height="158" rx="14" fill="${isA ? "#F5FAF9" : "#FBF8F1"}"/>
      <path d="M${x + 20} ${y + 194}L${x + 74} ${y + 160}L${x + 126} ${y + 172}L${x + 210} ${y + 118}" stroke="${secondary}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M${x + 20} ${y + 194}L${x + 74} ${y + 160}L${x + 126} ${y + 172}L${x + 210} ${y + 118}V${y + 218}H${x + 20}Z" fill="${accent}" opacity=".1"/>
      ${text(x, y + 270, 12, isA ? A.muted : B.muted, "RANGE OF MOTION", { family: ui, weight: 700, spacing: 1.4 })}
      ${["Left / right comparison", "Source-linked entries", "No automated diagnosis"].map((r, i) => `${text(x, y + 300 + i * 34, 12, ink, r, { family: ui })}${rule(x, y + 312 + i * 34, 234, isA ? A.border : B.border)}`).join("")}`;
    const body = `
      ${phone(130, 220, s1)}
      ${phone(470, 190, s2)}
      ${phone(810, 220, s3)}
      ${shadowCard(1160, 254, 320, 420, 24, paper)}
      ${logoForMockup(option, 1196, 294, 0.3)}
      ${text(1196, 420, 22, ink, "Patient & family portal", { family: display, weight: 600 })}
      ${text(1196, 452, 13, isA ? A.muted : B.muted, "A calm, legible companion to the clinical record. No AI-generated advice. No diagnosis. No treatment decision.", { family: ui })}
      ${labelChip(1196, 540, "PWA · OFFLINE-SAFE SHELL", "#FFFFFF", primary, option, 210)}`;
    return mockBase(option, eyebrow, "Patient PWA / family view", body);
  }

  if (type === "centre-branding") {
    const body = `
      ${shadowCard(90, 160, 1420, 720, 12, paper)}
      <rect x="90" y="160" width="1420" height="170" fill="${primary}"/>
      ${logoForMockup(option, 136, 208, 0.48, "reversed")}
      ${text(1310, 260, 15, isA ? A.aquaLight : B.sage, "REHABILITATION CENTRE", { family: ui, weight: 700, anchor: "end", spacing: 1.8 })}
      ${text(1310, 288, 12, "#FFFFFF", "CARE CONTINUES", { family: ui, anchor: "end", opacity: 0.7, spacing: 2.2 })}
      <rect x="90" y="330" width="1420" height="550" fill="${isA ? "#DDE9E7" : "#E9E3D7"}"/>
      <rect x="150" y="390" width="760" height="420" fill="#FFFFFF" opacity=".45"/>
      <rect x="180" y="420" width="700" height="330" fill="${isA ? A.mist : "#F6F1E7"}"/>
      <rect x="980" y="420" width="470" height="360" fill="${primary}" opacity=".92"/>
      ${logoForMockup(option, 1020, 470, 0.45, "reversed")}
      ${text(1020, 660, 30, isA ? "#FFFFFF" : B.ivory, isA ? "A place for recovery." : "A place to recover, together.", { family: display, weight: 600 })}
      ${text(1020, 692, 14, isA ? A.aquaLight : B.sage, "Reception · wayfinding · care teams", { family: ui })}
      ${text(160, 825, 15, primary, "Facade, reception and wayfinding carry the same quiet signal system.", { family: ui, weight: 600 })}
      ${labelChip(980, 820, "SIGNAGE SYSTEM", "#FFFFFF", primary, option, 160)}`;
    return mockBase(option, eyebrow, "Centre branding / environment", body);
  }

  if (type === "signage") {
    const body = `
      ${shadowCard(130, 170, 1340, 700, 16, paper)}
      <rect x="130" y="170" width="1340" height="700" fill="${isA ? "#E7EFED" : "#EDE7DB"}"/>
      <rect x="150" y="192" width="1280" height="656" fill="${paper}" opacity=".55"/>
      <rect x="230" y="240" width="680" height="440" fill="${primary}"/>
      ${logoForMockup(option, 280, 296, 0.63, "reversed", true)}
      ${text(280, 626, 14, isA ? A.aquaLight : B.sage, "RECEPTION / CARE TEAM", { family: ui, weight: 700, spacing: 2 })}
      <rect x="980" y="250" width="390" height="80" fill="${soft}"/>
      ${text(1010, 284, 13, primary, "DIGITAL PMR TWIN", { family: ui, weight: 700, spacing: 1.4 })}
      ${text(1010, 312, 12, isA ? A.muted : B.muted, "One record. One care story.", { family: ui })}
      ${["Assessment", "Goals", "MDT notes", "Reviews"].map((r, i) => `<rect x="980" y="${366 + i * 70}" width="390" height="54" rx="8" fill="#FFFFFF"/><circle cx="1006" cy="${393 + i * 70}" r="5" fill="${i === 1 ? accent : secondary}"/>${text(1024, 398 + i * 70, 14, ink, r, { family: ui, weight: 600 })}<path d="M1330 ${388 + i * 70}l8 6-8 6" stroke="${primary}" stroke-width="2" fill="none"/>`).join("")}
      ${text(230, 740, 18, primary, "Quiet confidence at the point of care.", { family: display, weight: 600 })}
      ${text(230, 770, 13, isA ? A.muted : B.muted, "High-contrast materials, restrained colour, one clear action per panel.", { family: ui })}`;
    return mockBase(option, eyebrow, "Signage / wayfinding", body);
  }

  if (type === "business-card") {
    const card = (x, y, dark) => `
      ${shadowCard(x, y, 620, 350, 18, dark ? primary : paper, primary)}
      ${dark ? logoForMockup(option, x + 44, y + 52, 0.45, "reversed") : logoForMockup(option, x + 44, y + 52, 0.45)}
      ${text(x + 44, y + (dark ? 286 : 286), 13, dark ? (isA ? A.aquaLight : B.sage) : (isA ? A.muted : B.muted), "CLINICAL REHABILITATION TECHNOLOGY", { family: ui, weight: 700, spacing: 1.3 })}
      ${text(x + 44, y + 312, 12, dark ? "#FFFFFF" : ink, "carelune.health", { family: ui, weight: 600 })}
      ${text(x + 44, y + 332, 11, dark ? (isA ? A.aquaLight : B.sage) : (isA ? A.muted : B.muted), "CARE CONTINUES", { family: ui, spacing: 2, opacity: 0.7 })}`;
    const body = `
      ${card(170, 230, true)}
      ${card(850, 460, false)}
      ${text(170, 660, 14, primary, "85 × 55 mm · uncoated 350 gsm · optional blind deboss on the mark", { family: ui, weight: 600 })}
      ${labelChip(170, 700, "FRONT / REVERSE", "#FFFFFF", primary, option, 150)}
      ${text(850, 860, 14, primary, "Use only named role holders. No clinical claims on stationery.", { family: ui, weight: 600 })}`;
    return mockBase(option, eyebrow, "Business card", body);
  }

  if (type === "letterhead") {
    const body = `
      ${shadowCard(400, 150, 800, 760, 8, paper)}
      <rect x="400" y="150" width="800" height="10" fill="${primary}"/>
      ${logoForMockup(option, 450, 196, 0.38)}
      ${text(1150, 230, 11, isA ? A.muted : B.muted, "CARELUNE HEALTH", { family: ui, weight: 700, anchor: "end", spacing: 1.8 })}
      ${rule(450, 278, 700, isA ? A.border : B.border, 0.8)}
      ${text(450, 340, 11, isA ? A.muted : B.muted, "DATE", { family: ui, weight: 700, spacing: 1.4 })}
      ${text(450, 366, 13, ink, "00 Month 2026", { family: ui })}
      ${text(450, 422, 11, isA ? A.muted : B.muted, "RECIPIENT", { family: ui, weight: 700, spacing: 1.4 })}
      ${text(450, 448, 13, ink, "Name / institution / address", { family: ui })}
      ${text(450, 512, 22, ink, "Subject line appears here", { family: display, weight: 600 })}
      ${["Body copy in Manrope. Documentation should feel calm, direct and accountable.", "Use short paragraphs, plain language and a clear next step. Avoid claims that imply diagnosis or automated clinical decision-making.", "All clinical correspondence must carry authorship, date and review status."].map((r, i) => text(450, 556 + i * 56, 13, isA ? A.muted : B.muted, r, { family: ui })).join("")}
      ${text(450, 780, 13, ink, "Author name", { family: ui, weight: 700 })}
      ${text(450, 802, 11, isA ? A.muted : B.muted, "Role · Registration / credential", { family: ui })}
      ${text(1120, 802, 11, isA ? A.muted : B.muted, "carelune.health", { family: ui, anchor: "end" })}
      ${text(1120, 822, 10, isA ? A.muted : B.muted, "A4 · 20 mm margins · 10 mm header rule", { family: ui, anchor: "end" })}`;
    return mockBase(option, eyebrow, "Letterhead / correspondence", body);
  }

  if (type === "clinical-report") {
    const body = `
      ${shadowCard(330, 150, 940, 760, 8, paper)}
      <rect x="330" y="150" width="940" height="10" fill="${primary}"/>
      ${logoForMockup(option, 380, 194, 0.36)}
      ${text(1230, 228, 11, isA ? A.muted : B.muted, "CLINICAL REPORT TEMPLATE", { family: ui, weight: 700, anchor: "end", spacing: 1.5 })}
      ${text(380, 300, 28, ink, "Multidisciplinary review", { family: display, weight: 600 })}
      ${text(380, 330, 12, isA ? A.muted : B.muted, "Template only — no patient data. Every field requires named authorship and review status.", { family: ui })}
      ${rule(380, 352, 840, isA ? A.border : B.border, 0.8)}
      ${["Assessment summary", "Functional history", "Goals & progress", "MDT notes", "Plan & review date"].map((r, i) => `<rect x="380" y="${382 + i * 74}" width="840" height="56" rx="8" fill="${i === 3 ? soft : "#FFFFFF"}" stroke="${isA ? A.border : B.border}"/>${text(400, 414 + i * 74, 12, ink, r, { family: ui, weight: 700 })}${text(1180, 414 + i * 74, 10, isA ? A.muted : B.muted, i === 3 ? "AWAITING SIGN-OFF" : "SOURCE-LINKED", { family: ui, weight: 700, anchor: "end", spacing: 0.8 })}`).join("")}
      ${labelChip(380, 800, "DRAFT · NOT FOR CLINICAL USE", "#FFFFFF", isA ? A.danger : B.clay, option, 210)}
      ${text(1220, 814, 10, isA ? A.muted : B.muted, "Version / date / author", { family: ui, anchor: "end" })}`;
    return mockBase(option, eyebrow, "Clinical report / PMR twin", body);
  }

  if (type === "staff-id") {
    const body = `
      <rect x="640" y="140" width="24" height="170" rx="12" fill="${primary}" opacity=".16"/>
      ${shadowCard(480, 250, 640, 600, 30, paper, primary)}
      <rect x="480" y="250" width="640" height="150" rx="30" fill="${primary}"/>
      <rect x="480" y="370" width="640" height="30" fill="${primary}"/>
      ${logoForMockup(option, 530, 288, 0.4, "reversed")}
      <circle cx="800" cy="500" r="84" fill="${isA ? A.aquaSoft : "#E8E2D5"}"/>
      <circle cx="800" cy="480" r="28" fill="${isA ? A.navy : B.forest}" opacity=".45"/>
      <path d="M750 550c12-34 34-52 50-52s38 18 50 52" fill="${isA ? A.navy : B.forest}" opacity=".45"/>
      ${text(800, 638, 27, ink, "Staff name", { family: display, weight: 600, anchor: "middle" })}
      ${text(800, 666, 12, isA ? A.muted : B.muted, "Role · Specialty", { family: ui, anchor: "middle" })}
      ${text(800, 692, 11, isA ? A.muted : B.muted, "Registration / credential", { family: ui, anchor: "middle" })}
      ${labelChip(726, 728, "CLINICAL TEAM", "#FFFFFF", primary, option, 148)}
      ${text(800, 810, 10, isA ? A.muted : B.muted, "ID number · access level · expiry", { family: ui, anchor: "middle", opacity: 0.7 })}`;
    return mockBase(option, eyebrow, "Staff ID / access credential", body);
  }

  if (type === "uniform") {
    const body = `
      ${shadowCard(180, 210, 520, 620, 24, isA ? "#FAFCFB" : "#FCF9F3")}
      <path d="M320 290l70-46 70 46 86 36-42 98-36-18v240c-38 18-118 18-156 0V406l-36 18-42-98 86-36z" fill="${isA ? A.navy : B.forest}"/>
      <path d="M390 244l26 44h-52z" fill="${paper}" opacity=".9"/>
      ${logoForMockup(option, 318, 420, 0.28, "reversed")}
      ${text(440, 520, 12, isA ? A.aquaLight : B.sage, "CARE CONTINUES", { family: ui, anchor: "middle", spacing: 2.2, weight: 600, opacity: 0.8 })}
      ${shadowCard(800, 250, 540, 520, 24, paper)}
      ${text(840, 320, 11, isA ? A.muted : B.muted, "WEARABLES / TEXTILE SYSTEM", { family: ui, weight: 700, spacing: 1.4 })}
      ${text(840, 360, 30, ink, isA ? "Clinical, not corporate." : "Soft structure.", { family: display, weight: 600 })}
      ${["Left-chest mark: 55 mm", "One accent only per garment", "No full-colour print on dark fabric", "High-visibility variant for night teams"].map((r, i) => `${text(840, 420 + i * 54, 13, ink, r, { family: ui, weight: 600 })}${rule(840, 432 + i * 54, 420, isA ? A.border : B.border)}`).join("")}
      ${labelChip(840, 660, "OPTIONAL EMBROIDERY", "#FFFFFF", primary, option, 168)}`;
    return mockBase(option, eyebrow, "Uniform / clinical wear", body);
  }

  if (type === "welcome-kit") {
    const body = `
      ${shadowCard(180, 230, 700, 470, 18, primary, primary)}
      ${logoForMockup(option, 220, 280, 0.46, "reversed")}
      ${text(220, 500, 34, isA ? "#FFFFFF" : B.ivory, "Welcome to the care team.", { family: display, weight: 600 })}
      ${text(220, 536, 13, isA ? A.aquaLight : B.sage, "A small, useful kit — not a branded gift pile.", { family: ui })}
      ${["Folder", "Pocket guide", "Notebook", "ID sleeve"].map((r, i) => `<rect x="${220 + i * 154}" y="590" width="132" height="72" rx="8" fill="#FFFFFF" opacity=".14"/><text x="${232 + i * 154}" y="622" font-family="${ui}" font-size="11" font-weight="700" fill="${isA ? "#FFFFFF" : B.ivory}">${r}</text>`).join("")}
      ${shadowCard(940, 230, 460, 470, 18, paper)}
      ${text(980, 292, 11, isA ? A.muted : B.muted, "WELCOME KIT / CONTENTS", { family: ui, weight: 700, spacing: 1.4 })}
      ${["One-page operating principles", "Role and escalation card", "Pocket PMR Twin guide", "Contact and review calendar", "Carelune pen / badge"].map((r, i) => `<circle cx="990" cy="${340 + i * 58}" r="5" fill="${i === 2 ? accent : primary}"/>${text(1010, 345 + i * 58, 13, ink, r, { family: ui, weight: 600 })}${rule(980, 358 + i * 58, 380, isA ? A.border : B.border)}`).join("")}
      ${text(980, 656, 11, isA ? A.muted : B.muted, "PAPER: FSC UNCOATED · PRINT: 1 SPOT + BLACK", { family: ui, weight: 700, spacing: 1.1 })}`;
    return mockBase(option, eyebrow, "Welcome kit", body);
  }

  if (type === "social") {
    const body = `
      ${shadowCard(190, 180, 520, 620, 20, primary, primary)}
      ${logoForMockup(option, 232, 226, 0.4, "reversed")}
      ${text(232, 480, 54, isA ? "#FFFFFF" : B.ivory, isA ? "CARE" : "care", { family: display, weight: 600 })}
      ${text(232, 544, 54, isA ? "#FFFFFF" : B.ivory, isA ? "CONTINUES." : "continues.", { family: display, weight: 600 })}
      ${text(232, 610, 15, isA ? A.aquaLight : B.sage, "A clinical record that keeps its memory.", { family: ui })}
      ${text(232, 752, 11, isA ? A.aquaLight : B.sage, "CARELUNE HEALTH", { family: ui, weight: 700, spacing: 2 })}
      ${shadowCard(810, 180, 600, 620, 20, paper)}
      ${text(850, 250, 11, isA ? A.muted : B.muted, "SOCIAL / 1:1 CAROUSEL", { family: ui, weight: 700, spacing: 1.4 })}
      ${text(850, 312, 38, ink, "Digital PMR Twin", { family: display, weight: 600 })}
      ${text(850, 350, 15, isA ? A.muted : B.muted, "Not another dashboard. A longitudinal, authored record.", { family: ui })}
      ${text(850, 392, 12, isA ? A.muted : B.muted, "Assessment · function · goals · MDT · trajectory", { family: ui })}
      ${["Assessment", "Functional history", "Goals", "MDT notes", "Trajectory"].map((r, i) => `<rect x="850" y="${430 + i * 46}" width="520" height="34" rx="8" fill="${i === 4 ? soft : "#FFFFFF"}" stroke="${isA ? A.border : B.border}"/><circle cx="870" cy="${447 + i * 46}" r="4" fill="${i === 4 ? accent : secondary}"/>${text(886, 452 + i * 46, 11, ink, r, { family: ui, weight: 600 })}`).join("")}
      ${labelChip(850, 728, "EDUCATION · NOT A CLINICAL CLAIM", "#FFFFFF", primary, option, 260)}`;
    return mockBase(option, eyebrow, "Social / editorial", body);
  }

  if (type === "presentation") {
    const body = `
      ${shadowCard(190, 180, 1220, 660, 14, paper)}
      <rect x="190" y="180" width="1220" height="12" fill="${primary}"/>
      ${logoForMockup(option, 230, 218, 0.33)}
      ${text(1250, 252, 11, isA ? A.muted : B.muted, "INVESTOR / PARTNER PRESENTATION", { family: ui, weight: 700, anchor: "end", spacing: 1.2 })}
      ${text(230, 360, 62, ink, isA ? "The infrastructure\nof recovery." : "Recovery, held\ntogether.", { family: display, weight: 600 })}
      ${text(230, 520, 17, secondary, "Clinical rehabilitation technology. Longitudinal by design.", { family: ui })}
      ${[["01", "Assessment"], ["02", "Coordination"], ["03", "Trajectory"]].map((r, i) => `<text x="${230 + i * 250}" y="650" font-family="${ui}" font-size="11" font-weight="700" fill="${isA ? A.muted : B.muted}" letter-spacing="1.4">${r[0]}</text><text x="${230 + i * 250}" y="682" font-family="${display}" font-size="18" font-weight="600" fill="${ink}">${r[1]}</text>`).join("")}
      ${twinCard(option, 920, 330, 420, 390)}
      ${text(230, 798, 10, isA ? A.muted : B.muted, "16:9 · one idea per slide · source every claim", { family: ui })}`;
    return mockBase(option, eyebrow, "Presentation / narrative", body);
  }

  if (type === "email-signature") {
    const body = `
      ${shadowCard(290, 200, 1020, 580, 18, paper)}
      <rect x="290" y="200" width="1020" height="52" rx="18" fill="${soft}"/>
      ${text(322, 232, 11, primary, "NEW MESSAGE", { family: ui, weight: 700, spacing: 1.2 })}
      ${text(322, 296, 12, isA ? A.muted : B.muted, "TO", { family: ui, weight: 700, spacing: 1 })}
      ${text(380, 296, 13, ink, "recipient@institution.example", { family: ui })}
      ${rule(322, 314, 956, isA ? A.border : B.border)}
      ${text(322, 350, 12, isA ? A.muted : B.muted, "SUBJECT", { family: ui, weight: 700, spacing: 1 })}
      ${text(410, 350, 13, ink, "Rehabilitation review — documentation", { family: ui, weight: 600 })}
      ${text(322, 404, 13, isA ? A.muted : B.muted, "Body copy follows the same plain-language standard as clinical correspondence. Keep signatures quiet and consistent.", { family: ui })}
      ${rule(322, 464, 956, isA ? A.border : B.border)}
      ${logoForMockup(option, 322, 500, 0.28)}
      ${text(630, 532, 14, ink, "Name · Role", { family: ui, weight: 700 })}
      ${text(630, 554, 11, isA ? A.muted : B.muted, "Carelune Health · Clinical Rehabilitation Technology", { family: ui })}
      ${text(630, 576, 11, isA ? A.muted : B.muted, "name@carelune.health · carelune.health", { family: ui })}
      ${text(630, 598, 10, isA ? A.muted : B.muted, "Confidential clinical correspondence. Intended recipient only.", { family: ui, opacity: 0.7 })}
      ${labelChip(1070, 520, "NO BANNER ADS", "#FFFFFF", primary, option, 140)}`;
    return mockBase(option, eyebrow, "Email signature", body);
  }

  if (type === "appointment-card") {
    const body = `
      ${shadowCard(380, 220, 840, 520, 20, paper)}
      <rect x="380" y="220" width="840" height="130" fill="${primary}"/>
      ${logoForMockup(option, 420, 258, 0.36, "reversed")}
      ${text(1180, 292, 11, isA ? A.aquaLight : B.sage, "APPOINTMENT CARD", { family: ui, weight: 700, anchor: "end", spacing: 1.4 })}
      ${text(420, 430, 12, isA ? A.muted : B.muted, "PATIENT", { family: ui, weight: 700, spacing: 1.2 })}
      ${text(420, 458, 20, ink, "Patient name", { family: display, weight: 600 })}
      ${text(420, 512, 12, isA ? A.muted : B.muted, "DATE / TIME", { family: ui, weight: 700, spacing: 1.2 })}
      ${text(420, 540, 16, ink, "Date · Time", { family: ui, weight: 600 })}
      ${text(420, 594, 12, isA ? A.muted : B.muted, "CARE TEAM", { family: ui, weight: 700, spacing: 1.2 })}
      ${text(420, 622, 16, ink, "Named clinician / role", { family: ui, weight: 600 })}
      ${text(420, 676, 12, isA ? A.muted : B.muted, "LOCATION", { family: ui, weight: 700, spacing: 1.2 })}
      ${text(420, 704, 16, ink, "Centre / room / access note", { family: ui, weight: 600 })}
      <rect x="900" y="406" width="260" height="260" rx="12" fill="${soft}"/>
      <path d="M930 450h50v50h-50zm60 0h50v50h-50zm-60 60h50v50h-50zm70 60h40v40h-40zm-40-30h20v20h-20z" fill="${primary}" opacity=".55"/>
      ${text(1030, 690, 10, primary, "QR / CHECK-IN", { family: ui, weight: 700, anchor: "middle", spacing: 1.2 })}
      ${labelChip(420, 742, "NO CLINICAL ADVICE ON CARD", "#FFFFFF", primary, option, 220)}`;
    return mockBase(option, eyebrow, "Appointment card", body);
  }

  return mockBase(option, eyebrow, type, "");
}

const APPLICATIONS = [
  ["website", "Website / desktop"],
  ["login", "Sign-in / authentication"],
  ["patient-pwa", "Patient PWA / family view"],
  ["centre-branding", "Centre branding / environment"],
  ["signage", "Signage / wayfinding"],
  ["business-card", "Business card"],
  ["letterhead", "Letterhead / correspondence"],
  ["clinical-report", "Clinical report / PMR twin"],
  ["staff-id", "Staff ID / access credential"],
  ["uniform", "Uniform / clinical wear"],
  ["welcome-kit", "Welcome kit"],
  ["social", "Social / editorial"],
  ["presentation", "Presentation / narrative"],
  ["email-signature", "Email signature"],
  ["appointment-card", "Appointment card"],
];

// Keep the 14 named deliverables exactly; the clinical-report and PMR twin are combined.
const APP_SET = APPLICATIONS.slice(0, 15);

async function main() {
  ensure(path.join(BRAND, "shared/assets"));
  for (const option of ["a", "b"]) {
    const dir = path.join(BRAND, `option-${option}`);
    for (const sub of ["logo", "colours", "typography", "applications", "guidelines"]) ensure(path.join(dir, sub));
    const themeName = option === "a" ? "A" : "B";
    const logoNames = [
      ["logo-primary", "horizontal", "color", false],
      ["logo-horizontal", "horizontal", "color", false],
      ["logo-horizontal-tagline", "horizontal", "color", true],
      ["logo-vertical", "vertical", "color", false],
      ["logo-horizontal-reversed", "horizontal", "reversed", false],
      ["logo-vertical-reversed", "vertical", "reversed", false],
      ["logo-horizontal-white", "horizontal", "white", false],
      ["logo-vertical-white", "vertical", "white", false],
      ["logo-horizontal-mono", "horizontal", "mono", false],
      ["logo-vertical-mono", "vertical", "mono", false],
      ["symbol", "symbol", "color", false],
      ["symbol-reversed", "symbol", "reversed", false],
      ["symbol-white", "symbol", "white", false],
      ["symbol-mono", "symbol", "mono", false],
      ["wordmark", "wordmark", "color", false],
      ["wordmark-reversed", "wordmark", "reversed", false],
      ["wordmark-mono", "wordmark", "mono", false],
    ];
    for (const [name, layout, theme, tagline] of logoNames) {
      const widths = name.startsWith("logo-horizontal") ? [2048, 1024] : name.startsWith("logo-vertical") ? [1200, 600] : name.startsWith("wordmark") ? [1600, 800] : [512, 128];
      await writeAsset(path.join(dir, "logo"), name, logoAsset(option, layout, theme, tagline), widths);
    }
    const icon = appIcon(option, false);
    const maskable = appIcon(option, true);
    const fav = favicon(option);
    await writeAsset(path.join(dir, "logo"), "app-icon", icon, [1024, 512, 192]);
    await writeAsset(path.join(dir, "logo"), "app-icon-maskable", maskable, [1024, 512]);
    await writeAsset(path.join(dir, "logo"), "favicon", fav, [64, 32, 16]);
    await makeIco(option, path.join(dir, "logo", "favicon.ico"));
    await writeAsset(path.join(dir, "logo"), "logo-concepts", conceptSheet(option), [1600]);

    for (let i = 0; i < APP_SET.length; i++) {
      const [slug] = APP_SET[i];
      const out = svg(1600, 1000, application(option, slug, i + 1));
      await writeAsset(path.join(dir, "applications"), `${String(i + 1).padStart(2, "0")}-${slug}`, out, [1600]);
    }

    // A machine-readable manifest makes the pack easy to audit.
    const manifest = {
      option: themeName,
      generated: new Date().toISOString(),
      logos: fs.readdirSync(path.join(dir, "logo")).filter((f) => f.endsWith(".svg")).sort(),
      applications: fs.readdirSync(path.join(dir, "applications")).filter((f) => f.endsWith(".svg")).sort(),
    };
    fs.writeFileSync(path.join(dir, "asset-manifest.json"), JSON.stringify(manifest, null, 2));
  }

  // Install the recommended Option A identity into the app's icon conventions.
  ensure(path.join(PUBLIC, "icons"));
  fs.writeFileSync(path.join(PUBLIC, "icons/icon-192.svg"), appIcon("a", false).replace('width="512" height="512"', 'width="192" height="192"'));
  fs.writeFileSync(path.join(PUBLIC, "icons/icon-512.svg"), appIcon("a", false));
  fs.writeFileSync(path.join(PUBLIC, "icons/icon-maskable-512.svg"), appIcon("a", true));
  await sharp(Buffer.from(appIcon("a", false)), { density: 300 }).resize(192, 192).png().toFile(path.join(PUBLIC, "icons/icon-192.png"));
  await sharp(Buffer.from(appIcon("a", false)), { density: 300 }).resize(512, 512).png().toFile(path.join(PUBLIC, "icons/icon-512.png"));
  await sharp(Buffer.from(appIcon("a", true)), { density: 300 }).resize(512, 512).png().toFile(path.join(PUBLIC, "icons/icon-maskable-512.png"));
  fs.writeFileSync(path.join(ROOT, "src/app/icon.svg"), favicon("a"));
  await sharp(Buffer.from(favicon("a")), { density: 300 }).resize(180, 180).png().toFile(path.join(ROOT, "src/app/apple-icon.png"));
  await makeIco("a", path.join(ROOT, "src/app/favicon.ico"));

  const og = svg(
    1200,
    630,
    `<rect width="1200" height="630" fill="${A.navy}"/>
     <circle cx="1060" cy="120" r="300" fill="${A.aqua}" opacity=".12"/>
     <circle cx="140" cy="600" r="260" fill="${A.teal}" opacity=".22"/>
     <g transform="translate(86 76) scale(0.72)">${lockupGroup("a", "horizontal", "reversed")}</g>
     ${text(86, 430, 58, "#FFFFFF", "CARE CONTINUES.", { family: FONT.aDisplay, weight: 600 })}
     ${text(86, 478, 19, A.aquaLight, "Clinical rehabilitation technology · Digital PMR Twin infrastructure", { family: FONT.aUi, weight: 500 })}
     ${text(86, 562, 13, A.aquaLight, "ASSESSMENT  ·  MDT  ·  FUNCTION  ·  TRAJECTORY", { family: FONT.aUi, weight: 700, spacing: 2.1, opacity: 0.8 })}`,
  );
  fs.writeFileSync(path.join(ROOT, "src/app/opengraph-image.svg"), og);
  await sharp(Buffer.from(og), { density: 200 }).resize(1200, 630).png().toFile(path.join(ROOT, "src/app/opengraph-image.png"));

  // Package the proposal assets for easy hand-off.
  const publicPack = ensure(path.join(PUBLIC, "brand-assets"));
  for (const option of ["a", "b"]) {
    const source = path.join(BRAND, `option-${option}`);
    fs.cpSync(source, path.join(publicPack, `option-${option}`), { recursive: true });
  }
  fs.copyFileSync(path.join(BRAND, "shared/assets/wordmarks.json"), path.join(publicPack, "wordmarks.json"));
  console.log("CARELUNE assets generated.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
