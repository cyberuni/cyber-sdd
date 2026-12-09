# SDD: the interpreter

`/sdd:sdd` is the interpreter. It processes the prose to identify and extract the changes from the user. Then the
changes are sent to the corresponding controllers, and the workflow is triggered. (directed, the Council 2026-12-09,
Q226 O346)

Terms K1 to K14 are in the parent, [SDD](../README.md), and hold here, with its goals, non-goals, and actors. The
plugin's use cases (UC1 to UC5, UC9, UC10) are the parent's, realized by the composition of `sdd`, `spec`,
`implement`, and `code` (Q226 O346). This spec holds the interpreter's own part of them: turning what the Council says
or edits into changes for the controllers, and letting the lookup trigger the workflows. How it does so is in its
functional spec, [`skills/sdd/sdd.spec.md`](../../../skills/sdd/sdd.spec.md).

## What

The Council states what it wants in its own words, or edits a set by hand, and has no command to learn (parent R227).
The interpreter is the one place that reads those words: every controller and workflow behind it is called by name
only (parent R216). It writes no statement and no code itself; the controllers hold the sets, and the workflows carry
a change between them (parent R221). (assumed, from parent R216, R221, R227; Q226 O346)

## Goals

- G12 (directed, the Council 2026-12-09, Q226 O346): the interpreter's evals can focus on `/sdd:sdd` and rely on
  stubs, so the tests are separated into manageable sizes and their tokens are better managed.

## Use cases

### UC12 — Interpret a request (A1)

- Trigger (assumed, from parent R227): the Council runs `/sdd:sdd` with prose, or after editing a set by hand.
- Entry points (assumed, from parent R221): skill: `/sdd:sdd <prompt>` (primary).
- Inputs (assumed, from `skills/sdd/sdd.spec.md` UC14): the Council's words; the files it edited; the controllers'
  returns; the workflows' declarations.
- Success (directed, the Council 2026-12-09, Q226 O346): the changes in the Council's prose or edits are identified and
  extracted, each is sent to the controller of the set it changes, and the workflows the lookup lists are triggered.
- Extensions:
  - UC12.1 (assumed, from parent R232; revised by an agent from the Council's decision Q230 O354, 2026-12-09; was: A set
    the change touched fails its gate: its findings go to the Council, and no workflow is triggered.) A set the change
    touched fails its check, the spec set its readiness (parent K14) or the implementation set its gate: its findings go
    to the Council, and no workflow is triggered.
  - UC12.2 (assumed, from parent G7) The words leave a choice only the Council may make, such as which feature a
    change belongs to: the Council is asked, and nothing is sent until it answers.
  - UC12.3 (assumed, Q226 O346; revised by an agent from the Council's decision Q227 O353, 2026-12-09; was: The
    request changes no set, such as a request to implement criteria already in the spec, start a feature from its
    code, or fix a failing check: there is no changed set to gate, and the lookup runs over the sets the controllers
    name.) The request changes no set, such as a request to implement criteria already in the spec or fix a failing
    check: the spec's readiness is checked only when it has no standing readiness record, and the lookup runs over the
    sets the controllers name.

### UC13 — Test the interpreter apart from the workflows (A1)

- Trigger (directed, the Council 2026-12-09, Q226 O346): an eval of `/sdd:sdd`.
- Entry points (assumed): the eval runner, with a case's setup.
- Inputs (assumed): the case's prompt, its files, and canned replies for the stub controllers and stub workflows.
- Success (directed, the Council 2026-12-09, Q226 O346): the case checks what the interpreter sent to which controller
  and which workflow it triggered, with stubs standing in for both, so its tokens stay within a manageable size.
- Extensions:
  - UC13.1 (assumed, Q226 O346) The case's point is the whole composition, one of the parent's use cases end to end:
    it runs on the real controllers and workflows, is marked as end-to-end, and can be run apart from the stubbed
    cases.

## Criteria

IDs are shared with the parent, [SDD](../README.md), whose criteria every use case also meets.

### UC12

- R233 (directed, the Council 2026-12-09, Q226 O346): the changes the interpreter sends are the ones it identified and
  extracted from the Council's prose or edits, each sent to the controller of the set it changes.
- R234 (directed, the Council 2026-12-09, Q226 O346; revised by an agent from the Council's decision Q230 O354,
  2026-12-09; was: the workflows a request triggers are the ones the lookup lists for the sets it touched (parent
  R221), and none is triggered before each set the change touched passed its gate (parent R232).): the workflows a
  request triggers are the ones the lookup lists for the sets it touched (parent R221), and none is triggered before
  each set the change touched passed its check (parent R232): the spec set its readiness (parent K14), the
  implementation set its gate.
- R237 (directed, the Council 2026-12-09, Q227 O353; was: a request that changes no set triggers the workflows the
  lookup lists for the sets the controllers name, with no gate before them, since no set changed.): when a request
  changes no set, such as a request to implement criteria already in the spec or to fix a failing check, the
  interpreter runs `spec`'s readiness check only when the spec has no standing readiness record for its current
  statements, and otherwise goes straight to the lookup. Starting a feature from its code is not such a request: the
  statements `code` induces change the spec set, so parent R232 applies. Fixing a failing check is a code change
  inside `implement`, covered by `code`'s gate.

### UC13

- R235 (assumed, from Q226 O346, G12): a case of the interpreter runs on stub controllers and stub workflows unless it
  is marked as end-to-end, and at most one end-to-end case is kept for each of the parent's use cases.
- R236 (assumed, Q226 O346): the skill a workflow runs as is read from the `sdd.workflows` setting, `sdd:<workflow>`
  by default, so a test redirects it to a stub the way `sdd.controllers` redirects a controller.

Each criterion's collaboration graph is in [realization.md](realization.md).

## Open questions

- None open.

## References

- [SDD](../README.md): the parent, which holds the plugin's use cases this interpreter starts.
- [implement](../implement/README.md): the workflow the lookup triggers today.
- [`skills/sdd/sdd.spec.md`](../../../skills/sdd/sdd.spec.md): the interpreter's functional spec.
- [`src/skill-scripts/implement-evals/stubs.spec.md`](../../../src/skill-scripts/implement-evals/stubs.spec.md): the
  stub workflow its evals use.
