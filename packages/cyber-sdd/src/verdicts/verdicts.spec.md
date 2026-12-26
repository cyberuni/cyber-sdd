---
tests:
  - verdicts.test.ts
  - ../skill-scripts/rules.test.ts
metadata:
  ail: "1.0"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.implements.code-controller: ../../skills/code-controller/code-controller.spec.md
  ail.imports.verdicts: ./verdicts.ts
  ail.imports.implement: ../../.agents/spec/implement/README.md
---

# Verdicts: the rules that turn results into verdicts

The code spec of the rules `code-controller` and `implement-workflow` run as `scripts/rules.mjs roll-up`, `gate`,
`already-failing`, `flaky`, `next`, and `gate --script --row` (parent R174, R181, R172, R173, R176, R177, R182, R203, R210). They need no
judgment: an agent decides which criteria a change touches and what a check returned, and these rules decide the rest.
So they are their own piece, with their code in `src/verdicts/verdicts.ts` and their criteria in its vitest tests
(parent R194).

- **A1** (derived) `code-controller`, which rolls up, gates, and decides what a failure is charged to.
  <!-- ail sdd.from: verdicts -->
- **A2** (derived) `implement-workflow`, which runs the gate over the verdicts `code-controller` returns.
  <!-- ail sdd.from: verdicts -->

## Use cases

### **UC1** — Roll the mapped verdicts up to a project criterion (A1)

<!-- ail sdd.from: verdicts; sdd.serves: project-spec#R7, implement#R102 -->

(derived)

- **Trigger:** a project criterion's verdict is asked for.
- **Entry node:** `R` in the roll-up flowchart.
- **Entry points:** `rules.mjs roll-up [--thin] <verdict>...` (primary).
- **Inputs:** the verdicts of the code criteria mapped to the project criterion, and whether the Oracle marked its
  coverage thin.
- **Success:** the project criterion's verdict, and whether it is untraced or thin.
- **Extensions:** none.

### **UC2** — Decide whether a set of verdicts passes the gate (A1, A2)

<!-- ail sdd.from: verdicts; sdd.serves: project-spec#R7, implement#R102 -->

(derived)

- **Trigger:** a gate runs over the verdicts of every criterion a change touched.
- **Entry node:** `G` in the gate flowchart.
- **Entry points:** `rules.mjs gate <verdict>...` (primary).
- **Inputs:** the verdicts.
- **Success:** whether the gate passes, and the verdicts that block it.
- **Extensions:** none.

### **UC3** — Decide whether a failure was already there (A1)

<!-- ail sdd.from: verdicts; sdd.serves: implement#R102 -->

(derived)

- **Trigger:** a criterion fails after a change.
- **Entry node:** `F` in the already-failing flowchart.
- **Entry points:** `rules.mjs already-failing --base <verdict|none> --touched yes|no` (primary).
- **Inputs:** the criterion's verdict at the change's base (`none` for no row or a stale one), and whether the change
  touched any of its inputs.
- **Success:** whether the failure is already there, so it is marked `known-failing` and does not fail the gate, or is
  the change's own.
- **Extensions:** none.

### **UC4** — Decide whether a flaky criterion leaves flaky (A1)

<!-- ail sdd.from: verdicts; sdd.serves: implement#R102 -->

(derived)

- **Trigger:** a criterion whose standing row reads `flaky` is checked again.
- **Entry node:** `K` in the flaky flowchart.
- **Entry points:** `rules.mjs flaky --result pass|fail ...` (primary).
- **Inputs:** the result of each rerun, in order; the number needed is `flakyReruns` from the config.
- **Success:** `passing` or `flaky`, with the number needed and run.
- **Extensions:** none.

### **UC5** — Decide what a row reads after its check runs again (A1)

<!-- ail sdd.from: verdicts; sdd.serves: implement#R102 -->

(derived)

