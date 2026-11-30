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

Every line of a spec that can be approved or edited is a statement, with an ID and one of five states: approved,
directed, tentative, induced, or assumed. Approved and directed are **settled**. The `spec` skill holds the IDs, what
each state means, and who may change it; this workflow writes no statement itself.

## Roles

`feature` is the workflow. It owns the feature's spec set and implementation set, and it changes neither itself.

- `spec` controls the spec set: it places statements, reconciles them, and judges the spec gate.
- `implement` controls the implementation set: it writes code, induces statements from changed code, and judges the
  implementation gate.

The workflow talks to a controller through three calls. Within this session, a call is loading the controller's skill
by name, or briefing a subagent, with the call's shape. A call carries intent and references to criteria (their IDs
and the spec file), never the criteria's text.

| Call | The workflow sends | The controller returns |
| --- | --- | --- |
| Ask | an intent | what it implies for the controller's set, and whether the set already holds it |
| Write | the intent and references to the criteria above | what it wrote |
| Reconcile | a change that landed | what it kept, changed, and added |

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

Delegate as `sdd2.delegation` says. This session keeps the Council: it asks the questions and records the Council's
answers. Give each subagent the Oracle's and the Architect's instructions and the references it needs. A subagent
returns a conflict with a settled statement instead of resolving it.

1. **Explore.** Lift the Council's words: split them into parts, read how firm each part is, and note where the words
   are (a commit, an issue, or this session). Send the parts to `spec` through Ask and Write; `spec` places them and
   writes the statements. Follow the explore method for the rest, applying the Oracle's and the Architect's
   instructions. Then call `implement`'s Write with the intent and references to the criteria, so it writes the code.
2. **Reconcile.** Call Reconcile on each set as its change lands: on `spec` for changes to statements, and on
   `implement` for changes to code. Route what comes back:
   - A conflict with a settled statement, a purpose or goal induced from code, and each question go to the Council.
     Send the Council's answer back to `spec` as an approved statement through Write. Resolve no conflict yourself.
   - Statements `implement` induced go to `spec` for placement. Criteria `spec` reports as added or changed go to
     `implement`.
   - A change runs both ways in parallel, down from intent and up from the implementation, until the two agree. A
     change hands off to the other half unless it is conservative (K11).
3. **Spec gate.** Call `spec`'s gate. It judges the spec with a subagent that did not write it, and records the
   verdicts. On fail, fix what the leash allows through the controllers, reconcile the fix, and run the gate again;
   take the rest to the Council.
4. **Implementation gate.** Call `implement`'s gate. It runs the tests, judges each referenced criterion, and records
   the verdicts. On fail, fix and run it again, as for the spec gate.
5. **Hand off.** Commit the work as the repository's conventions say. Report to the Council: the purpose, the goals,
   what the result does, each gate's verdict, each criterion placed from the Council's words with its verdict, every
   statement overridden, the unsettled statements the result rests on (tentative first), and the questions only it
   can answer.
   When the branch has a pull request, put the gate verdicts in its description. Do not push unless the Council
   asked.

The workflow never judges whether a criterion is met: the gates are the controllers' (`spec`'s for the spec,
`implement`'s for the implementation).

## Done when

Before reporting done, check each of these against the result. Report any that fails.

- **C1.** A request for a verb other than `create` changed no file, and the reply says the verb is not available.
- **C2.** Every statement in a spec the run wrote has an ID, except the purpose, and exactly one of the five states.

Each command's own criteria are at the end of its file: [create](references/create.md#done-when).
