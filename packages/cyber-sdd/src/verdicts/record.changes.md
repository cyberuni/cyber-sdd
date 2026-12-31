# Changes

The record of the statements of `record.spec.md` (parent R292).

## A1

Record before 2026-12-18: (induced, from `record.ts`)

## A2

Record before 2026-12-18: (induced, from `record.ts`)

Updated through the command: text.

## UC1.1

Record before 2026-12-18: (induced, from `record.ts`)

## UC4.1

Record before 2026-12-18: (directed, the Council 2026-12-09, Q230 O354)

## UC4.2

Record before 2026-12-18: (directed, the Council 2026-12-13, Q214 O11; revised by the Council 2026-12-14, Q27 O77, parent R278)

## E1

Record before 2026-12-18: (induced, from `code-controller.spec.md` record paragraph, parent R178, R196, `code-controller` step 8, the fixtures `*.verdicts.md` of the eval cases)

## E2

Record before 2026-12-18: (assumed)

## E3

Record before 2026-12-18: (induced, from `spec-controller` `controller.md` Verdict record, `spec-controller.spec.md` E77, parent R173, R196, the fixtures `.agents/spec/<feature>/verdicts.md`)

## E4

Record before 2026-12-18: (induced, from `spec-controller` `controller.md` Verdict record, `spec-controller.spec.md` E79, parent R212)

## E5

Record before 2026-12-18: (induced, from `code-controller.spec.md` record paragraph, parent R196)

E36 adds a row that rests on no input. Updated through the command: text.

## E6

Record before 2026-12-18: (induced, from the fixtures)

