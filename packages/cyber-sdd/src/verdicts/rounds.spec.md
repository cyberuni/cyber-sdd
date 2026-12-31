---
tests:
  - rounds.test.ts
metadata:
  ail: "0.1"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.implements.spec-controller: ../../skills/spec-controller/spec-controller.spec.md
  ail.imports.rounds: ./rounds.ts
  ail.imports.revisions: ../implement/revisions.spec.md
  ail.imports.record: ./record.spec.md
  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd
---

# Rounds: how far a spec's review has gone

The code spec of the rules `spec-controller` runs as `scripts/rules.mjs rounds` and `record round`, and of the check `record
ready` makes of the review (parent R184, R194, R308 to R310, R343 to R345). Counting the rounds, refusing one, and saying
what the next grades need no judgment, so they are their own piece, with their code in `src/verdicts/rounds.ts` and their criteria in its
vitest tests. The count and the rethink live in the spec's own verdict record, since a round is often not committed. What
the findings are is the judge's to say, and whether the assumption was a good one stays with the skill.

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
- Success (derived) what each round so far left to answer, the limit, the number of the next, what it grades, whether it is a closing read, and whether it is refused or the review stops.
  <!-- ail sdd.from: rounds -->
- Extensions (derived) none, since a refusal is an outcome.
  <!-- ail sdd.from: rounds -->

### **UC2** — Record what a round, a rethink, or the Council said (A1)

<!-- ail sdd.from: rounds; sdd.serves: project-spec#{R308, R309} -->

(derived)

- Trigger (derived) a round ended, a rethink was made, the text was found to stand, or the Council said what to do with what is left.
  <!-- ail sdd.from: rounds -->
- Entry node (derived) `Rr` in the rounds flowchart.
  <!-- ail sdd.from: rounds -->