- **Trigger:** a criterion with a standing row is run again.
- **Entry node:** `N` in the next-verdict flowchart.
- **Entry points:** `rules.mjs next --standing <verdict|none> --run <verdict>` (primary).
- **Inputs:** the standing verdict and the run's verdict.
- **Success:** the verdict the row reads now, the run's verdict beside it, and the issue it cleared, if any.
- **Extensions:** none.

### **UC6** — Decide a whole gate in one call (A1)

<!-- ail sdd.from: verdicts; sdd.serves: project-spec#R7, implement#R102 -->

(derived)

- **Trigger:** the gate runs over the verdicts of the referenced code criteria, some with a standing row.
- **Entry node:** `D` in the gate-decision flowchart.
- **Entry points:** `rules.mjs gate [--script pass|fail] [--row <standing>:<run>]... <verdict>...` (primary).
- **Inputs:** the verdicts of the criteria without a standing row, each standing row's verdict with the verdict its
  check gave now, and whether the project's verify or test script passed.
- **Success:** whether the gate passes, the verdicts that block it, each standing row's verdict now, and that the script
  failed when it did.
- **Extensions:** none.

## Decision graph

```mermaid
flowchart TD
  R([Verdicts mapped to a project criterion])
  R -->|E1: the worst one| w[The worst, in the order of parent R174]
  R -->|E2: known-issue with known-failing or declined| ki[known-issue]
  R -->|E3: none mapped| un[unevaluated and untraced]
  R -->|E4: the Oracle marked the coverage thin| th[unevaluated and thin, whatever the verdicts]
  G([Verdicts over the touched criteria])
  G -->|E5: each is holds, known-failing, known-issue, or declined| gp[The gate passes]
  G -->|E6: any other| gb[The gate fails, naming those verdicts]
  F([A failing criterion and its base verdict])
  F -->|E7: holds| ch[The change's own failure]
  F -->|E8: strained or known-failing| af[Already failing]
  F -->|E9: none or unevaluated| tc{The change touched an input?}
  tc -->|no| af
  tc -->|yes| ch
  F -->|E10: flaky| ch
  F -->|E11: known-issue or declined| af
  K([Reruns of a flaky criterion])
  K -->|E12: every needed run passes| ps[passing]
  K -->|E13: any run fails, or fewer than needed| fl[flaky]
  N([A standing verdict and a run])
  N -->|E14: declined| dc[declined, with the run beside it]
  N -->|E15: known-issue, and the run holds| cl[holds, noting the cleared issue]
  N -->|E16: known-issue, and the run does not hold| kk[known-issue]
  N -->|E17: any other, or none| rn[The run's verdict]
  D([A gate over verdicts, standing rows, and the script])
  D -->|E19: a standing row| nx[Its verdict is decided first, as the next-verdict flowchart says, and joins the others]
  D -->|E18: the script failed| sf[The gate fails, whatever the verdicts]
  D -->|E20: no flag| plain[As G: the verdicts alone]
  G -->|E21: a verdict named with its criterion| plain
```

- **E1** (decided) a project criterion reads the worst
  verdict mapped to it, in the order `strained`, `flaky`, `unevaluated`, `known-issue`, `known-failing`, `declined`,
  then `holds`, whatever order they arrive in.
  <!-- ail sdd.from: project-spec#R174; sdd.decided-by: Council 2026-12-14 {D12, O82} -->
- **E2** (decided) `known-issue` ranks
  above `known-failing` and `declined`, so a mix of it with either reads `known-issue` and is still listed on resume.
  <!-- ail sdd.from: project-spec#{R181, R174}; sdd.decided-by: Council 2026-12-14 {D12, O82} -->
- **E3** (decided) a project criterion with no mapping row reads `unevaluated` and untraced.
  <!-- ail sdd.from: project-spec#{R112, R174} -->
- **E4** (decided) a row marked thin reads `unevaluated` whatever its verdicts, is traced, and does not
  pass the gate.
  <!-- ail sdd.from: project-spec#R208 -->
