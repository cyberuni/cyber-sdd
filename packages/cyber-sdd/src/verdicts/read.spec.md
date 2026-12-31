---
tests:
  - read.test.ts
metadata:
  ail: "0.1"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.implements.code-controller: ../../skills/code-controller/code-controller.spec.md
  ail.implements.implement-workflow: ../../skills/implement-workflow/implement-workflow.spec.md
  ail.imports.read: ./read.ts
  ail.imports.sdd: ../../skills/sdd/sdd.spec.md
  ail.imports.implement: ../../.agents/spec/implement/README.md
  ail.imports.session: ../../.agents/spec/session/README.md
  ail.imports.sdd-design: ../../.agents/spec/sdd/README.md
  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd
---

# Read: what a verdict record says about its rows

The code spec of two reads of a verdict record, `scripts/rules.mjs stale --file` and `known-issues` (parent
R173, R176, R184, R196, R212). `hash.spec.md` decides whether the `Inputs` cell a caller hands over still stands; the
caller still had to find the row and its cell. These reads take the record, so the agent hands over a path and reads an
answer. They need no judgment, so they are their own piece, with their code in `src/verdicts/read.ts` and their
criteria in its vitest tests (parent R194). A row the Council gave, `declined` or `known-issue`, is read differently
(parent R215): it stands until its criterion's own statement changes, so the rule reads that one input and no other.

- **A1** (derived) `implement-workflow`, which sends the Oracle's thin marks that still stand with the Ask for verdicts, and lists a feature's
  known issues when work on it resumes.
  <!-- ail sdd.from: read -->
- **A2** (derived) `code-controller`, which checks a standing row before trusting it.
  <!-- ail sdd.from: read -->
- **A3** (assumed) `sdd`, the interpreter, which reads whether a spec's readiness record stands before
  the lookup.
  <!-- ail sdd.decided-by: Council 2026-12-09 {Q227, O353} -->

## Use cases

### **UC1** — Decide whether the rows of a record still stand (A1, A2)

<!-- ail sdd.from: read; sdd.serves: implement#R102 -->

(derived)

- **Trigger:** the workflow reads the spec's mark rows before an Ask, or `code-controller` is about to trust a standing
  row.
- **Entry node:** `S` in the read flowchart.
- **Entry points:** `rules.mjs stale --file <record> --marks`, and `rules.mjs stale --file <record> --criterion <id>`
  (primary).
- **Inputs:** the record's path and, for a verdict row, its criterion; the files the row hashes are read as they are now.
- **Success:** for the marks, each mark row's staleness and the criteria whose mark stands, with the words
  `thin: R1, R2` for the Ask; for a verdict row, its staleness; for a `declined` or `known-issue` row, whether it
  stands, or that its statement changed so the caller asks the Council again.
- **Extensions:**
  - **UC1.1** (derived) The record has no row for the criterion, or no such file: nothing is decided, and the error names it (E4).
    <!-- ail sdd.from: read -->

### **UC2** — List a feature's known issues (A1)

<!-- ail sdd.from: read; sdd.serves: session#R47 -->

(derived)

- **Trigger:** work on a feature resumes, by `/cyber-sdd:sdd resume`, or a request to `/cyber-sdd:sdd` that changes the feature.
- **Entry node:** `K` in the read flowchart.
- **Entry points:** `rules.mjs known-issues <record or folder>...` (primary).
- **Inputs:** the paths of the feature's verdict records: files, or folders searched for `verdicts.md` and
  `<name>.verdicts.md`.
- **Success:** each criterion whose row reads `known-issue`, with the Council's reason, the record it is in, and its case
  for a code row; and none when there is none.
- **Extensions:** none.

### **UC3** — Decide whether a spec's readiness record still stands (A3)

<!-- ail sdd.from: read; sdd.serves: sdd-design#R237 -->

(derived)

- **Trigger:** a request changed no set, and the interpreter reads whether the spec is still ready before the lookup
  (sdd R237).
- **Entry node:** `Y` in the read flowchart.
- **Entry points:** `rules.mjs stale --file <record> --ready --spec <spec>` (primary).
- **Inputs:** the spec's record and the spec; the spec is read as it is now.
- **Success:** whether a readiness row is recorded for the spec, whether it records a spec judge's pass, and whether it
  still stands, with what the caller does next.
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
  Y -->|E18: the row records the Council's acceptance| ya[It stands, on the Council's word, with the findings left named]
  S -->|E19: a criterion named with the path of its spec| bi[Read as its bare ID, in the row and in the call]
  yn -->|E20: the request asks to create what the Ask found a feature for| yo[The Council picks first: update that feature or create a new one]
  Y -->|E21: the readiness script no longer passes| yf[Stale, naming each failing check]
