# Feature

The Council's intent is realized with the least input from the Council. (approved)

## What

The Council directs a project through agents and has no time to read everything they produce. Without this
capability, nothing records what a change the Council asked for was meant to do. The Council reads the
implementation to learn whether a change did what it meant. An agent can quietly undo an earlier decision while
making a new one. A gap an agent filled by guessing looks the same as a choice the Council made.

This capability carries each change the Council makes to a feature, from either end, to a state where the spec and
the implementation agree, and asks the Council only what an agent may not decide.

## Goals

Ordered by a feature's lifecycle, then by review.

- G1 (directed, A1): The Council creates a feature by stating its intent, and gets a spec and an implementation that
  realize it.
- G2 (directed, A1): The Council changes a feature by editing any statement in its spec, and the implementation
  follows.
- G3 (directed, A1): The Council changes a feature by editing its implementation, and the spec follows.
- G4 (assumed, A1): The Council deprecates a feature: it keeps working, is marked as going, and names what replaces
  it.
- G5 (directed, A1): The Council deletes a feature, and its spec, implementation, and tests go with it.
- G6 (directed, A1): The Council judges a result against its intent without reading the middle.
- G7 (directed, A1): The Council is asked only about conflicts with statements it approved or directed.
- G8 (directed, A1, A4): A reader of any statement can tell whether the Council settled it.
- G9 (directed, A2): The Oracle keeps a change true to what the product is for, without extending the workflow
  beyond what the change needs.
- G10 (directed, A3): The Architect keeps a change sound in the architecture, without extending the workflow beyond
  what the change needs.

## Non-goals

- N1 (directed): Catching implementation bugs through induced statements. Induced statements summarize behavior for
  the Council's review; tests catch bugs.
- N2 (directed): Deciding which features the product has. That is `steer`.
- N3 (directed): Improving the architecture beyond what a change needs. That is `hone`.
- N5 (directed): Renumbering statement IDs. That is the tidy step of `steer`.
- N6 (directed): Improving the process itself. That is `repobuddy:retro`.
- N7 (directed): Publishing a change for review, such as opening a pull request. That is outside SDD.

## Key terms

- K1 (directed) Statement: one line of a spec with an ID and a state, such as a goal, a non-goal, a key term, a use
  case, an extension, or a criterion.
- K2 (directed) State: where a statement came from. Every statement has exactly one: approved, directed, induced, or
  assumed.
- K3 (directed) Approved: the Council wrote, edited, or approved the statement.
- K4 (directed) Directed: an agent wrote the statement from the Council's words.
- K5 (directed) Induced: an agent inferred the statement from the implementation or from another statement, at any
  level, and names its source: `(induced from G1)`. A newer induction of a statement outweighs an older one.
- K6 (directed) Assumed: an agent wrote the statement to fill a gap, with no statement or implementation behind it.
- K7 (directed) Settled: approved or directed. A change that conflicts with a settled statement goes to the Council;
  an agent may override an unsettled statement and records that it did.
- K8 (directed) Middle: the statements between a feature's goals and its result: its use cases, extensions, and
  criteria.
- K9 (directed) Complete change: committed work in which the spec passes the spec gate, the implementation passes the
  implementation gate, and every statement induced from the work is reconciled with the spec. Publishing it for
  review, such as opening a pull request, is outside this workflow.

## Actors

- A1: the Council, who owns the project's intent.
- A2: the Oracle, the agent role that speaks for what the product is for.
- A3: the Architect, the agent role that speaks for the architecture.
- A4 (assumed): a later agent on the project, who never invokes this capability but acts on its statements.

## Use cases

### UC1 — Create a feature (A1)

- Trigger (induced from G1): the Council asks for a new feature and states its intent in prose.
- Entry points (directed): skill: `/feature create` (primary).
- Inputs (induced from G1): the Council's intent; the project's existing specs and implementation.
- Success (induced from G1, G6): the feature is complete: a complete change holds its spec and its implementation,
  and the Council has the purpose, the goals, and the result to judge.
- Extensions:
  - UC1.1 (assumed): the intent overlaps an existing feature. The Council is asked whether to update that feature or
    create a new one.
  - UC1.2 (induced from G7): the intent conflicts with a settled statement of another feature. The conflict goes to the
    Council.
  - UC1.3 (assumed): the intent is too vague to state a single purpose. The Council is asked to narrow it, or to
    split it into several features.
  - UC1.4 (induced from G7): a gate fails. The agent revises unsettled statements or the implementation until it passes; a
    fix that needs a settled statement changed goes to the Council.
  - UC1.5 (induced from G6): the result misses the Council's need. The Council reads the middle, approves or edits statements
    there, and the change runs again as an update (G2).

Statements settled for the middle, to place during build-along:

- (directed) A change runs two ways in parallel: down from intent through use cases and criteria, and through the
  implementation, which is then induced again. The two meet and are reconciled into one consistent state.
- (directed) A changed set of statements is checked for consistency within itself before it is checked against the
  rest of the project.
- (directed) The spec gate passes when the spec is complete and consistent, within itself and then against other
  specs. The implementation gate passes when the tests pass and the design criteria are met. Each half owns its gate.
- (directed) A command hands off to the other half only when it changes behavior (P7, proposed).
- (directed) A purpose or goal induced from an implementation goes to the Council for approval before the spec gate.
- (directed) Each gate is judged by an agent that did not write what it judges.
- (directed) A part of the workflow gives the same outcome whether it runs inside the workflow or on its own skill.

## References

- [spec](../spec/README.md): the skill this workflow uses for the statements, and an entry point of its own.
- [implement](../implement/README.md): the skill this workflow uses for the implementation, and an entry point of
  its own.
