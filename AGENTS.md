# Ledger

Shared CSS design tokens, themes (light, dark, high-contrast, print), and accessibility defaults (`@jflamb/ledger`) for `jflamb.com`, Assistant Workbench, and Retirement Dashboard. `CLAUDE.md` points here.

## Hard invariants

- Keep the package small and zero-runtime-dependency: semantic tokens (`ledger.css`), not a JS component framework.
- Preserve semantic token names and contrast guarantees across all themes.
- Consumers pin versions or vendor `ledger.css`; never break downstream contracts without coordinating version bumps.

## Workflow & verification

- Open a pull request from `origin/main` for every change (docs included); never push straight to `main`.
- Run the repository's package scripts (`package.json`) and verify token/drift checks before merging.