State changed from induced to assumed by the migration, as the Council decided (cyber-sdd#289 Q130 O327): its old parenthesis above is the record of what it was.

## E7

Record before 2026-12-18: (induced, from `code-controller` step 8, `spec-controller` `controller.md`, parent R195)

Revised with E31 (cyber-sdd#296): the rows it drops are the exception. Updated through the command: text.

## E8

Record before 2026-12-18: (induced, from `spec-controller` `controller.md`)

Revised with E31 (cyber-sdd#296): the rows it drops are the exception. Updated through the command: text.

E37 drops one more row. Updated through the command: text.

cyber-sdd#492 design (2026-12-30): E46 writes the reader row when a readiness row or a round is written.

## E9

Record before 2026-12-18: (assumed)

## E10

Record before 2026-12-18: (induced, from `code-controller` step 8, `spec-controller` `controller.md`, parent R196, the fixtures)

## E11

Record before 2026-12-18: (induced, from parent R196, `hash.spec.md` UC1)

Updated through the command: text.

## E12

Record before 2026-12-18: (assumed)

## E13

Record before 2026-12-18: (induced, from parent R173, R174, `code-controller` step 8, `controller.md`)

## E14

Record before 2026-12-18: (induced, from parent R178)

## E15

Record before 2026-12-18: (induced, from parent R173, `code-controller` steps 7 and 9)

## E16

Record before 2026-12-18: (induced, from `spec-controller` `controller.md`, parent R208, R212)

## E17

Record before 2026-12-18: (induced, from `spec-controller` `controller.md`, `spec-controller.spec.md` E79)

## E18

Record before 2026-12-18: (induced, from `spec-controller` `controller.md`)

## E19

Record before 2026-12-18: (induced, from `code-controller` step 8)

Eval gate-holds of 2026-12-23 failed 3 of 3: one run gave no unsettled statement for an assumed criterion and the script wrote `none`; two wrote it wrong first. Whether the criterion is unsettled is read from its spec, so the script adds it. Updated through the command: text.

## E20

Record before 2026-12-18: (assumed)

## E21

Record before 2026-12-18: (assumed)

## E22

Record before 2026-12-18: (assumed)

## E23

Record before 2026-12-18: (assumed)

## E24

Record before 2026-12-18: (assumed)

## E25

Record before 2026-12-18: (assumed)

## E26

Directed by the Council 2026-12-09, Q230 O354, revised 2026-12-13 (Q214 O11) and 2026-12-14 (Q27 O77, parent R278); the revising decision was restored after a migration lost it. On cyber-sdd#376, hashing the whole file let a change of form stale the row, so it hashes what the README says. The Council answered "ok" to "Should sdd-376 build O1, O4, O9 and O10?"

Updated through the command: text.

Council 2026-12-26, "ok" to the today and after of this statement, so that K14 as changed holds

## E27

Record before 2026-12-18: (directed, the Council 2026-12-09, Q230 O354)

## E28

Record before 2026-12-18: (assumed)

## E29

Record before 2026-12-18: (assumed, from parent R238; a bug found 2026-12-13: a row written from the spec folder was not found from the repository root)

cyber-sdd#376: the Inputs entry is prefixed `statements:`, so it is not read as a file or as a statement or section (hash.spec.md E8, E9), and an older version reads it as missing, so stale. Updated through the command: text.

## E30

Record before 2026-12-18: (directed, the Council 2026-12-13, Q214 O11, parent R247; revised by the Council 2026-12-14, Q27 O77, parent R278)

## UC1

Record before 2026-12-21: the heading `### UC1 — Record a code verdict (A1)`, now `### **UC1** (induced) — Record a code verdict (A1)`.

Record before 2026-12-21: the bullet `- **serves:** implement#R102`, whose items moved to sdd.serves.

## UC2

Record before 2026-12-21: the heading `### UC2 — Record a project verdict (A2)`, now `### **UC2** (induced) — Record a project verdict (A2)`.

Record before 2026-12-21: the bullet `- **serves:** implement#R102`, whose items moved to sdd.serves.

## UC3

Record before 2026-12-21: the heading `### UC3 — Record or clear the Oracle's thin finding (A2)`, now `### **UC3** (induced) — Record or clear the Oracle's thin finding (A2)`.

Record before 2026-12-21: the bullet `- **serves:** implement#R102`, whose items moved to sdd.serves.

## UC4

Record before 2026-12-21: the heading `### UC4 — Record a passing readiness check (A2)`, now `### **UC4** (induced) — Record a passing readiness check (A2)`.

Record before 2026-12-21: the bullet `- **serves:** project-spec#R238`, whose items moved to sdd.serves.

## E31

Created for cyber-sdd#296, a bug report: the row of R4, split into R23 and R24, stayed in the record and read as stale. `rules.mjs remove` drops the row of the statement it removes; this covers a statement removed any other way.

## E32

Created for cyber-sdd#299: a passing test may check the old meaning.

## E33

Created for cyber-sdd#299: `Reason` is the column that says why a verdict stands.

## E34

Created for cyber-sdd#299: without it, a `strained` row between the edit and the `holds` hides the change.

## E35

Created for cyber-sdd#299.

## UC1.2

Created for cyber-sdd#299.

## E36

From R309: the count must outlive the session, and the record is where a spec's grading is already kept.

The last round's findings and judge are kept too. Updated through the command: text.

cyber-sdd#413: the review row keeps every finding of the count and how they were sorted.

Updated through the command: text.

cyber-sdd#445: the count keeps its limit and its closing reads, and nothing is sorted any more.

## E37

From R309: a new review counts from its first round.

## E38

Eval gate-holds of 2026-12-23 failed 3 of 3: one run keyed a row `src/archive.spec.md#E2`, which also passed by the recheck of E32.

Updated through the command: text.

## E39

Eval gate-holds of 2026-12-23 failed 3 of 3: two runs gave `test/archive.test.js: E1` as the case, which does not name the test.

## E40

The script does not guess between titles; the caller picks from the list.

## E41

Eval gate-holds of 2026-12-23 failed 3 of 3: one run recorded a `holds` on an assumed criterion and its reply never said so.

## E42

An eval run of 2026-12 recorded rows of missing hashes from the wrong folder, with no warning.

## E43

cyber-sdd#315, eval round 2: a gate run left out the model that judged an eval case, which code-controller.spec.md E45 asks for.

Cites code-controller.spec.md E45, the rule it applies, not this file's E29. Updated through the command: added sdd.from code-controller#E45; removed sdd.from E29.

## E44

Created from the eval recheck of 2026-12-23: a run left out a `known-failing` row because it needs a `--reason`, "which I didn't invent".

## E45

Created from the eval recheck of 2026-12-23: a run left out a `known-failing` row because it needs a `--reason`, "which I didn't invent".

## E46

Derived from parent K14 (Council 2026-12-25). Induced from src/verdicts/reader.ts, with its tests in skill-scripts/rules.test.ts.

Updated through the command: text.

cyber-sdd#492 F9 and F10: a changed non-goal called for a new run over the whole spec, also after a closing read had passed it.

cyber-sdd#492 design (2026-12-30): per-item baseline in place of the non-goal ID list of the first build (review D2, D3, D6). An unsettled non-goal that is added calls for a run, and the readiness row and each round keep the baseline current.

cyber-sdd#492 (2026-12-30): a released version refuses a record with a column it does not name, so the items go in the Intent cell, which it reads as a hash that does not match.

Updated through the command: text.

cyber-sdd#492 Q6 and Q9 (Council 2026-12-31): a later run reads only the changed items, and an acceptance after a stop needs no run. cyber-sdd#492 Q9 (Council 2026-12-31): acceptance after a stop writes the row while a run is called for.

cyber-sdd#492 review of 2026-12-31: states when a review stops and when a count ends, so the statement gives one result.

cyber-sdd#492, from the final review: the baseline moved with a round and a readiness row, but where its words are did not, so what was later removed had none. In another clone, or once git drops the blob, a later commit has them. Also: where the words are moves with the baseline.
