# Ledger

Design tokens for the jflamb sites — **jflamb.com**, **assistant.jflamb.com**, and **retirement.jflamb.com**. Ink on warm paper, a viridian brand, semantic tokens underneath.

This repo is the single source of truth. The full foundations specification (v2) covers the token architecture, status semantics, type roles, contextual shape rules, and interaction/accessibility states; this README covers consumption.

## Rules of consumption

1. **Components consume only layer-2 semantic tokens** (`--color-*`, `--font-*`, `--text-*`, `--space-*`, `--radius-*`, `--control-*`, `--focus-*`, `--shadow-*`). Layer-1 primitives (`--paper`, `--ink`, `--viridian`, …) are private to `ledger.css` and are the only values that change per theme.
2. **Color never carries meaning alone.** Every status has a text label; selection changes border weight and adds a check, not just a fill.
3. **Square is static, round is interactive.** `--radius-static` for panels and tables; `--radius-control` / `--radius-selectable` mark what can be operated.
4. **Shadows are for overlays only** (`--shadow-overlay`): menus, tooltips, dialogs. Static grouping uses rules and the one-step paper raise.
5. **Type roles:** `--font-prose` (serif) for display and explanatory text, `--font-ui` (system sans) for controls/navigation/dense labels, `--font-mono` for figures, dates, codes, and short statuses (with `font-variant-numeric: tabular-nums`).
6. Site-local tokens (e.g. the dashboard's `--chart-*`) may alias down to Ledger tokens; they may not redefine shared names.

## Consuming

npm-tooled apps (assistant-workbench, retirement-dashboard):

```jsonc
// package.json
"dependencies": { "@jflamb/ledger": "file:../ledger" } // npm registry later
```

```css
@import "@jflamb/ledger/ledger.css";
```

Zero-tooling site (jflamb.com): the built file is vendored by `npm run sync:site`; CI's `npm run check:drift` fails if the vendored copy falls behind.

## Theming

`ledger.css` defines light (default), dark (`prefers-color-scheme` **and** `:root[data-theme="dark"]`, so a manual toggle beats the system), high contrast (`prefers-contrast: more`), and print. The theme preference is shared across subdomains via a first-party cookie — localStorage is origin-scoped and serves only as a same-origin fallback:

```js
// set on toggle — readable by every *.jflamb.com origin
document.cookie =
  "jflamb-theme=dark; Domain=.jflamb.com; Path=/; Max-Age=31536000; SameSite=Lax; Secure";

// no-flash bootstrap (inline in <head>): cookie → localStorage → system
const t = document.cookie.match(/(?:^|; )jflamb-theme=(dark|light)/)?.[1]
       ?? localStorage.getItem("jflamb-theme");
if (t) document.documentElement.dataset.theme = t;
```

## CI

`npm test` runs the contrast gate: it parses `ledger.css` itself and verifies every text-role/surface pair at ≥ 4.5:1 and every interactive-border/focus pair at ≥ 3:1, across light, dark, and high-contrast, and confirms the two dark blocks never diverge. A palette change that regresses accessibility fails the build.

## Versioning

Semver. Renaming or removing a primitive or semantic token is **major**; adding or re-pointing a semantic alias is **minor**; value tweaks that pass the gate are **patch**.
