---
name: feature
description: "Creates a new feature from the Council's intent and delivers its spec and implementation together. Create, add, or build a feature, capability, or command, as in \"/feature create an archive command\" or \"add a feature that exports reports\", even when no spec is mentioned. Asks the Council only about conflicts with what it settled, and hands back the purpose, goals, and result to judge."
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

A statement has exactly one state:

- **approved**: the Council wrote, edited, or approved it.
- **directed**: you wrote it from the Council's words.
- **induced**: you inferred it from the implementation or from another statement, at any level. Name the source:
  `(induced from G1)`. A newer induction of a statement replaces an older one.
- **assumed**: you filled a gap, with no statement or implementation behind it.

Approved and directed statements are **settled**. When a change conflicts with a settled statement, ask the Council,
and record its answer as approved. When it conflicts with an induced or assumed statement, decide yourself, and list
the statement in the handoff as overridden.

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
   Architect's instructions as you write.
2. **Spec gate.** Spawn a subagent with no context from this session. Give it the Oracle's and the Architect's
   instructions, and have it review the spec with the `spec` skill's Review, read-only. It returns pass or fail with
   each failing line. On fail, fix what the leash allows and run the gate again; take the rest to the Council.
3. **Implementation gate.** Run the project's verify or test script. Spawn a second fresh subagent, with the same
   instructions, to decide each criterion of the spec against the implementation and the test results. It passes when
   the script passes and no criterion or instruction fails. On fail, fix and run it again, as for the spec gate.
4. **Induce.** Read the finished implementation back into statements, and compare them with the spec. Where they
   differ, the settled statement wins and the implementation is fixed; an unsettled one gives way to the induced
   one, which you write with the state induced.
5. **Hand off.** Commit the work as the repository's conventions say. Report to the Council: the purpose, the goals,
   what the result does, each gate's verdict, every statement you overrode, and the questions only it can answer.
   When the branch has a pull request, put the gate verdicts in its description. Do not push unless the Council
   asked.

## Done when

Before reporting done, check each of these against the result. Report any that fails.

- **C1.** A request for a verb other than `create` changed no file, and the reply says the verb is not available.
- **C2.** Every statement in a spec the run wrote has an ID, except the purpose, and exactly one of the four states.

Each command's own criteria are at the end of its file: [create](references/create.md#done-when).
