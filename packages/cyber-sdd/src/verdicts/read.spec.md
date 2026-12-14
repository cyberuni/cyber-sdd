---
implements:
  - ../../.agents/spec/README.md
  - ../../skills/code-controller/code-controller.spec.md
  - ../../skills/implement-workflow/implement-workflow.spec.md
tests:
  - read.test.ts
---

# Read: what a verdict record says about its rows

The functional spec of two reads of a verdict record, `scripts/rules.mjs stale --file` and `known-issues` (parent
R173, R176, R184, R196, R212). `hash.spec.md` decides whether the `Inputs` cell a caller hands over still stands; the
caller still had to find the row and its cell. These reads take the record, so the agent hands over a path and reads an
answer. They need no judgment, so they are their own piece, with their code in `src/verdicts/read.ts` and their
criteria in its vitest tests (parent R194). A row the Council gave, `declined` or `known-issue`, is read differently
(parent R215): it stands until its criterion's own statement changes, so the rule reads that one input and no other.

- A1 (induced, from `read.ts`) `implement-workflow`, which sends the Oracle's thin marks that still stand with the Ask for verdicts, and lists a feature's
  known issues when work on it resumes.
- A2 (induced, from `read.ts`) `code-controller`, which checks a standing row before trusting it.
- A3 (assumed, from Q227 O353) `sdd`, the interpreter, which reads whether a spec's readiness record stands before
  the lookup.

## Use cases

### UC1 — Decide whether the rows of a record still stand (A1, A2)

- **Trigger:** the workflow reads the design spec's mark rows before an Ask, or `code-controller` is about to trust a standing
  row.
- **Entry node:** `S` in the read flowchart.
- **Entry points:** `rules.mjs stale --file <record> --marks`, and `rules.mjs stale --file <record> --criterion <id>`
  (primary).
- **Inputs:** the record's path and, for a verdict row, its criterion; the files the row hashes are read as they are now.
- **Success:** for the marks, each mark row's staleness and the criteria whose mark stands, with the words
  `thin: R1, R2` for the Ask; for a verdict row, its staleness; for a `declined` or `known-issue` row, whether it
  stands, or that its statement changed so the caller asks the Council again.
- **serves:** implement#R102
- **Extensions:**
  - UC1.1 (induced, from `read.ts`) The record has no row for the criterion, or no such file: nothing is decided, and the error names it (E4).

### UC2 — List a feature's known issues (A1)

- **Trigger:** work on a feature resumes, by `/sdd:sdd resume`, or a request to `/sdd:sdd` that changes the feature.
- **Entry node:** `K` in the read flowchart.
- **Entry points:** `rules.mjs known-issues <record or folder>...` (primary).
- **Inputs:** the paths of the feature's verdict records: files, or folders searched for `verdicts.md` and
  `<name>.verdicts.md`.
- **Success:** each criterion whose row reads `known-issue`, with the Council's reason, the record it is in, and its case
  for a functional row; and none when there is none.
- **serves:** session#R47
- **Extensions:** none.

### UC3 — Decide whether a spec's readiness record still stands (A3)

- **Trigger:** a request changed no set, and the interpreter reads whether the spec is still ready before the lookup
  (sdd R237).
- **Entry node:** `Y` in the read flowchart.
- **Entry points:** `rules.mjs stale --file <record> --ready --spec <design spec>` (primary).
- **Inputs:** the design spec's record and the spec; the spec is read as it is now.
- **Success:** whether a readiness row is recorded for the spec, whether it records a spec judge's pass, and whether it
  still stands, with what the caller does next.
- **serves:** sdd#R237
- **Extensions:** none.

## Decision graph

