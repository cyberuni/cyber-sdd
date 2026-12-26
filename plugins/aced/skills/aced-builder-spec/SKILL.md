---
name: aced-builder-spec
description: "By name only"
user-invocable: false
metadata:
  actor: builder
  gate: spec
  compose: union
---

# ACED Builder-Spec Governance — the agent-config contract bar

The **Builder** bar at the **spec gate**, specialized for agent-configuration artifact-types
(`skill`, `subagent`, `command`, `agents-section`): what makes an *agent-config*
`.feature` a complete, simulable contract. With SDD v1 (plugin `sdd`) it also unions onto v1's
`sdd:builder-spec-governance`; that part does nothing without v1. One merged bar loaded by **both** faces — the ACED
spec-producer (`aced-scenario-writer`) reads it forward, the cold spec-judge (`aced-spec-validator`)
reads it backward. `producer ≠ judge` holds at the agent level.

## Suite form

A suite is `<name>.feature` beside an `eval.md` whose frontmatter holds `subject:` (the config under
test) and `eval:` (the run policy). ACED keeps both under `.agents/specs/`.

- **Gherkin.** One behavior per scenario. A `Given` states a situation two readers would build the
  same way; a `Then` names something observable. Untagged `Then` steps are booleans. A
  `Scenario Outline` has an `Examples` table that covers every placeholder.
- **Tags.** `@trigger` asks whether the subject engages when it should and stays out otherwise;
  `@behavior`, how it acts once engaged; `@quality`, whether the result is good. `@rubric` is the
  assertion form (an inline rubric and threshold instead of a boolean `Then`), independent of the
  other three. `@frozen` sits on the `Feature`.
