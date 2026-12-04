/**
 * CARELUNE token generator
 * Produces exact colour values, contrast ratios, light/dark semantic tokens,
 * typography scales and machine-readable design tokens for both options.
 *
 * Run: node brand/shared/scripts/generate-tokens.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const BRAND = path.join(ROOT, "brand");

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(clean.slice(i, i + 2), 16));
}
function rgbToHsl([r, g, b]) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h /= 6;
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}
function luminance(hex) {
  const channels = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}
function contrast(a, b) {
  const l1 = luminance(a);
  const l2 = luminance(b);
  return Number(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2));
}
function colour(hex, note = "") {
  return {
    hex: hex.toUpperCase(),
    rgb: `rgb(${hexToRgb(hex).join(" ")})`,
    hsl: (() => {
      const [h, s, l] = rgbToHsl(hexToRgb(hex));
      return `hsl(${h} ${s}% ${l}%)`;
    })(),
    contrastOnWhite: contrast(hex, "#FFFFFF"),
    note,
  };
}

const OPTIONS = {
  a: {
    id: "a",
    name: "Intelligent Recovery",
    brand: "CARELUNE",
    tagline: "CARE CONTINUES",
    premise:
      "Precision infrastructure for longitudinal rehabilitation. The identity should feel accountable, instrumented and calm — clinical technology, not consumer wellness.",
    fonts: {
      display: "Sora",
      text: "Geist Sans",
      data: "Geist Mono",
      fallback: "Arial, Helvetica, sans-serif",
    },
    weights: {
      display: "600 (SemiBold); 500 for large supporting statements",
      text: "400 Regular; 500 Medium; 600 SemiBold; 700 Bold for compact clinical labels only",
      data: "500 Medium with tabular numerals",
    },
    core: {
      "ink-900": colour("#071B33", "Primary text and dark surfaces."),
      "navy-900": colour("#0B2545", "Brand core; institutional anchors."),
      "navy-800": colour("#133B63", "Raised dark surfaces and chart axes."),
      "teal-700": colour("#0B6F68", "Primary action hover and strong links."),
      "teal-600": colour("#0D7F76", "Primary action, focus, selected navigation."),
      "teal-400": colour("#12B5A5", "Signal accent; non-text data marks."),
      "aqua-300": colour("#5EE6D8", "Dark-theme brand, focus halos, live signal."),
      "aqua-50": colour("#DDF8F4", "Selected surfaces and quiet callouts."),
      "mist-50": colour("#F1F7F6", "Application background."),
      "surface": colour("#FFFFFF", "Cards and clinical paper."),
      "muted-600": colour("#5B6B7C", "Secondary text; AA on white."),
      "border-200": colour("#D6E3E1", "Hairlines and input borders."),
      "success-700": colour("#187A55", "Approved / recorded."),
      "warning-700": colour("#8A5A00", "Awaiting review / caution."),
      "danger-700": colour("#B42318", "Rejected / destructive."),
      "info-700": colour("#1D5F91", "Informational provenance."),
    },
    light: {
      background: "#F1F7F6",
      surface: "#FFFFFF",
      "surface-raised": "#F8FBFA",
      foreground: "#071B33",
      muted: "#5B6B7C",
      border: "#D6E3E1",
      brand: "#0D7F76",
      "brand-strong": "#0B6F68",
      "brand-soft": "#DDF8F4",
      "brand-deep": "#0B2545",
      accent: "#12B5A5",
      focus: "#0D7F76",
      success: "#187A55",
      warning: "#8A5A00",
      danger: "#B42318",
      info: "#1D5F91",
    },
    dark: {
      background: "#061729",
      surface: "#0B2545",
      "surface-raised": "#10324F",
      foreground: "#F1F7F6",
      muted: "#A9C2C0",
      border: "#244663",
      brand: "#5EE6D8",
      "brand-strong": "#8DF0E5",
      "brand-soft": "#123B4A",
      "brand-deep": "#DDF8F4",
      accent: "#12B5A5",
      focus: "#5EE6D8",
      success: "#6FD3A8",
      warning: "#F2C46D",
      danger: "#FF8A80",
      info: "#8CC7F5",
    },
    dataViz: [
      ["Series 1", colour("#0B2545", "Navy — primary trajectory.")],
      ["Series 2", colour("#0D7F76", "Teal — recorded function.")],
      ["Series 3", colour("#5B7C99", "Steel — comparison / plan.")],
      ["Series 4", colour("#B7791F", "Amber — review required.")],
      ["Series 5", colour("#7A5AA6", "Violet — MDT / external source.")],
      ["Series 6", colour("#A8553D", "Clay — exception / missing data.")],
    ],
    type: [
      ["Display XL", "72 / 76", "-0.03em", "Sora 600", "Campaign and wayfinding only"],
      ["Display L", "56 / 60", "-0.025em", "Sora 600", "Section openers"],
      ["Display M", "40 / 44", "-0.02em", "Sora 600", "Application hero"],
      ["Heading 1", "32 / 38", "-0.02em", "Sora 600", "Page title"],
      ["Heading 2", "24 / 30", "-0.015em", "Sora 600", "Panel title"],
      ["Heading 3", "20 / 26", "-0.01em", "Sora 600", "Card title"],
      ["Body L", "18 / 28", "0", "Geist 400", "Patient / family reading"],
      ["Body M", "16 / 26", "0", "Geist 400", "Default clinical UI"],
      ["Body S", "14 / 22", "0", "Geist 400", "Dense tables and metadata"],
      ["Label", "12 / 16", "0.06em", "Geist 600 uppercase", "Field and state labels"],
      ["Caption", "12 / 18", "0.01em", "Geist 500", "Provenance and timestamps"],
      ["Data L", "28 / 32", "0", "Geist Mono 500 tabular", "Headline measurement"],
      ["Data M", "16 / 24", "0", "Geist Mono 500 tabular", "Chart values"],
      ["Data S", "13 / 20", "0.01em", "Geist Mono 500 tabular", "Axis labels"],
    ],
    radius: { sm: "6px", md: "10px", lg: "14px", xl: "20px", "2xl": "28px", full: "999px" },
    spacing: [4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96],
    shadow: {
      card: "0 1px 2px rgb(7 27 51 / 0.05), 0 16px 40px rgb(7 27 51 / 0.06)",
      raised: "0 2px 4px rgb(7 27 51 / 0.06), 0 24px 64px rgb(7 27 51 / 0.12)",
      focus: "0 0 0 3px rgb(13 127 118 / 0.24)",
    },
    motion: {
      "duration-fast": "120ms",
      "duration-base": "180ms",
      "duration-slow": "280ms",
      "easing-standard": "cubic-bezier(0.2, 0.8, 0.2, 1)",
      "easing-exit": "cubic-bezier(0.4, 0, 1, 1)",
      rule: "Motion confirms continuity: nodes draw in, rails extend, values cross-fade. No bouncing, parallax or celebratory confetti in clinical surfaces.",
    },
  },
  b: {
    id: "b",
    name: "Human Recovery",
    brand: "carelune health",
    tagline: "CARE CONTINUES",
    premise:
      "A warm, relational rehabilitation identity for centres that want to feel human before they feel technical. The identity must remain clinically credible, never spa-like or wellness-generic.",
    fonts: {
      display: "Fraunces",
      text: "Manrope",
      data: "Manrope tabular numerals",
      fallback: "Georgia, 'Times New Roman', serif; Arial, sans-serif",
    },
    weights: {
      display: "600 SemiBold with SOFT 40, WONK 0, optical size 72",
      text: "400 Regular; 500 Medium; 600 SemiBold; 700 Bold for labels only",
      data: "500 Medium with tabular numerals",
    },
    core: {
      "forest-900": colour("#1F4D3A", "Brand core; primary action; text."),
      "forest-950": colour("#173D2E", "Pressed and deep surfaces."),
      "sage-400": colour("#8FAF9B", "Secondary linework; large text only."),
      "sage-50": colour("#E6EEE6", "Selected and quiet surfaces."),
      "ivory-50": colour("#FFFDF8", "Clinical paper and dark-theme text."),
      "mist-50": colour("#F3F0E8", "Application background."),
      "bark-800": colour("#3F2F25", "Primary text."),
      "muted-600": colour("#667267", "Secondary text; AA on white."),
      "border-200": colour("#DED8CA", "Hairlines and input borders."),
      "ochre-500": colour("#C98A4B", "Decorative accent only; never small text."),
      "ochre-50": colour("#F7EBDD", "Warm callout and highlight surface."),
      "clay-700": colour("#B4563A", "Destructive and exception accent."),
      "success-700": colour("#2E6A4F", "Approved / recorded."),
      "warning-700": colour("#8A5A00", "Awaiting review / caution."),
      "danger-700": colour("#A33A2A", "Rejected / destructive text."),
      "info-700": colour("#466B8A", "Informational provenance."),
    },
    light: {
      background: "#F3F0E8",
      surface: "#FFFFFF",
      "surface-raised": "#FFFDF8",
      foreground: "#3F2F25",
      muted: "#667267",
      border: "#DED8CA",
      brand: "#1F4D3A",
      "brand-strong": "#173D2E",
      "brand-soft": "#E6EEE6",
      "brand-deep": "#142F24",
      accent: "#C98A4B",
      focus: "#1F4D3A",
      success: "#2E6A4F",
      warning: "#8A5A00",
      danger: "#A33A2A",
      info: "#466B8A",
    },
    dark: {
      background: "#13251D",
      surface: "#1B3328",
      "surface-raised": "#244436",
      foreground: "#FFFDF8",
      muted: "#C3CEC2",
      border: "#3D5749",
      brand: "#A9C1AF",
      "brand-strong": "#C8D9C9",
      "brand-soft": "#294435",
      "brand-deep": "#E6EEE6",
      accent: "#E0AB70",
      focus: "#E0AB70",
      success: "#8FD3AE",
      warning: "#F2C46D",
      danger: "#F0A08F",
      info: "#9DC5DF",
    },
    dataViz: [
      ["Series 1", colour("#1F4D3A", "Forest — primary trajectory.")],
      ["Series 2", colour("#8FAF9B", "Sage — comparison / plan.")],
      ["Series 3", colour("#C98A4B", "Ochre — review required; pair with icon.")],
      ["Series 4", colour("#5B7C99", "Steel — MDT / external source.")],
      ["Series 5", colour("#A8553D", "Clay — exception / missing data.")],
      ["Series 6", colour("#6B8F71", "Moss — recorded function.")],
    ],
    type: [
      ["Display XL", "76 / 78", "-0.02em", "Fraunces 600", "Campaign and welcome moments"],
      ["Display L", "58 / 62", "-0.015em", "Fraunces 600", "Section openers"],
      ["Display M", "42 / 46", "-0.01em", "Fraunces 600", "Application hero"],
      ["Heading 1", "34 / 40", "-0.01em", "Fraunces 600", "Page title"],
      ["Heading 2", "26 / 32", "0", "Fraunces 600", "Panel title"],
      ["Heading 3", "21 / 28", "0", "Manrope 700", "Card / clinical title"],
      ["Body L", "19 / 30", "0", "Manrope 400", "Patient / family reading"],
      ["Body M", "16 / 27", "0", "Manrope 400", "Default clinical UI"],
      ["Body S", "14 / 23", "0", "Manrope 400", "Dense tables and metadata"],
      ["Label", "12 / 16", "0.07em", "Manrope 700 uppercase", "Field and state labels"],
      ["Caption", "12 / 18", "0.01em", "Manrope 500", "Provenance and timestamps"],
      ["Data L", "28 / 34", "0", "Manrope 600 tabular", "Headline measurement"],
      ["Data M", "16 / 24", "0", "Manrope 600 tabular", "Chart values"],
      ["Data S", "13 / 20", "0.01em", "Manrope 500 tabular", "Axis labels"],
    ],
    radius: { sm: "8px", md: "12px", lg: "18px", xl: "26px", "2xl": "36px", full: "999px" },
    spacing: [4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96],
    shadow: {
      card: "0 1px 2px rgb(63 47 37 / 0.05), 0 16px 36px rgb(63 47 37 / 0.07)",
      raised: "0 2px 4px rgb(63 47 37 / 0.06), 0 24px 60px rgb(63 47 37 / 0.13)",
      focus: "0 0 0 3px rgb(31 77 58 / 0.26)",
    },
    motion: {
      "duration-fast": "160ms",
      "duration-base": "220ms",
      "duration-slow": "320ms",
      "easing-standard": "cubic-bezier(0.22, 0.61, 0.36, 1)",
      "easing-exit": "cubic-bezier(0.4, 0, 1, 1)",
      rule: "Motion should feel unhurried but not slow: a line draws, a card settles, a state label changes. No confetti, no gamified streaks, no forced celebration of adherence.",
    },
  },
};

function semanticWithContrast(theme, bg, surface) {
  return Object.fromEntries(
    Object.entries(theme).map(([key, value]) => [
      key,
      {
        ...colour(value),
        contrastOnBackground: contrast(value, bg),
        contrastOnSurface: contrast(value, surface),
      },
    ]),
  );
}

function tokenObject(option) {
  return {
    $schema: "https://design-tokens.org/schema.json",
    brand: "CARELUNE HEALTH",
    option: option.id.toUpperCase(),
    optionName: option.name,
    version: "1.0.0",
    generated: new Date().toISOString(),
    premise: option.premise,
    tagline: option.tagline,
    color: {
      core: option.core,
      semantic: {
        light: semanticWithContrast(option.light, option.light.background, option.light.surface),
        dark: semanticWithContrast(option.dark, option.dark.background, option.dark.surface),
      },
      dataViz: option.dataViz.map(([name, value]) => ({ name, ...value })),
      states: {
        primary: {
          default: option.light.brand,
          hover: option.light["brand-strong"],
          focus: option.light.focus,
          "on-primary": option.id === "a" ? "#FFFFFF" : "#FFFDF8",
          disabled: option.id === "a" ? "#D6E3E1" : "#DED8CA",
          "on-disabled": option.id === "a" ? "#5B6B7C" : "#667267",
        },
        secondary: {
          default: option.light.surface,
          hover: option.light["brand-soft"],
          border: option.light.border,
          text: option.light.foreground,
        },
        selected: {
          background: option.light["brand-soft"],
          text: option.light["brand-strong"],
          border: option.light.brand,
        },
        destructive: {
          default: option.light.danger,
          hover: option.id === "a" ? "#8F1C13" : "#892F21",
          text: "#FFFFFF",
        },
      },
    },
    typography: {
      families: option.fonts,
      weights: option.weights,
      scale: option.type.map(([name, sizeLineHeight, tracking, font, usage]) => ({
        name,
        sizeLineHeight,
        tracking,
        font,
        usage,
      })),
    },
    space: Object.fromEntries(option.spacing.map((value) => [`space-${value}`, `${value}px`])),
    radius: option.radius,
    shadow: option.shadow,
    motion: option.motion,
    breakpoints: { sm: "640px", md: "768px", lg: "1024px", xl: "1280px", "2xl": "1536px" },
    iconography: {
      grid: "24 × 24",
      stroke: "1.75px optical / 2px minimum at 16px",
      caps: "round",
      joins: "round",
      fill: "none except status pips and the wordmark mark",
    },
  };
}

function cssFor(option) {
  const lightVars = Object.entries(option.light)
    .map(([key, value]) => `  --cl-${key}: ${value};`)
    .join("\n");
  const darkVars = Object.entries(option.dark)
    .map(([key, value]) => `  --cl-${key}: ${value};`)
    .join("\n");
  const coreVars = Object.entries(option.core)
    .map(([key, value]) => `  --cl-core-${key}: ${value.hex};`)
    .join("\n");
  return `/* CARELUNE HEALTH — Option ${option.id.toUpperCase()} / ${option.name}
   Generated token file. Use the --cl-* tokens in the design system.
   Never use a decorative accent for body text. */