- **E5** (decided) `holds`, `known-failing`, `known-issue`, and `declined` pass the gate, and an empty
  gate passes.
  <!-- ail sdd.from: project-spec#{R112, R172, R173, K9, R177, R210}, code-controller#{E46, E49, E60}; sdd.decided-by: Council 2026-12-14 {Q19, O50} -->
- **E6** (decided) `strained`, `flaky`, and `unevaluated` do not pass, so the gate
  fails and names them.
  <!-- ail sdd.from: project-spec#{R112, R172, K9}, code-controller#{E47, E48, E59}; sdd.decided-by: Council 2026-12-14 {Q19, O50} -->
- **E7** (decided) a criterion that held at the base fails because of the change.
  <!-- ail sdd.from: project-spec#R13, code-controller#E38 -->
- **E8** (decided) a criterion that was `strained` or `known-failing` at the base was already failing.
  <!-- ail sdd.from: project-spec#R13, code-controller#E37 -->
- **E9** (decided) with no base verdict, a failure is already there only when the change touched none
  of the criterion's inputs; a stale `unevaluated` row counts as no base verdict.
  <!-- ail sdd.from: project-spec#R176, code-controller#{E41..E43, E61} -->
- **E10** (decided) a `flaky` base is not already failing: the
  reruns decide, and a failure on every rerun is charged to the change.
  <!-- ail sdd.from: project-spec#R203; sdd.decided-by: Council 2026-12-03 {Q154, O168} -->
- **E11** (decided) a `known-issue` or `declined` base is already
  failing, since the Council accepted that failure.
  <!-- ail sdd.from: project-spec#R210; sdd.decided-by: Council 2026-12-03 {Q157, O175} -->
- **E12** (decided) a `flaky` criterion leaves `flaky` only when its check, run on its own the needed
  number of times in a row, passes every time.
  <!-- ail sdd.from: project-spec#R172, code-controller#E55 -->
- **E13** (decided) any failure keeps it `flaky`, and so does a short series or none.
  <!-- ail sdd.from: project-spec#R172, code-controller#E56 -->
- **E14** (decided) a `declined` row stays `declined`, the run's verdict beside it.
  <!-- ail sdd.from: project-spec#R177, code-controller#E57 -->
- **E15** (decided) a `known-issue` whose check now holds becomes `holds` and notes the issue it
  cleared.
  <!-- ail sdd.from: project-spec#R182, code-controller#E62 -->
- **E16** (decided) a `known-issue` whose check still fails stays `known-issue`.
  <!-- ail sdd.from: project-spec#R173, code-controller#E58 -->
- **E17** (derived) with any other standing verdict, or none, the run decides.
  <!-- ail sdd.from: project-spec#R177 -->
- **E18** (derived) the gate passes only when the project's verify or test script passes,
  so a call that says the script failed fails the gate whatever the verdicts are, and says so.
  <!-- ail sdd.from: code-controller#E50 -->
- **E19** (derived) a criterion with a standing row is decided by E14 to E17 first, and the verdict that gives is the
  criterion's verdict at the gate, so a `declined` row and a `known-issue` row each pass it, whatever the run gave.
  <!-- ail sdd.from: code-controller#{E57, E58, E62}, project-spec#{R177, R182, K9}; sdd.decided-by: Council 2026-12-14 {Q19, O50} -->
- **E20** (assumed) a call with no `--script` and no `--row` answers as E5 and E6 do, with `passes` and `blocking` alone, so
  the callers that pass verdicts only read what they read before.
  <!-- ail -->
- **E21** (derived) `gate` reads an argument written as a criterion's reference, a space, and a verdict, such as `"archive#R1 holds"`, as that verdict, so a caller that names each verdict's criterion is answered at once.
  <!-- ail sdd.from: project-spec#R7; sdd.why: Eval runs showed agents passing the criterion with its verdict and spending four more calls after unknown verdict. -->
