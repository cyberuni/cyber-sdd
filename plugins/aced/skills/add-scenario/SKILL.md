---
name: add-scenario
description: Adds a new scenario to an ACED .feature suite — from a real failure, a production edge case, or a gap the user noticed.
---

# ACED Add Scenario

Add one or more scenarios to an existing frozen `.feature` suite. Adding a scenario is **additive** —
it widens the contract and cannot break existing impl, so it **self-clears** and the `.feature` stays
`@frozen`. Load `aced:aced-builder-spec` for the suite form.

## Locate the suite

Find the target's node — the folder under `.agents/specs/` whose `eval.md` names it as `subject` —
from user context or ask. Read the
node's colocated `eval.md` for the `subject` and the `eval:` run policy (`eval.judge.default_threshold`).

## Gather input

The user may provide:
- A description of a scenario that failed in production
- A pasted agent transcript showing incorrect behavior
- A description of an edge case not yet covered
- A "must not do" behavior they want to guard against

If a transcript is provided, extract: what the user said, what state the system was in, what the agent did, what it should have done instead.

## Determine the layer

| Input type | Layer |
|---|---|
| "Agent invoked the skill when it shouldn't have" | trigger |
| "Agent didn't invoke the skill when it should have" | trigger |
| "Agent invoked correctly but skipped a step" | behavior |
| "Agent did the step but produced poor output" | quality |

Ask if unclear.

If the resolved layer is not enabled in the suite's `eval.md` `eval.layers`, warn that the layer is not enabled and the scenario will not be exercised until it is.

## Scaffold the scenario

Draft a Gherkin scenario for the frozen `.feature`, tagged with its layer:

- **trigger** → add a row to the `@trigger` `Scenario Outline`'s `Examples` table
  (`| <query> | <should_trigger> |`), or start one if the suite has none.
- **behavior (deterministic)** → a boolean scenario whose `Then` asserts the observable action (a
  must-not-do guard is a `Then` asserting the agent *does not* do the prohibited action).
- **behavior / quality (graded)** → a `@rubric` scenario with the rubric **inline**:

```gherkin
@behavior @rubric
Scenario: <name — the situation being guarded>
  Given <concrete situation: user message, repo/file state, context>
  When <the agent acts>
  Then the judge evaluates the scenario against the rubric
    """
    dimensions:
      - name: <criterion>
        max: <n>
    threshold: <from eval.judge.default_threshold>
    """
  And the rubric score is at least the threshold
```

Show the draft to the user and ask for confirmation before writing. Adjust based on feedback.

## Write the scenario

Append the scenario to the node's frozen `<node>.feature` in the project spec, sorted into its
use-case section. Keep the feature-level `@frozen` tag —
adding a scenario self-clears. Then reread the changed file
against *Suite form*'s Gherkin rules (with SDD v1, run its `check-suite --files <path>` as well).

Report the scenario name and suggest running `run` to score it against the current agent configuration.

## Done when

- **C1.** The scenario appears once in the node's frozen `.feature`, inside its use-case section, and the suite keeps its feature-level `@frozen` tag.
- **C2.** The changed `.feature` meets the Gherkin rules of *Suite form*.
- **C3.** The report names the new scenario and suggests running `run`.