- Entry points (derived) `rules.mjs record round --file <record> --spec <spec>` with a flag for each finding by its label (E13) or `--none`, with `--assumption` and `--showed`, with `--stands` and `--why`, or with `--council` and `--as` (primary).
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
- Entry points (derived) `rules.mjs record ready` (primary), with `--accepted-by` when the Council accepted the spec, and `--left` for the findings left.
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
  Rn -->|E4: a second failed round since the last rethink, while more may fail| rf[Refused until a rethink is recorded]
  Rn -->|E5: no more rounds may fail, and the closing read left something to answer| sp[stop is true, and the Council answers, asks for more rounds, or changes direction]
  Rn -->|E6: a round that passed with an edit called for, then one that leaves something| fa[One more failed round of the same count]
  Rd([A spec whose own check passes]) -->|E7: the last reading left nothing to answer| ok[The judge's model]
  Rd -->|E8: the Council accepted the spec| ac[The judge's model, the questions that hold any findings left, and where the Council said so]
  Rn -->|E9: the spec reads as the last reading graded it, and that one left the agent something| rf
  Rd -->|E10: the spec was edited after the round that left nothing| rn[Refused until a round grades the edit]
  Rn -->|E12: statements were moved out| mv[moved lists them]
  Rr -->|E13: the findings of a round| lb[Each has a label, and only what the agent answers fails the round]
  Rr -->|E14: run from outside the project| sr[The spec repository keeps the text]
  Rr -->|E15: the answer is that the text stands| ts[The finding is not to answer any more]
  Rn -->|E16: the text changed after a pass whose count stays open, or no more rounds may fail| cr[The next reading is a closing read]
  Rn -->|E17: any call| li[The limit, and the layer that set it]
  Rn -->|E18: an earlier version wrote the row| ol[The review goes on, with the rounds it recorded]
  Rr -->|E19: a finding of a round| on[It begins with the statement it is on, or none]
  Rn -->|E20: the last reading left findings| td[todo says what each calls for]
  Rn -->|E22: any call| rdd[readerDue says whether the independent reader is called for]
  Rr -->|E23: the Council asks for more rounds or changes direction in an open review| nc[A new count starts]
```

- **E1** (derived) a spec with no review row, or one whose count the Council just started over, starts at round one with `grade` reading `all`. Asking writes nothing.
  <!-- ail sdd.from: rounds, project-spec#R309 -->
- **E2** (derived) `record round` takes one entry a call: the findings of a round, each by its label (E13), or `--none`, with the judge's model; a rethink; the answer that the text stands (E15); or the Council's word, with `--as` saying whether it is `answers`, `more-rounds`, or `direction` (E5). A review is one row keyed by the spec: `Findings` lists how many findings each round left for the agent to answer, `Closing` how many each closing read after the last round that may fail left to answer, with `answered` where the Council's answers came and `rethought` where a rethink after them did (E16), `Left` and `Judge` hold the last reading's findings, with each earlier one that still waits for the Council (E13) or, marked `owed` after its label, is still to act on (E6), and its model, so a later session finds the count and the findings, `Assumption` and `Showed` hold each rethink, and `Found` holds every finding of the count, each with its label and a `;` in it written `,`, after `closed counts: <n> failed` once a count of the review ended (E6), which an earlier version keeps through its rounds and shows as one more finding. An empty finding, a round with no judge's model, and any other mix of entries are refused.
  <!-- ail sdd.from: rounds, record#E36, project-spec#R337 -->
- **E3** (derived) after a round, `grade` is the `git diff` command from the text that round graded to the spec as it is now. That text is kept as a git blob, named in the `Graded` cell, so an uncommitted change is compared too; where the blob is not there, as in another clone, the command compares from the round's commit.
  <!-- ail sdd.from: project-spec#R309 -->
- **E4** (approved) after each second failed round, while more may fail, `rounds` fails and another round is refused, until `--assumption` and `--showed`, neither empty, are recorded; before two such rounds a rethink is refused. When the first is due is one rule with `revisions.spec.md` E6.
  <!-- ail sdd.from: project-spec#R308, revisions#E6; sdd.decided-by: cyber-sdd#314 {Q29, O41}, cyber-sdd#445 {Q210, O456, Q211, O451} -->
- **E5** (accepted) with as many failed rounds as the setting allows (parent R344), another round is refused and a closing read is due. When that read left something to answer, `stop` is true, until `--council` records the Council's answers, which are then due a closing read, or where it asked for more rounds or changed direction. Only the last two start a new count, with no findings and no rethink. What the closing read of the answers returns stops the review again when it is the Council's to answer; what is the agent's stops it only at the fourth failure after the answers, or at the limit when that is smaller (E16).
  <!-- ail from: project-spec#{R309, R344, R345}, cyber-sdd#492; sdd.decided-by: cyber-sdd#314 {Q29, O41}, cyber-sdd#445 {Q210, O456, Q211, O451, Q213, O458}, Council 2026-12-31 Q5 -->
- **E6** (derived) a round that leaves the agent nothing to answer passed. Its count ends only when that last reading called for no edit and no finding waits for the Council (parent R345), both read from the review's row and not from the spec as it is now: by their labels and by whether it was a closing read, none of its findings asks for a change of the spec, as none does that stands, that is `--unmet`, or that is an inside or wording one of a closing read. A round over text changed at most under `## Open questions` since the last reading keeps in `Left` each inside or wording finding that was still to act on, marked `owed`, whichever question closed, so it ends no count; a round over any other change keeps none. An inside finding still to act on whose settled statement an open question names waits for the Council to let the statement move: `Left` keeps it under that question while the question is open, and its count does not end. A question that names a statement of a finding no longer in `Left` holds no count open. Such a count, one that had stopped too, closes when the first round over text changed outside `## Open questions` is recorded: from such a change until then `rounds` gives round one, with `grade` the change since the passed text, and that round starts a new count with no findings and no rethink. `closed` gives the failed rounds of the counts that ended since the spec was last recorded ready, however each ended. Any other pass ends no count: a later round that leaves something is one more failed round of the same count. A count also ends with the readiness row (`record.spec.md` E37), or when the Council asks for more rounds or changes direction (E23).
  <!-- ail from: rounds, project-spec#R345, record#E37, cyber-sdd#492 -->
- **E7** (derived) `record ready` is refused when no round is recorded, or when the last reading left something to answer, unless the Council accepted it (E8).
  <!-- ail sdd.from: project-spec#{K14, R309, R343} -->
- **E8** (derived) `record ready` takes `--accepted-by`, where the Council accepted the spec, and, with something left to answer, `--left`, one open question the spec keeps open for each finding to answer; the row's `Judge` cell then names where, and those questions, after the judge's model. With nothing left to answer it takes `--accepted-by` alone, only once the review has stopped since its count began, and the `Judge` cell names where with no question. Once the review has so stopped, an accepted row is written also while a reader run is called for (`record.spec.md` E46), and names each intent item the reader has not read as it now stands. `--left` with no `--accepted-by` or with nothing left, something left with no `--left`, a question the spec does not keep open, a count that differs, an acceptance when nothing is left and the review never stopped, one given while the closing read after the last round that may fail is due, or after an edit that no judge has read, beyond the questions `--left` names, and an acceptance written into `--judge` are each refused, so no agent records one by accident. With nothing left, the spec is exactly the text that was read, by the name git gives it, so neither the line ends of a checkout nor a text git dropped refuses a spec no one edited. A refusal for such an edit names a way on that works: taking the edit out always does; at a stop, where no round runs, recording the Council's answers and then their closing read; where the edit starts a new count (E6), a read of it and then `record ready` on the judge's pass; else a read of it in the same count and then the acceptance.
  <!-- ail from: project-spec#{R310, R345}, cyber-sdd#492 -->
- **E9** (derived) while the spec still reads as the last reading graded it and that reading left the agent something to answer, `rounds` fails and another round is refused: a later round grades only what changed, so it would find nothing and pass a spec no one fixed. A finding whose answer is that the text stands (E15) is not to answer any more. The Council's answers are due their closing read whether or not they changed the text.
  <!-- ail sdd.from: project-spec#{R309, R345} -->
- **E10** (derived) when the last round left nothing and the spec no longer reads as that round graded it, `editedSince` is true and `record ready` is refused, so no text is recorded ready that no judge graded.
  <!-- ail sdd.from: project-spec#K14 -->
- **E12** (derived) while `for-code.md` beside the spec holds statements, `moved` lists them, for the next round's judge to read for an outcome moved out by mistake.
  <!-- ail sdd.from: project-spec#R335 -->
- **E13** (derived) from the first round on, each finding has one label: `--case`, or `--data-case` when data can be lost or exposed, `--fault`, or `--unmet` when the program breaks a settled statement, `--inside`, or `--wording`. A case and a fault are the agent's to answer. One whose text begins with the ID of a question of the spec, as `Q5: `, goes by what the spec says of that question. When it is open, and does more than ask to confirm an assumed statement (parent K14), the finding waits for the Council. It fails no round. It stays in `left`, `waiting` lists the question, and `next` names it, after each later round and when a new count starts, since a later round grades only what changed. It leaves `waiting` once the spec no longer holds the question open, because it was answered or the Council chose to keep it open, and leaves `left` with the closing read of that edit. `waiting` also lists an open question that names a statement of a finding of `left` still to act on, and one that an inside finding waits under (E6), which stays in `left` until the question closes and the edit of the answer is read. The next case or fault recorded under an open question takes the place of the one that waits. A case or fault recorded under a question the Council chose to keep open is one where the text stands (E15), so it does not wait. A case or fault under any other ID is refused. The row keeps the label before each finding, so `left` gives it.
  <!-- ail sdd.from: project-spec#{R309, R337, R343} -->
- **E14** (derived) the round's text is kept in, read from, and stamped with the git repository that holds the spec, so a command run from a folder outside the project records the same round.
  <!-- ail sdd.from: E3 -->
- **E15** (derived) `--stands <n>` with `--why` records that the text stands as the answer to finding `<n>` of `left`. The finding is then not to answer: a reading with nothing else to answer has passed, and calls for no other round. A program fault takes the answer alone. Any other finding is contested, so it also takes `--approved-by`, where the Council ruled that the text stands. A number `left` does not have, a finding that is not to answer, an empty reason, and any such answer once the review stopped (E5), save when a case for the Council in a closing read of its answers stopped it before the fourth such failure, or the smaller limit (E16), are refused.
  <!-- ail sdd.from: project-spec#{R309, R251, R274}, spec-controller#E141 -->
- **E16** (derived) `closing` is true when the next reading is a closing read: the text changed after a round that passed and whose count stays open (E6), or no more rounds may fail. While more may fail, one that leaves the agent something is a failed round (E6). After the Council's answers (E5), one that leaves something for the agent alone does not stop the review while fewer than four such reads since those answers have failed, or fewer than `limit` when that is smaller: the agent answers it, and another closing read is due, which checks only that the text says the answer and conflicts with nothing else, until one leaves nothing. After each second such failure a rethink is due, and the next read is refused until it is recorded. The fourth such failure, or the one at `limit` when smaller, stops the review, with all that is left the Council's (parent R345), and each later answer begins this count again. A case for the Council in any of these reads before the fourth such failure, or the smaller limit, stops the review again, for that case only: `next` gives the Council what is its to answer and leaves the agent the rest.
  <!-- ail from: project-spec#R345, E5, cyber-sdd#492; sdd.why: parent R345 has what the closing read of the Council's answers returns answered as R343 says, by the agent or by the Council -->
- **E17** (derived) `limit` is how many rounds may fail: the `specReviewRounds` that `config.spec.md` UC1 reads for the repository that holds the spec, and `limitFrom` is the layer that set it, `repo`, `user`, or `default`. The row keeps both from the first entry of a count, so a change of the setting reaches the next count only.
  <!-- ail sdd.from: project-spec#{R344, R309}, E14 -->
- **E18** (derived) a review whose row an earlier version wrote goes on where it was: its row holds no limit, so it takes the setting's as it is now; the rounds it recorded count as they stand; and the findings it recorded are asked for no label, while each later one has its label (E13).
  <!-- ail sdd.from: project-spec#{R309, R344}, record#E36 -->
- **E19** (derived) each finding begins with the statement it is on: `R3: `, or `R3, R4: ` for several, or `none: ` when it is on no statement of the spec, such as an actor the spec leaves out. The ID of the question it waits under (E13) comes before it, as `Q5: R3: `. A finding without it, one that names an ID the spec does not have and no review moved out of it (E12), or one whose question comes after its statement, is refused. So a script knows which statement a finding is on without reading its text. A finding an earlier version recorded without it is on each statement its text names.
  <!-- ail sdd.from: spec-controller#E179, project-spec#R343 -->
- **E20** (derived) `todo` says what each finding of `left` calls for that neither the row nor the spec shows answered, by its number there and with the statements it is on (E19). It follows the path of a finding in `spec-controller.spec.md` as far as the row and the spec decide it: whether the finding is to answer; whether its reading was a closing read, which leaves an inside or a wording one of its own as it is, and not one marked `owed` (E6); whether the Council or the agent answers it; and, of an inside one, whether its statement is settled. A finding that waits for the Council carries the whole question, with its recommendation. What the answer is stays with the skill. A finding whose statements all left the spec calls for nothing more, but a case or a fault on one that a review moved out (E12) does. Whether an edit of the statement answered a finding is not in the row, so `todo` gives it until the next reading. An inside one on no statement, such as on a use case, is taken out of the text it names, since `hold` takes statements only. In a Ready call, which changes no statement, what it says to do to the spec is for Write.
  <!-- ail sdd.from: spec-controller#{E180, E182, E185, E178, E171, E169} -->
- **E22** (assumed) `readerDue` is true when `record ready`, with no acceptance, would refuse for want of a reader run (`record.spec.md` E46), and the reply then says which intent items the run reads: those changed since the last recorded run, or all of them. A reworded item is given with its words now and, in `was`, the words it had; a removed one with the words it had. Words that git no longer has are left out, and the run is not made whole for it.
  <!-- ail from: cyber-sdd#492 -->
- **E23** (derived) `record round --council` with `--as more-rounds` or `--as direction` is taken in any open review, one with a round recorded in this count, whether it is still going on, has passed, has stopped, or waits for a closing read, and starts a new count. With no round recorded it is refused. `--as answers` is taken only once the review has stopped.
  <!-- ail from: project-spec#R345 -->
