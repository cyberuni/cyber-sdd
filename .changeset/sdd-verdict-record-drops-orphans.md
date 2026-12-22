---
"cyber-sdd-2": patch
---

`rules.mjs record` drops the row of a criterion the spec beside the record no longer declares, and names it under `dropped` in its output. Before, a row left by a hand edit or an older version stayed and read as stale for good ([cyber-sdd#296](https://github.com/cyberuni/cyber-sdd/issues/296)).
