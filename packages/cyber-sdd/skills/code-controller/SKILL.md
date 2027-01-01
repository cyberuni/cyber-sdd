---
name: code-controller
description: By name only
user-invocable: false
metadata:
  ail: "0.1"
  references: "cyber-sdd.builder.code cyber-sdd.builder.code.test cyber-sdd.builder.agent.skill cyber-sdd.builder.agent.test cyber-sdd.architect cyber-sdd.oracle"
---

# Code

The controller of a feature's implementation set: its code and agent configuration, each with its own tests. Only `implement-workflow`, the workflow, calls it, by name,
through Write, Reconcile, and the gate; the Council never runs it on its own. It returns the changes it made, the
statements it derived, and the verdicts it reached, as each part says. A call carries intent and references to criteria (IDs and the spec
file), never the criteria's text; read the criteria from the spec. It decides how the code is split (Write) and updates the
code specs for it, and it holds the feature's realization, `.agents/spec/<feature>/realization.md`: for each
project criterion, a collaboration graph over the pieces that carry it out. Its Architect writes the realization; its
Builder writes each piece's spec, code, tests, and the edge citations. The caller never reads the realization, so it
asks about project criteria by reference and this skill reads the realization itself. Every other statement, such as one
derived from code, goes back to the caller for `spec-controller`. It loads `cyber-sdd.oracle` beside `cyber-sdd.architect` for the need check, which each part that makes a change or returns a question links.

## Commands

<!-- ail depends: references/ask.md, references/write.md, references/reconcile.md, references/gate.md, references/project-criteria.md, references/derive-tests.md, references/judge-tests.md, references/tdd.md -->

A call from `implement-workflow` names one part:

| The call | Part |
| --- | --- |
| what an intent, such as deleting a feature, implies for the code | [Ask](references/ask.md) |
| write the code that meets the referenced criteria, or the code specs of a feature that starts from its code | [Write](references/write.md) |
| a Write that carries a `TDD` line, for its steps 3 and 4 | [TDD](references/tdd.md) |
| code changed, or a feature starts from code | [Reconcile](references/reconcile.md) |
| run the tests and evals that decide the criteria, or write the Council's known-issue mark | [Gate](references/gate.md) |
| verdicts for project criteria, such as `feature-a#R1, R2?`, or which project criteria a change touches | [Project criteria](references/project-criteria.md) |
| derive tests from a spec, for the referenced criteria | [Derive tests](references/derive-tests.md) |
| judge the completed tests of project criteria, or a sealed test found wrong | [Judge tests](references/judge-tests.md) |

## Done when

<!-- ail depends: ref:cyber-sdd.architect, ref:cyber-sdd.builder.agent.skill -->

Before reporting done, check each of these against the result, and each criterion under Done when at the end of the file
the call's part links. Report any that fails.

- **C1.** No statement derived from code was written to a spec; derived statements were returned to the caller.
- **C14.** Each rule that needs no judgment (a check's verdict from its results, leaving `flaky`, the verdict a
  `declined` or `known-issue` row takes, a failure already there, a stale row, a project criterion's roll-up, and
  whether the gate passes, with the project's script and the standing rows) was decided by
  `scripts/rules.mjs`, not worked out from the text, and the tests a project criterion involves, by `scripts/select.mjs`.
- **C19.** At the gate, each changed piece was graded by a subagent that did not write it, from the Grade half of its
  builder reference and of `cyber-sdd.architect`, which edited nothing and was given none of the Write's reasoning, and the
  Reconcile review of structure was that same judge, not a second reader.
- **C22.** A skill built by `cyber-sdd.builder.agent.skill` ended only when `skill check` reported no failure on it that
  the change added, warnings included, each one already there at the change's base being reported apart and not blocking
  the gate; and the judge's grade of it was `skill check`'s result.
- **C24.** When no subagent could be started for the judge, at the gate or in Reconcile's review, no piece was graded
  in the session, no judge row was recorded, the gate did not pass on an unjudged piece, and the reply told the
  Council the piece was not judged.
- **C25.** Each statement a Write changed was changed with its record entry, and each it left settled has an entry of one paragraph, compacted through `compact`.
- **C38.** On a Write, each rule a non-goal states for a piece it changed was built, with text or code that contradicted
  it changed, or was returned as unmet; and the gate's judge was given the spec's non-goals and reported a changed
  piece that broke or left out such a rule, by the non-goal's ID.
