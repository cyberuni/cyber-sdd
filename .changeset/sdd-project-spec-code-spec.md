---
"cyber-sdd-2": minor
---

Rename the two kinds of spec. The specs under `.agents/spec/`, taken as a whole, are the **project spec** (was "design spec"), and a `<name>.spec.md` beside the code is a **code spec** (was "functional spec") ([cyber-sdd#305](https://github.com/cyberuni/cyber-sdd/issues/305)).

- `rules.mjs create-spec` takes `project` or `code` in place of `design` or `functional`.
- The `kind` that `create-spec` and `move` print is `project` or `code`, and `create-spec` refuses a parent that is no project spec with the reason `not-project-spec`.
- The key of the root project spec, in an Ask, a gate, and the realization scripts, is `project-spec`, as in `project-spec#R6`, in place of `parent`.
- `rules.mjs next-id` counts one spec file with its history and registry entry, and no longer takes `--also`.

There is no fallback to the old names. `create-spec design` is a usage error. Two old forms fail without an error: a realization query for `parent#R6` reports the criterion as untraced, and `next-id` ignores `--also`, so update any script or note that uses them.