:root,
[data-brand="carelune-${option.id}"][data-theme="light"] {
  color-scheme: light;
${lightVars}
${coreVars}
}

[data-brand="carelune-${option.id}"][data-theme="dark"] {
  color-scheme: dark;
${darkVars}
}

/* Backwards-compatible aliases for the CARELUNE application shell. */
[data-brand="carelune-${option.id}"][data-theme="light"],
[data-brand="carelune-${option.id}"][data-theme="dark"] {
  --background: var(--cl-background);
  --foreground: var(--cl-foreground);
  --surface: var(--cl-surface);
  --muted: var(--cl-muted);
  --brand: var(--cl-brand);
  --brand-strong: var(--cl-brand-strong);
  --brand-soft: var(--cl-brand-soft);
  --border: var(--cl-border);
  --danger: var(--cl-danger);
}
`;
}

function mdFor(option) {
  const coreRows = Object.entries(option.core)
    .map(([key, value]) => `| \`${key}\` | \`${value.hex}\` | \`${value.rgb}\` | \`${value.hsl}\` | ${value.contrastOnWhite}:1 |`)
    .join("\n");
  const lightRows = Object.entries(option.light)
    .map(([key, value]) => `| \`${key}\` | \`${value}\` | ${contrast(value, option.light.background)}:1 | ${contrast(value, option.light.surface)}:1 |`)
    .join("\n");
  const darkRows = Object.entries(option.dark)
    .map(([key, value]) => `| \`${key}\` | \`${value}\` | ${contrast(value, option.dark.background)}:1 | ${contrast(value, option.dark.surface)}:1 |`)
    .join("\n");
  const typeRows = option.type
    .map(([name, sizeLineHeight, tracking, font, usage]) => `| ${name} | ${sizeLineHeight} px | ${tracking} | ${font} | ${usage} |`)
    .join("\n");
  const dataRows = option.dataViz
    .map(([name, value]) => `| ${name} | \`${value.hex}\` | \`${value.rgb}\` | \`${value.hsl}\` | ${value.contrastOnWhite}:1 | ${value.note} |`)
    .join("\n");
  return `# Option ${option.id.toUpperCase()} — ${option.name} colour & type tokens

> Generated from \`tokens.json\`. WCAG ratios are calculated against the stated surfaces. A ratio below 3:1 is only permitted for non-text decoration, never for essential text or boundaries.

## Palette

| Token | HEX | RGB | HSL | Contrast on white |
|---|---|---|---|---|
${coreRows}

## Semantic colours — light

| Token | HEX | vs background | vs surface |
|---|---|---|---|
${lightRows}

## Semantic colours — dark

| Token | HEX | vs background | vs surface |
|---|---|---|---|
${darkRows}

## Data visualisation

| Series | HEX | RGB | HSL | vs white | Role |
|---|---|---|---|---|---|
${dataRows}

Data series must never rely on colour alone. Pair each series with a line style, direct label or shape. Red/amber pairs are always accompanied by a textual status such as “Awaiting review”.

## Typography

**Families:** ${option.fonts.display} (display), ${option.fonts.text} (text/UI), ${option.fonts.data} (data).

**Weights:** ${option.weights.display}. UI: ${option.weights.text}. Data: ${option.weights.data}.

| Role | Size / line height | Tracking | Weight / family | Usage |
|---|---|---|---|---|
${typeRows}

The application shell uses a **18 px root** for accessible scaling. Digital styles specified in px are converted to rem at implementation time; do not hard-code px inside React components.

## Spacing, radius, shadow

- Spacing scale: ${option.spacing.map((v) => `${v}px`).join(" · ")}
- Radius: ${Object.entries(option.radius).map(([k, v]) => `${k} ${v}`).join(" · ")}
- Card shadow: \`${option.shadow.card}\`
- Raised shadow: \`${option.shadow.raised}\`
- Focus halo: \`${option.shadow.focus}\`

## Motion

- Fast ${option.motion["duration-fast"]} · base ${option.motion["duration-base"]} · slow ${option.motion["duration-slow"]}
- Standard easing \`${option.motion["easing-standard"]}\`
- Exit easing \`${option.motion["easing-exit"]}\`
- ${option.motion.rule}

## Accessibility states

| Element | Default | Hover | Focus | Pressed / selected | Disabled |
|---|---|---|---|---|---|
| Primary action | \`${option.light.brand}\`, on-colour ${option.id === "a" ? "#FFFFFF" : "#FFFDF8"} | \`${option.light["brand-strong"]}\` | 3 px \`${option.light.focus}\` ring, 2 px offset | Darken one step; preserve label | \`${option.id === "a" ? "#D6E3E1" : "#DED8CA"}\` surface, \`${option.id === "a" ? "#5B6B7C" : "#667267"}\` text |
| Secondary action | \`${option.light.surface}\`, \`${option.light.border}\` border | \`${option.light["brand-soft"]}\` | 3 px \`${option.light.focus}\` ring | \`${option.light["brand-soft"]}\` + \`${option.light["brand-strong"]}\` text | 45% opacity, no shadow |
| Link | \`${option.light.brand}\` | \`${option.light["brand-strong"]}\` + underline | 3 px \`${option.light.focus}\` ring | Underline persists | Muted text, no underline |
| Form field | White surface, \`${option.light.border}\` border | Border \`${option.light.brand}\` | Border \`${option.light.focus}\` + 4 px halo | Keep border; never remove label | Muted 55% opacity, value remains legible |
| Selected tab | \`${option.light.brand}\` surface, white text | \`${option.light["brand-strong"]}\` | 3 px \`${option.light.focus}\` ring outside | Selected state persists | Not applicable |
| Status | Icon + label + colour | Same plus darker text | Focus ring | Persistent until state change | Never hide status from assistive technology |

**Contrast rules:** body copy ≥ 4.5:1; large text ≥ 3:1; essential icons and input boundaries ≥ 3:1; focus indicator ≥ 3:1 against adjacent colours. Decorative accents (especially aqua/ochre) may sit below 3:1 only when duplicated by text, shape or position.

## CSS

Use \`tokens.css\` in prototypes or \`globals.css\` in the app. The semantic aliases mirror the existing CARELUNE application variables (\`--background\`, \`--foreground\`, \`--surface\`, \`--muted\`, \`--brand\`, \`--brand-strong\`, \`--brand-soft\`, \`--border\`, \`--danger\`).
`;
}

