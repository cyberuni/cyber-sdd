---
tests:
  - rounds.test.ts
metadata:
  ail: "1.0"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.implements.spec-controller: ../../skills/spec-controller/spec-controller.spec.md
  ail.imports.rounds: ./rounds.ts
  ail.imports.revisions: ../implement/revisions.spec.md
  ail.imports.record: ./record.spec.md
  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd
---

# Rounds: how far a spec's review has gone

The code spec of the rules `spec-controller` runs as `scripts/rules.mjs rounds` and `record round`, and of the check `record
ready` makes of the review (parent R184, R194, R308 to R310). Counting the rounds, refusing one, and saying what the next
grades need no judgment, so they are their own piece, with their code in `src/verdicts/rounds.ts` and their criteria in its
vitest tests. The count and the rethink live in the spec's own verdict record, since a round is often not committed. What
the findings are, and whether the assumption was a good one, stay with the skill.

## Use cases

- **A1** (derived) `spec-controller`, which runs the review of a project spec.
  <!-- ail sdd.from: rounds -->

### **UC1** — Ask whether the next round may start (A1)

<!-- ail sdd.from: rounds; sdd.serves: project-spec#{R308, R309} -->

(derived)

- Trigger (derived) a round of the spec judge is about to run, in this session or a later one.
  <!-- ail sdd.from: rounds -->
- Entry node (derived) `Rn` in the rounds flowchart.
  <!-- ail sdd.from: rounds -->
- Entry points (derived) `rules.mjs rounds --file <record> --spec <project spec>` (primary).
  <!-- ail sdd.from: rounds -->
- Inputs (derived) the project spec and its verdict record.
  <!-- ail sdd.from: rounds -->
- Success (derived) the findings of each round so far, the number of the next, what it grades, and whether it is refused or the review stops.
  <!-- ail sdd.from: rounds -->
- Extensions (derived) none, since a refusal is an outcome.
  <!-- ail sdd.from: rounds -->

### **UC2** — Record what a round, a rethink, or the Council said (A1)

<!-- ail sdd.from: rounds; sdd.serves: project-spec#{R308, R309} -->

(derived)

- Trigger (derived) a round ended, a rethink was made, or the Council said to go on.
  <!-- ail sdd.from: rounds -->
- Entry node (derived) `Rr` in the rounds flowchart.
  <!-- ail sdd.from: rounds -->
- Entry points (derived) `rules.mjs record round --file <record> --spec <project spec>` with `--finding` or `--none`, with `--assumption` and `--showed`, or with `--council` (primary).
  <!-- ail sdd.from: rounds -->
- Inputs (derived) the entry, one a call.
  <!-- ail sdd.from: rounds -->
- Success (derived) the spec's one row in `## Review rounds` holds it, and the reply is UC1's.
  <!-- ail sdd.from: rounds -->
- Extensions (derived) none, since a refusal is an outcome.
  <!-- ail sdd.from: rounds -->

### **UC3** — Decide whether the review lets the spec be recorded ready (A1)

<!-- ail sdd.from: rounds; sdd.serves: project-spec#{R309, R310} -->

(derived)

- Trigger (derived) `record ready` runs on a spec whose own check passes.
  <!-- ail sdd.from: rounds -->
- Entry node (derived) `Rd` in the rounds flowchart.
  <!-- ail sdd.from: rounds -->
- Entry points (derived) `rules.mjs record ready` (primary), with `--accepted-by` and `--left` when the Council accepted findings.
  <!-- ail sdd.from: rounds -->
- Inputs (derived) the review's row, the judge's model, and the questions the spec keeps open.
  <!-- ail sdd.from: rounds -->
- Success (derived) the `Judge` cell of the readiness row, or a refusal with nothing written.
  <!-- ail sdd.from: rounds -->
- Extensions (derived) none, since a refusal is an outcome.
  <!-- ail sdd.from: rounds -->

## Decision graph

