---
name: feature
description: "Creates a new feature from the Council's intent and delivers its spec and implementation together. Create, add, or build a feature, capability, or command, as in \"/feature create an archive command\" or \"add a feature that exports reports\", even when no spec is mentioned. Asks the Council only what an agent may not decide, and hands back the purpose, goals, and result to judge."
argument-hint: "create <what the feature is for>"
metadata:
  references: "sdd2.explore-method sdd2.oracle sdd2.architect sdd2.delegation"
---

# Feature

The entry point of the SDD workflow: the Council states what it wants, and gets a spec and an implementation that
agree, while being asked as little as possible. The Council is the person who owns the project's intent, here the
user.

## Commands

| Command | Use it when | Instructions |
| --- | --- | --- |
| `create <intent>` | the Council wants a feature the project does not have | [create.md](references/create.md) |

Only `create` exists in this version. For any other verb, such as `update`, `deprecate`, or `delete`, say that it is
not available yet, change nothing, and stop.

## Statements

Every line of a spec that can be approved or edited is a statement. Write each in point form with its ID and state:
`- G1 (directed): <text>`. The purpose, the spec's first sentence under its title, has a state and no ID:
`<sentence> (directed)`. IDs are the `spec` skill's (N non-goal, K key term, A actor, UC and UC1.1 use case and
extension, R criterion, E graph edge, Q open question), plus G for a goal.

A statement has exactly one of five states: approved, directed, tentative, induced, or assumed. Approved and
directed are **settled**. The `reconcile` skill holds what each state means and who may change it, and it places the
Council's words, so load it by name whenever the Council's words or an edit reach a spec. When its report holds a
conflict with a settled statement, ask the Council, and record the answer as approved.

## The loop

Every command runs these steps, in order. The command's file says what each step does for it.

Load these with the `reference` skill of `cyber-agentkit` before Explore. When that cannot run, read each bundled
default in `references/` instead:

- `sdd2.explore-method`: how Explore writes the spec and the implementation
  ([default](references/sdd2.explore-method.default.md)).
- `sdd2.oracle`: the Oracle's instructions, on what the product is for ([default](references/sdd2.oracle.default.md)).
- `sdd2.architect`: the Architect's instructions, on the architecture
  ([default](references/sdd2.architect.default.md)).
- `sdd2.delegation`: which steps run on a subagent, and on which model
  ([default](references/sdd2.delegation.default.md)).

Delegate as `sdd2.delegation` says. This session keeps the Council: it asks the questions, records the Council's
answers, and alone writes approved or directed statements. Give each subagent the settled statements it needs, with
their states, and the Oracle's and the Architect's instructions. A subagent writes only induced or assumed
statements, and returns a conflict with a settled statement instead of resolving it.

1. **Explore.** Follow the explore method to write the spec and the implementation, applying the Oracle's and the
   Architect's instructions as you write. Write the spec with the `spec` skill's Write: it owns spec writing.
2. **Reconcile.** Load the `reconcile` skill by name, and pass it the change: the Council's words, the statements
   written, and the implementation files edited. Act on its report: take what it lists for the Council to the
   Council, have the `spec` skill write each statement in its To write, make each code change it lists, and when
   the change hands off to the other half, carry it there before the gates.
3. **Spec gate.** Spawn a subagent with no context from this session. Give it the Oracle's and the Architect's
   instructions, and have it review the spec with the `spec` skill's Review, read-only. It returns pass or fail with
   each failing line. Record each criterion's verdict in the spec folder's `verdicts.md`, as the `reconcile` skill's
   Verdict record says. On fail, fix what the leash allows, reconcile the fix, and run the gate again; take the rest
   to the Council.
4. **Implementation gate.** Run the project's verify or test script. Spawn a second fresh subagent, with the same
   instructions, to decide each criterion of the spec against the implementation and the test results. It passes when
   the script passes and no criterion or instruction fails. Record each verdict in `verdicts.md` with the change's
   patch-id. On fail, fix and run it again, as for the spec gate.
5. **Hand off.** Commit the work as the repository's conventions say. Report to the Council: the purpose, the goals,
   what the result does, each gate's verdict, each criterion placed from the Council's words with its verdict, every
   statement overridden, the unsettled statements the result rests on (tentative first), and the questions only it
   can answer.
   When the branch has a pull request, put the gate verdicts in its description. Do not push unless the Council
   asked.

## Done when

Before reporting done, check each of these against the result. Report any that fails.

- **C1.** A request for a verb other than `create` changed no file, and the reply says the verb is not available.
- **C2.** Every statement in a spec the run wrote has an ID, except the purpose, and exactly one of the five states.

Each command's own criteria are at the end of its file: [create](references/create.md#done-when).
