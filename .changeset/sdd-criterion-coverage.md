---
"cyber-sdd-2": minor
---

A criterion no longer reads as met when nothing checks it.

- When a criterion's text changed since its verdict, `code-controller` compares its tests with the new text before it runs them, and `rules.mjs record code` refuses a `holds` until the call says what that found, with `--recheck "<note>"` ([cyber-sdd#299](https://github.com/cyberuni/cyber-sdd/issues/299)).
- `rules.mjs uncovered <code spec> --base <rev|none>` lists the criteria no test and no eval case names. Those the change added or reworded are `unevaluated` and block the gate; older ones are reported and do not block. A Write adds the missing test or eval case to the piece's existing suite ([cyber-sdd#271](https://github.com/cyberuni/cyber-sdd/issues/271)).
- `rules.mjs create` records an accepted departure from a check, such as `SHP-25: <reason>`, without a decision-graph edge, which it used to demand.
