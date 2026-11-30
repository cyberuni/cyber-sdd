---
"cyber-sdd-2": minor
---

Only the test runner decides whether a criterion is met. `feature` reconciles both rungs, routes criteria references down to `implement`, runs it, and carries the verdicts up to `spec`, and it follows a change of criteria down and fans a change of intent out to every feature it touches. `spec` replaces its gate with a roll-up of design criteria from the functional criteria beneath them, and its fresh-subagent review of consistency and intent moves under Reconcile. `implement` runs the tests and evals and returns each verdict, uses a judge model that did not write the work for model-decided evals, and keeps interfaces consistent and callers updated on Reconcile.
