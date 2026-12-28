---
'cyber-sdd': minor
---

A statement's source is now written `from`, the instruction language's own key: `<!-- ail from: R4 -->`. `rules.mjs` reads it, and `cyber-agentkit instruction check` no longer reports `missing-source` for a statement that names one.

`sdd.from` is still read, and nothing converts an existing spec. A command that rewrites a statement's annotation writes `from` in place of `sdd.from`. Update everyone who works on a spec before they write `from` to it: an earlier release refuses the key as `unknown-key`.

`sdd.decided-by`, `sdd.serves`, `sdd.why`, and `sdd.removing` are unchanged.
