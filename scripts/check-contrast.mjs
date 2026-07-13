#!/usr/bin/env node
/**
 * Contrast gate for @jflamb/ledger.
 *
 * Parses ledger.css (the shipped file, so checks can't drift from reality)
 * and verifies WCAG 2.1 contrast for every text-role/surface pair (>= 4.5:1)
 * and every interactive-border/focus pair (>= 3:1), in light, dark, and
 * high-contrast themes. Exits 1 on any failure.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const cssPath = join(dirname(fileURLToPath(import.meta.url)), "..", "ledger.css");
const css = readFileSync(cssPath, "utf8");

function parseBlock(source) {
  const vars = {};
  for (const m of source.matchAll(/--([a-z-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) {
    vars[m[1]] = m[2];
  }
  return vars;
}

function extract(regex) {
  const m = css.match(regex);
  if (!m) throw new Error(`Could not locate block: ${regex}`);
  return parseBlock(m[0]);
}

// Light = the first :root block. Dark = the [data-theme="dark"] block
// (identical to the media-query block by construction — verified below).
// High contrast = light merged with the prefers-contrast overrides.
const light = extract(/:root\s*\{[\s\S]*?\n\}/);
const dark = extract(/:root\[data-theme="dark"\]\s*\{[\s\S]*?\}/);
const darkMedia = extract(/@media \(prefers-color-scheme: dark\)\s*\{\s*:root\s*\{[\s\S]*?\}/);
const hc = { ...light, ...extract(/@media \(prefers-contrast: more\)\s*\{\s*:root\s*\{[\s\S]*?\}/) };

function luminance(hex) {
  const c = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

function contrast(a, b) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

// [foreground, background, minimum ratio, role]
const PAIRS = [
  // text roles >= 4.5:1
  ["ink", "paper", 4.5, "primary text / page"],
  ["ink", "paper-raised", 4.5, "primary text / panel"],
  ["ink-soft", "paper", 4.5, "secondary text / page"],
  ["ink-soft", "paper-raised", 4.5, "secondary text / panel"],
  ["graphite", "paper", 4.5, "tertiary text / page"],
  ["graphite", "paper-raised", 4.5, "tertiary text / panel"],
  ["viridian", "paper", 4.5, "link + action text / page"],
  ["viridian", "paper-raised", 4.5, "link + action text / panel"],
  ["paper", "viridian", 4.5, "text on action fill"],
  ["red", "paper", 4.5, "critical text / page"],
  ["red", "paper-raised", 4.5, "critical text / panel"],
  ["red", "red-wash", 4.5, "critical tag text / wash"],
  ["amber", "paper", 4.5, "attention text / page"],
  ["amber", "paper-raised", 4.5, "attention text / panel"],
  ["amber", "amber-wash", 4.5, "attention tag text / wash"],
  ["blue", "paper", 4.5, "info text / page"],
  ["blue", "paper-raised", 4.5, "info text / panel"],
  ["blue", "blue-wash", 4.5, "info tag text / wash"],
  ["ink-soft", "viridian-wash", 4.5, "neutral text / selected surface"],
  // non-text UI >= 3:1 (WCAG 1.4.11)
  ["rule-strong", "paper", 3.0, "interactive border / page"],
  ["rule-strong", "paper-raised", 3.0, "interactive border / panel"],
  ["blue", "paper", 3.0, "focus ring / page"],
  ["viridian", "paper", 3.0, "selected-card border / page"],
];

// The media-query dark block and the data-theme dark block must not diverge.
let failures = 0;
for (const key of new Set([...Object.keys(dark), ...Object.keys(darkMedia)])) {
  if (dark[key] !== darkMedia[key]) {
    console.error(`✗ dark theme drift: --${key} is ${darkMedia[key]} in the media query but ${dark[key]} in [data-theme="dark"]`);
    failures++;
  }
}

const themes = { light, dark, "high-contrast": hc };
const rows = [];
for (const [themeName, theme] of Object.entries(themes)) {
  for (const [fg, bg, min, role] of PAIRS) {
    if (!(fg in theme) || !(bg in theme)) {
      console.error(`✗ ${themeName}: missing token --${fg in theme ? bg : fg}`);
      failures++;
      continue;
    }
    const ratio = contrast(theme[fg], theme[bg]);
    const pass = ratio >= min;
    if (!pass) failures++;
    rows.push({
      theme: themeName,
      pair: `--${fg} on --${bg}`,
      role,
      ratio: ratio.toFixed(2),
      min: min.toFixed(1),
      result: pass ? "pass" : "FAIL",
    });
  }
}

for (const r of rows.filter((r) => r.result === "FAIL")) {
  console.error(`✗ ${r.theme}: ${r.pair} (${r.role}) = ${r.ratio}:1, needs ${r.min}:1`);
}

if (process.argv.includes("--verbose") || failures > 0) {
  console.table(rows);
}

if (failures > 0) {
  console.error(`\ncontrast gate: ${failures} failure(s)`);
  process.exit(1);
}
console.log(`contrast gate: ${rows.length} checks across ${Object.keys(themes).length} themes — all pass`);
