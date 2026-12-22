---
"cyber-sdd-2": patch
---

`select.mjs --check` finds a test whose title holds a `#`, such as `R171: keeps the id (#732)`. It cut the title at the second `#` and reported the test as missing ([cyber-sdd#295](https://github.com/cyberuni/cyber-sdd/issues/295)).
