---
"cyber-sdd-2": minor
---

Name the criteria after the specs that hold them: a **project criterion** (was "design criterion") is in the project spec, and a **code criterion** (was "functional criterion") is in a code spec. Their verdicts, rows, and records follow ([cyber-sdd#305](https://github.com/cyberuni/cyber-sdd/issues/305)).

- `rules.mjs record` takes `project` or `code` in place of `design` or `functional`. `thin` and `ready` are unchanged.
- `select.mjs` takes `--criteria R1,R2` in place of `--design R1,R2`.

The columns of a `verdicts.md` table are unchanged, so existing records still read.
