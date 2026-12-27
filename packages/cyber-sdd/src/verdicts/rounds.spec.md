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

- **A1** (derived) `spec-controller`, which runs the review of a spec.
  <!-- ail sdd.from: rounds -->

### **UC1** — Ask whether the next round may start (A1)

<!-- ail sdd.from: rounds; sdd.serves: project-spec#{R308, R309} -->

(derived)

- Trigger (derived) a round of the spec judge is about to run, in this session or a later one.
  <!-- ail sdd.from: rounds -->
- Entry node (derived) `Rn` in the rounds flowchart.
  <!-- ail sdd.from: rounds -->
- Entry points (derived) `rules.mjs rounds --file <record> --spec <spec>` (primary).
  <!-- ail sdd.from: rounds -->
- Inputs (derived) the spec and its verdict record.
  <!-- ail sdd.from: rounds -->
- Success (derived) the findings of each round so far, the number of the next, what it grades, and whether it is refused or the review stops.
  <!-- ail sdd.from: rounds -->
- Extensions (derived) none, since a refusal is an outcome.
  <!-- ail sdd.from: rounds -->

- **E15** (derived) `rounds` lists as `changed` the statements added or reworded since the last commit, with each reworded use case field that has no state, as `UC1 Success`, and gives as `brief` the line the judge is told in every round: the `Changed:` list, which findings count, that one the text before the change had too is called older, and how each finding opens.
  <!-- ail sdd.from: project-spec#K14; sdd.why: F70: a real review counted gaps older than the edit, and the brief left out a reworded field -->
- **E16** (derived) a finding may be on the record or the realization beside the spec, so a change of either since the round counts as a fix: another round is taken, and `grade` compares each file that changed.
  <!-- ail sdd.from: E9 -->

### **UC2** — Record what a round, a rethink, or the Council said (A1)

<!-- ail sdd.from: rounds; sdd.serves: project-spec#{R308, R309} -->

(derived)

- Trigger (derived) a round ended, a rethink was made, or the Council said to go on.
  <!-- ail sdd.from: rounds -->
- Entry node (derived) `Rr` in the rounds flowchart.
  <!-- ail sdd.from: rounds -->
- Entry points (derived) `rules.mjs record round --file <record> --spec <spec>` with `--finding`, `--outcome`, `--mechanics`, or `--none`, with `--assumption`, `--showed`, and `--sort`, or with `--council` (primary).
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
  Rr -->|E11: a rethink| so[It sorts each earlier finding]
  Rn -->|E12: statements were moved out| mv[moved lists them]
  Rr -->|E13: a round after the rethink| lb[Each finding is labeled]
  Rr -->|E14: run from outside the project| sr[The spec repository keeps the text]
  Rn -->|E15: the spec holds a change| br[brief names the statements changed]
  Rn -->|E16: only the record was fixed| df
  Rr -->|E17: a finding on text the change left alone| rp[Reported, and it does not count]
  Rr -->|E18: a conflict with a settled statement| rw
  Rr -->|E19: a finding that does not say what it is on| rx[Refused, and nothing is written]
  Rn -->|E20: the caller names the change| br
  Rr -->|E21: a finding the text before the change had too| rp
  Rr -->|E22: the wording of a record entry| rp
```

- **E1** (derived) a spec with no review row, or one whose count the Council just started over, starts at round one with `grade` reading `all`. Asking writes nothing.
  <!-- ail sdd.from: rounds, project-spec#R309 -->
- **E2** (derived) `record round` takes one entry a call: the findings of a round, one `--finding`, `--outcome`, `--mechanics`, or `--older` (E21) each or `--none`, with the judge's model; a rethink; or the Council's word. A review is one row keyed by the spec: `Findings` lists how many findings counted in each round, `Left`, `Reported`, and `Judge` hold the last round’s findings that count, its findings on other text (E17), and its model, so a later session finds the count and the findings, and `Found` holds every finding of the count, each with its label when it has one and a `;` in it written `,`. An empty finding, a round with no judge's model, and any other mix of entries are refused.
  <!-- ail sdd.from: rounds, record#E36, project-spec#R337; sdd.why: takes the findings the judge calls older -->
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
- **E11** (derived) a rethink takes `--sort`, one `outcome` or `mechanics` for each finding of the earlier rounds, in the order `toSort` lists them while the rethink is due; a count that differs or another word is refused with nothing written. The reply gives them as `sorted`, and `move` is true when most are `mechanics`.
  <!-- ail sdd.from: project-spec#{R337, R308} -->
- **E12** (derived) while `for-code.md` beside the spec holds statements, `moved` lists them, for the next round's judge to read for an outcome moved out by mistake.
  <!-- ail sdd.from: project-spec#R335 -->
- **E13** (derived) after the rethink, a finding with no label is refused, so `left` at the stop gives each finding with its label.
  <!-- ail sdd.from: project-spec#{R309, R337} -->
- **E14** (derived) the round's text is kept in, read from, and stamped with the git repository that holds the spec, so a command run from a folder outside the project records the same round.
  <!-- ail sdd.from: E3 -->
- **E17** (derived) while the spec holds a statement added, reworded, or removed since the last commit, each finding opens with the one statement, use case field, or `##` section it is on, and counts only when the change touched that one. One on a use case of which the change touched only some fields is refused, those fields named, until it says which field it is on. A finding on other text is kept in `Reported`, whatever IDs it mentions, and a round whose findings are all of that kind passes. With no statement changed, every finding counts.
  <!-- ail sdd.from: project-spec#K14; sdd.why: F70: a finding on UC1 counted for each of its fields, though the edit touched two -->
- **E18** (derived) a finding that opens with `<one> conflicts with <other>` counts when either side is settled, a statement of another spec among them, or when the change touched either side.
  <!-- ail sdd.from: project-spec#K14 -->
- **E19** (derived) a finding that names no statement, use case, or section of the spec, or that names a section holding statements, is refused with nothing written, and the refusal shows the form.
  <!-- ail sdd.from: E17 -->
- **E20** (derived) `rounds` and `record round` take `--changed`, the statements, use cases, and use case fields of the change, for a change already committed, which the last commit no longer tells.
  <!-- ail sdd.from: E17; sdd.why: F70: a run was refused three times for naming UC1 -->
- **E21** (derived) a finding given with `--older`, one the judge says the text before the change had too, is kept in `Reported` marked `[older]` and does not count, even on a statement the change touched, unless it is a conflict with a settled statement (E18).
  <!-- ail sdd.from: project-spec#K14 -->
- **E22** (derived) a finding that opens with `record <ID>` is on the wording of that statement’s entry in the record file, which is other text than the statement: it is kept in `Reported` and does not count, unless the statement is settled and changed. One that opens with an unsettled statement and names the record file is refused until it says which of the two it is on.
  <!-- ail sdd.from: project-spec#K14 -->
