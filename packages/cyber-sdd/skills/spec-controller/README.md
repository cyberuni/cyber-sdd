# spec

Writes, revises, and reviews a **spec**: the document that states what a capability must do, in terms an
outsider can check without reading the code. A spec pairs **intent** (the problem, who has it, and what the
capability does about it) with **criteria** (boolean statements about the outcome, each bound to a use case).
Called by name by the entry point (`sdd`) and the workflow (`implement-workflow`); not user-invocable (the Council 2026-12-08, R216).

## Research

- Record: the research topic
  [project-spec-criteria](https://github.com/cyberuni/cyber-sdd/tree/main/.research/project-spec-criteria), whose
  `conclusion.md` holds the verdict and the owner decisions (D8 onward) the rules come from.
- Prior art: the `sdd` plugin's spec bars (`oracle-spec-governance`, `spec-format-governance`,
  `builder-spec-governance`, `architect-spec-governance`). They judge a first-generation project-spec node and its
  `.feature` suite; this skill writes and judges a spec, which carries no `.feature` suite.
- Change to the Intent: it kept the spec outcome-only, with rationale and alternatives linked out instead of written
  in (D8).

## When the workflow calls it

The Council asks the entry point, `sdd`, for these; the entry point calls this skill by name.

- Spec a new capability, or backfill a spec for code that already exists.
- Change what an existing spec says.
- Judge whether a spec is good, or ready.
- Split a spec that has grown past what its readers need.
- Preview a whole spec at once, and test it by building from it before settling it.

Part of SDD 2 (`cyber-sdd`). It covers the spec only; the code spec beneath it is not built yet. A
node of a first-generation SDD project spec (under `.agents/specs/`, with a `.feature` suite) belongs to the `sdd`
plugin's `start-mission`, not here.

## What it does

- **Write** lays out one capability per folder (`README.md`, with a Decision graph section when the behavior
  branches) and drafts it: outcome, What, Key terms, Goals, Non-goals,
  Actors, Use cases, Decision graph, Criteria, Open questions, References. It decides each question it is confident of
  and records it `assumed`; the protected ones, and those it is not confident of, go back once to the
  workflow, which asks the Council. A second agent, given only the purpose, goals, and non-goals, writes the tests it
  would expect, and each one no criterion answers is a gap. Every list item carries an ID. A criterion keeps its ID while it still states the same outcome
  for the same use case. Each criterion is bracketed as it is written: its strictest and
  most lenient readings must agree on the use case's paths. Once What, Goals, and Actors are agreed, a research
  step (the `research.method` reference, by default `research-workbench:deep-research`) checks the idea, its
  feasibility, and prior art before Use cases and Criteria settle; its artifact is linked under References, or a
  small change records the skip and its reason. A headless run drafts every section and puts each question under
  Open questions.
- **Preview** renders the whole spec as one page that links every actor, use case, criterion, edge, and open question
  by ID, then walks through building the artifact the spec specifies from the spec alone. Each place the build has
  to guess (a criterion that cannot be built or checked, a missing actor or path, a decision nobody made) is a blind
  spot, fixed in the spec or put under Open questions. A source document with no spec yet is drafted to a scratch
  folder first. The page and the build stay in scratch.
- **Review** judges the spec against ten pass/fail criteria (C1 to C10, in
  [`references/criteria.md`](references/criteria.md)), fixes what the spec and its sources settle, and returns the
  rest as open questions with a recommendation. The judge labels each finding. Only a case, where somebody can get two
  different results, or a fault of the program is to answer, by the agent or, as when data can be lost, by the Council;
  wording is fixed, and a statement about how the thing works inside moves to the code spec, a settled one only with the
  Council's approval. Six rounds may fail, or as many as the `specReviewRounds` setting says, with a rethink after each
  second one, and a closing read of what changed last comes before the spec is ready. What that read leaves once no more
  rounds may fail goes to the Council in one message. The reads of its answers are limited too: a rethink after the
  second that fails, and back to the Council at the fourth, or at the setting when that is smaller. A review that passed
  and called for no edit ends its count, so the next change starts at zero. A criterion revised in two or more rounds is checked for placement
  before it is revised again.
- **Split** moves a spec into a parent and feature specs by capability, never by layer, keeping every ID, in a commit
  that only moves text.
- **Placement** keeps outcomes in the spec and moves encodings (names, codes, exit numbers, fields, flag
  syntax, wording) to the code spec and tests beneath it, unless the actor needs that particular encoding.
- Deriving tests from a spec moved to `code-controller`, which writes each set's tests for `implement-workflow` (each set carries its own tests, parent R241) (the Council 2026-12-09, Q222
  O335). A criterion whose verdict flipped on an unchanged state goes back to Write to split its graph path.
- **Check** (V1 to V16 in [`SKILL.md`](SKILL.md#check)) is the self-check before handoff and the re-check a cold
  reader runs against the spec folder.

The spec is standing: it is compared against on every change. Rationale lives in a linked home, not in the spec. The
decision graph format is in [`references/decision-graph.md`](references/decision-graph.md). The reasons for each rule
are in the research record under [Research](#research).

## Install

Ships with the `cyber-sdd` plugin (not yet published). Install it from this repository's local marketplace;
the skill is then available as `cyber-sdd:spec-controller`.