- **Miss test.** For each scenario and dimension, name a plausible wrong subject that fails it. Three
  anti-patterns cannot register a miss: **presence** (a line is emitted), **restatement** (the
  subject's own words), **procedural** (the steps, not the judgment). What the wrong subject banks
  across a rubric's dimensions sits strictly under the `threshold` (a tie passes).
- **Pairwise consistency.** No two scenarios demand opposite verdicts on one state under one `When`.
  A narrower `Given` that carves out an exception is not a contradiction.
- **Freeze.** Adding a scenario to a `@frozen` suite keeps the tag. Removing, rewriting, or loosening
  one needs the user's approval (with SDD v1, a re-open and Clearance at its spec gate).
- **Order.** Group scenarios by use case, the happy path first.

## Fit gate — load first

Load **`aced:aced-fit`** and read the subject's declared `**Fit:**` tier **before** applying the
bar. Two criteria below are **conditional on tier**; a **missing** `**Fit:**` declaration is a
`CONTENT_GAP` (never default to `strong`); a **wrong-squad** subject is **recused**, not graded
(`aced:aced-fit`).

## The bar (per scenario, against the `.feature`)

- **Trigger context** *(scenarios that assert firing).* Every firing scenario carries a concrete
  trigger situation — who the user is, what they said, the state of the tree/files. A firing
  scenario that uses a vague stand-in ("a file", "some input", "a skill") where the value matters for
  simulation fails. A `partial`-fit subject has no firing scenarios, so this does not bind.
- **Rule coverage** *(all tiers).* Every major rule/step in the subject has at least one behavior
  scenario. A rule with zero scenarios fails.
- **Done-when coverage** *(all tiers; when the subject states binding rules on its
  consumer).* A subject whose body states rules the consuming agent must, must not, always, or
  never do (a governance's constraint set/checklist/decision table, or a workflow skill's Standard
  pattern) must carry its own `## Done when` section — one true/false outcome claim, checkable against the
  artifact, per binding rule, per the `rule-set-quality` reference (R5). The suite must include a boolean
  scenario asserting that section's presence, and — for every assertion mechanical enough to run —
  that it actually passes against the built artifact. A subject with binding rules and no such
  scenario fails this bullet; this is not deferred to a lint pass, because a `## Done when` section
  with no frozen scenario checking it has nothing forcing it to stay accurate as the subject
  changes. A subject with no binding rules on its consumer (plain ordered steps, or a pure Rubric
  governance whose scored dimensions already serve this role) is **N/A** — its absence is not a
  failure.
- **Trigger balance** *(strong only).* For a **`strong`**-fit subject, both should-trigger scenarios
  **and near-miss should-not-trigger** scenarios are present (same domain keywords, different intent)
  — not only obviously-irrelevant negatives; a strong suite with no near-miss fails. For a
  **`partial`**-fit subject (a mechanical procedure with no activation decision), near-miss is
  **N/A** — its absence is **not** a failure.
- **Edge coverage** *(all tiers).* At least three edge-case or must-not-do guard scenarios. A
  must-not-do guard is a boolean `Then` asserting the agent *does not* do the prohibited action.
- **Boolean form** *(untagged scenarios).* Every `Then` in an **untagged** scenario is a boolean
  assertion; a rubric, threshold, or score leaked into an untagged `Then` fails.
- **Rubric-structure** *(`@rubric` scenarios).* Graded behavior is authored as a `@rubric` scenario
  with the rubric **inline** (named dimensions + per-dimension `max` + one `threshold` + a collapsing
  `Then`). A malformed `@rubric` fails before scoring; a well-formed
  one passes **rubric-structure** (its rubric lingo is the sanctioned form). Structure passing is
  **not acceptance** — the scenario is still checked for discrimination below. The rubric is
  spec-owned and frozen with the scenario — the impl-judge *runs* it, it does not author it.
- **Selection** *(all tiers; every `@rubric` dimension — checked before discrimination).* A `@rubric`
  is a **compensatory** model: strength on one dimension pays for weakness on another, so a criterion
  belongs in the sum only if it is **substitutable** — you must accept that trade. A criterion nobody would trade belongs in a
  boolean `Then`, not the sum. Agent-config binds **two** further grounds on which a criterion is
  untradeable **by construction** rather than by trade judgment. They are **disjoint entry points** —
  a dimension fails selection on either, and neither is a precondition for the other.
  - **Ground 1 — whole-output span. A dimension whose criterion spans the whole of what the subject
    produces fails selection, with no boolean twin required.** There is no *rest of the output* left to
    pay for weakness here, so the compensatory sum has nothing to trade against. The remedy is to author
    the criterion as **one boolean `@quality` scenario** — never to go hunting for a boolean twin the
    suite does not have. `@quality` names the **result axis** and `@rubric` is the orthogonal, optional
    **assertion form** (*Suite form*), so a boolean `@quality` scenario
      is ordinary Gherkin and coins nothing. This is what makes the boolean strictly **stronger** than the
    dimension: the gate requires every scenario to pass, so a property authored as a boolean cannot be
    zeroed and bought back on unrelated points, while a dimension can.
    - **The test is monadic.** Read the **single** criterion against the output: *can you name an
      attribute of the output this criterion does not touch?* If you can, it is per-attribute and stays
      a dimension. Sibling dimensions are evidence of how the **output decomposes** — never the object
      of the comparison. Comparing one candidate dimension against another is the twin-scan the
      suite format rejects, on this ground exactly as much as on Ground 2.
    - **Span is checked before substitutability.** A whole-output criterion never reaches the trade
      question. So when one is authored **alongside** per-attribute siblings — the shape the
      persona-voice recurrence actually took — the span ruling governs the spanning criterion and the
      siblings stay dimensions; the mixed case is not ambiguous, it is ordered.
    - **A whole-output-*sounding* name is not the test.** `coherence`, `clarity`, `overall_quality`
      fail only when they genuinely leave no attribute untouched. Apply the naming question to what the
      dimension **scores**, not to how broadly it is worded.
  - **Ground 2 — same-object smuggle. A `@rubric` dimension re-grading a property a boolean scenario in
    the same suite already decides fails selection** — that boolean is an untradeable rule; scoring it
    as a dimension smuggles it into the compensatory sum. This is the **boolean-smuggling tell**
    (`design/test-levels.md`, `design/decisions/0002-boundary-vs-surface-more.md`): if ACED rubrics
    begin restating booleans, the boundary was set too high. The `scenario-writer` keeps such a property
    **out** of the rubric (authors it as the boolean only, never both); the `spec-validator` fails the
    dimension.
  - **On Ground 2 the discriminator is same-object, never same-criterion.** Fail a dimension **on this
    ground** only when a boolean scenario in the **same suite decides that exact property** — the
    `only` bounds Ground 2's own test, not selection as a whole, so it never licenses passing a
    criterion that fails Ground 1. Two `@rubric` dimensions that merely
    **share a criterion**, with no boolean twin deciding either, do **not** fail selection for sharing
    it — comparing two dimensions to each other is the twin-scan the suite format rejects; the
    discrimination verdict (noise, not a hole) and this Selection verdict (a smuggled boolean, out of the sum) are orthogonal reads of one
    dimension.
- **Discrimination** *(all tiers; every scenario and every `@rubric` dimension).* Each must be able
  to **register a miss** — a plausible wrong config must fail it, or score below the dimension's
  `max` — per the miss test in *Suite form*, its three anti-patterns and its floor. An agent-config
  binds it tighter on two counts:
  - **The memorizer is the default wrong subject.** The subject is a *document the case-judge also
    reads*, so restatement is the dominant failure mode. Name what a **config-quoting memorizer**
    scores on each dimension before accepting the rubric.
  - **Rubric vocabulary is not the subject's vocabulary.** A dimension whose terms are lifted from
    the config's own prose grades recall of that prose — the memorizer scores it max. Draw the
    dimension's terms from the behavior under test, not from the artifact that describes it.
- **Pairwise consistency** *(all tiers; the suite, not a scenario).* No two scenarios sharing a
  `When` demand opposite verdicts on one constructible snapshot (*Suite form*).

## References

- `aced:aced-fit` — the fit classifier this bar loads to make trigger-context / trigger-balance
  conditional.
- the `rule-set-quality` reference (check R5), loaded with the `reference` skill of `cyber-agentkit` — the structural definition
  of a well-formed `## Done when` section (true/false outcome claims, not restated rules) that
  Done-when coverage requires a scenario for.

- `design/test-levels.md` — the boolean-smuggling tell and the same-object, not same-criterion,
  reconciliation the Selection bullet encodes.

## Done when

- **C1.** Every scenario in a judged `.feature` has a per-scenario verdict, and each failing verdict names the bar criterion it failed.
- **C2.** Each skill-trigger `.feature` that was judged either contains a trigger scenario with near-miss examples or states that its fit tier exempts it.
- **C3.** Every gap the judge could not resolve from the spec is reported as `CONTENT_GAP`, and none is filled by a guess.
