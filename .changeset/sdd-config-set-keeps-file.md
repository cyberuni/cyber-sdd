---
"cyber-sdd-2": patch
---

`rules.mjs config set` no longer replaces a `config.json` it cannot read, such as one with a comment in it: it writes nothing and says why.
