---
"cyber-sdd-2": patch
---

The eval cases of `implement` and `sdd` stub `sdd:spec`, `sdd:code`, and `sdd:implement` with the built-in stubs of `cyber-agentkit` 2.22.0 (the `stubs` of a case, with its canned replies in a `stubs/` folder next to the `evals.yaml`) in place of the home-made stub skills and the `sdd.controllers` and `sdd.workflows` overrides, so every call reaches the stub, and the checks on those calls are `skill-called`, `skill-not-called`, and `skill-before`. The `stubs.mjs` and `stub-workflows.mjs` setups, the `.stub/` reply folders, and the stub skills are removed. `implement` and `sdd` no longer link the `*.default.md` files of the references they load by name; they name each reference, say to load it, and describe the bundled default as the fallback.
