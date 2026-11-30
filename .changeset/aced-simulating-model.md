---
"cyber-aced": minor
---

`run` and `compare` record `simulating_model` beside `scoring_model`, and a family check (`same`, `different`, or `unknown`) from the new `skills/run/scripts/model-family.mjs`. When one vendor family both simulated and scored, the report prints a warning and the result records it. `eval.md` accepts an optional `eval.simulation.model`; `eval.judge.model` may name another vendor's model. `aced-case-judge` takes a `SIMULATE_UNDER` input and blocks rather than substituting a model it cannot dispatch under. No judging step re-scores a failed case under another or stronger model.
