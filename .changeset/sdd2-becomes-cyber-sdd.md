---
"cyber-sdd": minor
---

SDD v2 is now `cyber-sdd`: the npm package (was `cyber-sdd-2`), the plugin (was `sdd`), and the command line. It is the next version of the `cyber-sdd` package, whose releases up to 0.8.1 are SDD v1.

**Breaking:** no old name is kept as an alias.

- Skills are `cyber-sdd:<skill>`, as `/cyber-sdd:sdd`.
- Settings are `cyber-sdd.<setting>`, as `.agents/references/cyber-sdd.oracle.md`. Rename your files, and write `cyber-sdd:<skill>` in them. A script that finds a file under an old name says its new name. `cyber-agentkit reference migrate` renames them too.
- `.agents/spec/`, `.agents/cyber-sdd/config.json`, and the `sdd.from`, `sdd.serves`, `sdd.decided-by`, and `sdd.why` marks in a spec are unchanged.
