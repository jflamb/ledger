# Changelog

## 0.1.0 — 2026-07-13

Initial release, implementing the Ledger v2 foundations specification.

- Layer-1 primitives (theme-varying) and layer-2 semantic aliases (theme-stable); components consume only layer 2.
- Light, dark (media query + `data-theme` override), high-contrast, and print themes.
- Status semantics: critical (red, failure/blocker only), attention (amber), info/waiting (blue), neutral/done (grey). Viridian is brand & interactive only.
- Three type roles: `--font-prose` (serif), `--font-ui` (system sans), `--font-mono`.
- 4px spacing grid including `--space-5` (20px); `--control-min-block-size: 48px` as its own token.
- Contextual radii: static 0, tag 2px, control 6px, selectable 8px, pill 999px. `--shadow-overlay` for overlays only.
- Contrast gate (`npm test`): 69 checks across three themes, parsed from the shipped `ledger.css`.

### Deviation from the v2 spec document

- `--rule-strong` darkened from the spec's `#99a094 / #4d564a` to **`#7d857b` (light) / `#6a7366` (dark)**: the gate measured the spec values at ~2.4:1 against paper, below the 3:1 requirement for interactive control borders. First bug caught by the gate, before first release. The spec document should be updated to match.
