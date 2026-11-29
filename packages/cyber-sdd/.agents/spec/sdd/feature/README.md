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

## Actors

- A1: the Council, who owns the project's intent.
- A2: the Oracle, the agent role that speaks for what the product is for.
- A3: the Architect, the agent role that speaks for the architecture.
- A4 (assumed): a later agent on the project, who never invokes this capability but acts on its statements.

## Use cases

Not yet derived. Statements settled for the middle, to place during build-along:

- (directed) A change runs two ways in parallel: down from intent through use cases and criteria, and through the
  implementation, which is then induced again. The two meet and are reconciled into one consistent state.
- (directed) A changed set of statements is checked for consistency within itself before it is checked against the
  rest of the project.
- (directed) The spec gate passes when the spec is complete and consistent, within itself and then against other
  specs. The implementation gate passes when the tests pass and the design criteria are met. Each half owns its gate.
- (directed) A command hands off to the other half only when it changes behavior (P7, proposed).

## Children

| Child | Its half of the workflow |
| --- | --- |
| [spec](spec/README.md) | the statements: writing, editing, splitting, deriving tests, the spec gate |
| [implement](implement/README.md) | the implementation: building, editing, inducing, the implementation gate |
