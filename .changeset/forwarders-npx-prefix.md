---
"cyber-aced": patch
"cyber-sdd": patch
---

The forwarding scripts' npx fallback now runs with `--prefix` set to the forwarder's own folder, so it works from the root of a pnpm workspace where the package belongs to a nested project.