```mermaid
flowchart TD
  S([A record's rows])
  S -->|E1: a verdict row not given by the Council| vs[Stale or standing, by hash.spec.md]
  S -->|E9: a declined or known-issue row| cr{Its criterion's own statement, the one input read}
  cr -->|E10: unchanged| cs[The row stands, whatever else changed]
  cr -->|E11: changed| cn[The row no longer stands, and the caller asks the Council again]
  cr -->|E12: no statement to compare| cu[The row does not stand, assumed]
  S -->|E2: each coverage mark row| ms[Stale or standing, by hash.spec.md]
  ms -->|E3: the criteria whose mark stands| ask[Listed as thin: R1, R2 for the Ask]
  S -->|E4: no such row or file| er[An error naming it]
  K([The records of a feature])
  K -->|E5: a row reads known-issue| li[Listed with its reason]
  K -->|E6: no row does| no[None listed]
  K -->|E7: a folder| fd[Searched for verdicts.md and name.verdicts.md files]
  K -->|E8: a stale row| st[Listed all the same]
  Y([A spec's readiness row])
  Y -->|E13: the spec's statements hash as recorded| ys[It stands: the spec is ready]
  Y -->|E14: no record, or no row for the spec| yn[No standing record: check readiness]
  Y -->|E15: the statements hash differently| yst[Stale: check readiness]
  Y -->|E16: the row records no spec judge's pass| yj[Stale: have the spec judged]
  Y -->|E17: any folder the command runs in| yp[Paths read from the record's folder]
```

- E1 (induced, from code-controller.spec.md record paragraph, parent R196) a verdict row, except E9's, stands only while every input it
  records still hashes as recorded; the rule reads the row's `Inputs` cell from the record and decides as `stale
  --recorded` does, so no agent copies the cell.
- E2 (induced, from implement-workflow.spec.md E114, parent R212) a coverage mark row is decided the same way, since it records the
  hashes of the design spec and the realization it rests on.
- E3 (induced, from implement-workflow.spec.md E114) the marks that are not stale are the ones the workflow sends with the Ask, as
  `thin: R1`; a stale mark, or one that records no hashes, is left out.
- E4 (assumed) a criterion with no row in the record, or a record that does not exist, is an error, so a mistyped
  criterion never reads as a standing row.
- E5 (induced, from sdd.spec.md E98, parent R173; source revised by an agent, 2026-12-09: E98 moved to sdd.spec.md) each criterion whose row reads `known-issue` is listed, with the
  reason the Council gave.
- E6 (induced, from sdd.spec.md E99; source revised by an agent, 2026-12-09) a feature with no known issue lists none.
- E7 (assumed) a folder named is searched, however deep, for `verdicts.md` and `<name>.verdicts.md`, leaving out `.git`
  and `node_modules`, and each file is listed once however many paths reach it.
- E8 (assumed) a known issue is listed whether or not its row is stale: sdd.spec.md E98 lists every known issue, and
  one whose statement changed is on its way back to the Council (E11), so staleness plays no part in the list.
- E9 (directed, the Council 2026-12-08, Q168 O190; from parent R215, code-controller.spec.md E57, E58, E115) a row whose verdict
  is `declined` or `known-issue` is decided by its criterion's own statement alone: the `Inputs` entry
  `<spec file>#<ID>` for that criterion. No other input is read, so a change to its code, its check, or any other input
  does not stale it.
- E10 (directed, the Council 2026-12-08, Q168 O190; from parent R215) while that statement hashes as recorded, the row
  stands: `stale` is false, and the output says the row stands.
- E11 (directed, the Council 2026-12-08, Q168 O190; from parent R215) when that statement hashes differently, the row
  no longer stands: `stale` is true, `changed` names the statement entry, and the output says its statement changed, so
  the caller asks the Council again.
- E12 (assumed) a row with no part entry for its criterion is decided conservatively: a change to a whole Markdown
  file it hashed, taken to be its spec file, counts as a statement change (E11); a row that hashes neither a part nor a
  Markdown file, or records no hashes, does not stand, and `unknown` is true.
- E13 (directed, the Council 2026-12-09, Q227 O353) a readiness row stands while the spec's statements hash as
  recorded, whatever commits came since, and the reply says the spec is ready.
- E14 (assumed, from Q227 O353) a spec with no record, or with no readiness row in it, has no standing record: it reads
  as stale, not as an error, and the reply says to check readiness.
- E15 (directed, the Council 2026-12-09, Q227 O353) a readiness row is stale when the spec's statements hash
  differently, and the reply says to check readiness.
- E16 (directed, the Council 2026-12-13, Q214 O11, parent K14, R238, R247; revised by the Council 2026-12-14, Q27 O77,
  parent R278) a readiness row that records no spec judge's pass does not stand: `stale` is true, `judged` is false,
  and the reply says to have the spec judged. A `Judge` cell that is empty or reads `self-judged` records no judge's
  pass, since a judge always runs on a subagent.
- E17 (assumed, from E13) the spec named by `--spec` and the row's paths are read from the record's folder, so the
  row is found, and its hashes compared, from whatever folder the command runs in.