```mermaid
flowchart TD
  Rn([The next round of a spec's review]) -->|E1: no review is open| one[Round one, over everything the change touched]
  Rr([An entry of the review]) -->|E2: one entry a call| rw[The spec's one row holds it]
  Rn -->|E3: a round ran before| df[It grades what changed since the text that round graded]
  Rn -->|E4: two rounds left findings, and no rethink is recorded| rf[Refused]
  Rn -->|E5: four rounds left findings| sp[stop is true, and the Council chooses]
  Rn -->|E6: the last round left nothing| one
  Rd([A spec whose own check passes]) -->|E7: the last round left nothing| ok[The judge's model]
  Rd -->|E8: the Council accepted the findings left| ac[The judge's model, the questions that hold the findings, and where the Council said so]
  Rn -->|E9: the spec reads as the last round graded it, and that round left findings| rf
  Rd -->|E10: the spec was edited after the round that left nothing| rn[Refused until a round grades the edit]
```

- **E1** (derived) a spec with no review row, or one whose count the Council just started over, starts at round one with `grade` reading `all`. Asking writes nothing.
  <!-- ail sdd.from: rounds, project-spec#R309 -->
- **E2** (derived) `record round` takes one entry a call: the findings of a round, one `--finding` each or `--none`, with the judge's model; a rethink; or the Council's word. A review is one row keyed by the spec: `Findings` lists how many findings counted in each round, and `Left` and `Judge` hold the last round's findings and model, so a later session finds the count and the findings. An empty finding, a round with no judge's model, and any other mix of entries are refused.
  <!-- ail sdd.from: rounds, record#E36 -->
- **E3** (derived) after a round, `grade` is the `git diff` command from the text that round graded to the spec as it is now. That text is kept as a git blob, named in the `Graded` cell, so an uncommitted change is compared too; where the blob is not there, as in another clone, the command compares from the round's commit.
  <!-- ail sdd.from: project-spec#R309 -->
- **E4** (decided) with two rounds that left findings, `rounds` fails and another round is refused, until `--assumption` and `--showed`, neither empty, are recorded; before two such rounds a rethink is refused. The limits are `revisions.spec.md` E3's and E6's, one rule for both.
  <!-- ail sdd.from: project-spec#R308, revisions#{E3, E6}; sdd.decided-by: cyber-sdd#314 {Q29, O41} -->
- **E5** (decided) with four rounds that left findings, `stop` is true and another is refused, until `--council` records where the Council said to go on. That starts a new count, with no findings and no rethink.
  <!-- ail sdd.from: project-spec#R309; sdd.decided-by: cyber-sdd#314 {Q29, O41} -->
- **E6** (derived) a round that leaves no finding ends the review, so the next round starts a new count; it grades what changed since the text that passed (E3).
  <!-- ail sdd.from: rounds -->
- **E7** (derived) `record ready` is refused when no round is recorded, or when the last left findings, unless the Council accepted them (E8).
  <!-- ail sdd.from: project-spec#{K14, R309} -->
- **E8** (derived) with findings left, `record ready` takes `--accepted-by`, where the Council accepted them, and `--left`, one open question the spec keeps open for each finding; the row's `Judge` cell then names both after the judge's model. Either one missing, a question the spec does not keep open, a count that differs, an acceptance when nothing is left, and an acceptance written into `--judge` are each refused, so no agent records one by accident.
  <!-- ail sdd.from: project-spec#R310 -->
- **E9** (derived) while the spec still reads as the last round graded it and that round left findings, `rounds` fails and another round is refused: a later round grades only what changed, so it would find nothing and pass a spec no one fixed.
  <!-- ail sdd.from: project-spec#R309 -->
- **E10** (derived) when the last round left nothing and the spec no longer reads as that round graded it, `editedSince` is true and `record ready` is refused, so no text is recorded ready that no judge graded.
  <!-- ail sdd.from: project-spec#K14 -->