const index = [];
for (const option of Object.values(OPTIONS)) {
  const dir = path.join(BRAND, `option-${option.id}`, "colours");
  fs.mkdirSync(dir, { recursive: true });
  const tokens = tokenObject(option);
  fs.writeFileSync(path.join(dir, "tokens.json"), JSON.stringify(tokens, null, 2));
  fs.writeFileSync(path.join(dir, "tokens.css"), cssFor(option));
  fs.writeFileSync(path.join(dir, "colours-and-type.md"), mdFor(option));
  index.push({
    option: option.id.toUpperCase(),
    name: option.name,
    tokens: `brand/option-${option.id}/colours/tokens.json`,
    css: `brand/option-${option.id}/colours/tokens.css`,
    typography: option.fonts,
    brand: option.light.brand,
    background: option.light.background,
    accent: option.light.accent,
  });
}

// Update the app's recommended token file (kept as a copy for auditability).
fs.copyFileSync(path.join(BRAND, "option-a/colours/tokens.css"), path.join(BRAND, "shared/design-tokens/carelune-option-a.css"));
fs.copyFileSync(path.join(BRAND, "option-b/colours/tokens.css"), path.join(BRAND, "shared/design-tokens/carelune-option-b.css"));
fs.writeFileSync(path.join(BRAND, "shared/design-tokens/index.json"), JSON.stringify(index, null, 2));

console.log("CARELUNE tokens generated.");
