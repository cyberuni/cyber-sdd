---
"cyber-sdd-2": patch
---

The skills' compiled `rules.mjs` scripts are rebuilt from their source, so `rules.mjs repair` now names the unsettled side of a settled conflict as the one to change, as 614c6819 meant. The package now builds and checks its skill scripts (`build:skills`, `check:scripts`), so `pnpm verify` fails when one falls behind.