```

- **E1** (derived) a verdict row, except E9's, stands only while every input it
  records still hashes as recorded; the rule reads the row's `Inputs` cell from the record and decides as `stale
  --recorded` does, so no agent copies the cell.
  <!-- ail sdd.from: project-spec#R196, code-controller -->
- **E2** (derived) a coverage mark row is decided the same way, since it records the hashes of the spec and the realization it rests on.
  <!-- ail sdd.from: implement-workflow#E114, project-spec#R212 -->
- **E3** (derived) the marks that are not stale are the ones the workflow sends with the Ask, as
  `thin: R1`; a stale mark, or one that records no hashes, is left out.
  <!-- ail sdd.from: implement-workflow#E114 -->
- **E4** (assumed) a criterion with no row in the record, or a record that does not exist, is an error, so a mistyped
  criterion never reads as a standing row.
  <!-- ail -->
- **E5** (derived) each criterion whose row reads `known-issue` is listed, with the
  reason the Council gave.
  <!-- ail sdd.from: sdd#E98, project-spec#R173; sdd.why: E98 moved to sdd.spec.md -->
- **E6** (derived) a feature with no known issue lists none.
  <!-- ail sdd.from: sdd#E99 -->
- **E7** (assumed) a folder named is searched, however deep, for `verdicts.md` and `<name>.verdicts.md`, leaving out `.git`
  and `node_modules`, and each file is listed once however many paths reach it.
  <!-- ail -->
- **E8** (assumed) a known issue is listed whether or not its row is stale: sdd.spec.md E98 lists every known issue, and
  one whose statement changed is on its way back to the Council (E11), so staleness plays no part in the list.
  <!-- ail -->
- **E9** (decided) a row whose verdict
  is `declined` or `known-issue` is decided by its criterion's own statement alone: the `Inputs` entry
  `<spec file>#<ID>` for that criterion. No other input is read, so a change to its code, its check, or any other input
  does not stale it.
  <!-- ail sdd.from: project-spec#R215, code-controller#{E57, E58, E115}; sdd.decided-by: Council 2026-12-08 {Q168, O190} -->
- **E10** (decided) while that statement hashes as recorded, the row
  stands: `stale` is false, and the output says the row stands.
  <!-- ail sdd.from: project-spec#R215; sdd.decided-by: Council 2026-12-08 {Q168, O190} -->
- **E11** (decided) when that statement hashes differently, the row
  no longer stands: `stale` is true, `changed` names the statement entry, and the output says its statement changed, so
  the caller asks the Council again.
  <!-- ail sdd.from: project-spec#R215; sdd.decided-by: Council 2026-12-08 {Q168, O190} -->
- **E12** (assumed) a row with no part entry for its criterion is decided conservatively: a change to a whole Markdown
  file it hashed, taken to be its spec file, counts as a statement change (E11); a row that hashes neither a part nor a
  Markdown file, or records no hashes, does not stand, and `unknown` is true.
  <!-- ail -->
- **E13** (decided) a readiness row stands while the spec's statements hash as recorded, whatever commits came since, and the readiness script (`src/spec/ready.spec.md`) still passes for the sections and statements the row covers, and the reply says the spec is ready.
  <!-- ail sdd.decided-by: Council 2026-12-09 {Q227, O353}, cyber-sdd#376 {O1, O4, O9, O10}, Council 2026-12-26 -->
- **E14** (assumed) a spec with no record, or with no readiness row in it, has no standing record: it reads
  as stale, not as an error, and the reply says to check readiness.
  <!-- ail sdd.decided-by: Council 2026-12-09 {Q227, O353} -->
- **E15** (decided) a readiness row is stale when the spec's statements hash
  differently, and the reply says to check readiness.
  <!-- ail sdd.decided-by: Council 2026-12-09 {Q227, O353} -->
- **E16** (decided) a readiness row that records no spec judge's pass does not stand: `stale` is true, `judged` is false,
  and the reply says to have the spec judged. A `Judge` cell that is empty or reads `self-judged` records no judge's
  pass, since a judge always runs on a subagent.
  <!-- ail sdd.from: project-spec#{K14, R238, R247, R278}; sdd.decided-by: Council 2026-12-13 {Q214, O11}, Council 2026-12-14 {Q27, O77} -->
- **E17** (assumed) the spec named by `--spec` and the row's paths are read from the record's folder, so the
  row is found, and its hashes compared, from whatever folder the command runs in.
  <!-- ail sdd.from: E13 -->
- **E18** (derived) a readiness row the Council accepted (`rounds.spec.md` E8) stands as any other does (E13), and the reply gives under `accepted` where the Council accepted it and the open questions that hold the findings left, none when nothing was left, and says in `next` that the spec is ready on the Council's word.
  <!-- ail from: project-spec#R310, cyber-sdd#492 -->
- **E19** (derived) a criterion named with the path of the spec the record sits beside, in a row or in the call, is read as its bare ID (`record.spec.md` E38), so a row in either form is found by either name and is listed under the ID.
  <!-- ail sdd.from: E1 -->
- **E20** (derived) for a spec with no standing record (E14), the reply also says that when the request asks to create something and the Ask named a feature it overlaps, the Council is asked first whether to update that feature or create a new one, since such a request does not count as one that changed no set.
  <!-- ail sdd.from: sdd#E35 -->
- **E21** (derived) a readiness row whose hash matches is stale when the readiness script does not pass for its sections and statements, or cannot read the spec: the reply gives each failing check under `reasons` and says to check readiness.
  <!-- ail sdd.from: E13 -->
