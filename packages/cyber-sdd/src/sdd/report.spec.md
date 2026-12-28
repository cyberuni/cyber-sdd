---
tests:
  - report.test.ts
metadata:
  ail: "0.1"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.implements.sdd: ../../skills/sdd/sdd.spec.md
  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd
  ail.imports.report: ./report.ts
---

# Report: what /cyber-sdd:sdd check and status print

## Use cases

- **A1** (derived) `sdd`, the entry point, which runs `check` and `status` for the Council.
  <!-- ail sdd.from: sdd, cyber-sdd#390 -->

### **UC1** — Check a project's specs (A1)

<!-- ail sdd.from: sdd, cyber-sdd#390 -->

(derived)

- Trigger (derived) the Council runs `/cyber-sdd:sdd check`.
  <!-- ail sdd.from: sdd, cyber-sdd#390 -->
- Entry node (derived) `C` in the report flowchart.
  <!-- ail sdd.from: sdd, cyber-sdd#390 -->
- Entry points (derived) `rules.mjs sdd-check [<feature>] [--root <dir>]` (primary), run in the project root.
  <!-- ail sdd.from: sdd, cyber-sdd#390 -->
- Inputs (derived) the project, and optionally one feature.
  <!-- ail sdd.from: sdd, cyber-sdd#390 -->
- Success (derived) pass or fail for each feature and for the project, with each failure; nothing is judged and nothing changes.
  <!-- ail sdd.from: sdd, cyber-sdd#390 -->
- Extensions (derived) none, a feature that does not exist is refused (E2).
  <!-- ail sdd.from: sdd, cyber-sdd#390 -->

### **UC2** — Report where each feature stands (A1)

<!-- ail sdd.from: sdd, cyber-sdd#390 -->

(derived)

- Trigger (derived) the Council runs `/cyber-sdd:sdd status`.
  <!-- ail sdd.from: sdd, cyber-sdd#390 -->
- Entry node (derived) `C` in the report flowchart.
  <!-- ail sdd.from: sdd, cyber-sdd#390 -->
- Entry points (derived) `rules.mjs sdd-status [<feature>] [--root <dir>]` (primary), run in the project root.
  <!-- ail sdd.from: sdd, cyber-sdd#390 -->
- Inputs (derived) the project, and optionally one feature.
  <!-- ail sdd.from: sdd, cyber-sdd#390 -->
- Success (derived) what is recorded about each feature's readiness, verdicts, questions, assumed statements, and statements held for a code spec; nothing changes.
  <!-- ail sdd.from: sdd, cyber-sdd#390 -->
- Extensions (derived) none, a feature that does not exist is refused (E2).
  <!-- ail sdd.from: sdd, cyber-sdd#390 -->

## Decision graph

```mermaid
flowchart TD
  C([check or status]) -->|E1: no feature, or one| f[The features reported on]
  C -->|E2: a name that is no feature| no[Refused]
  f -->|E3: check| run[The folder check, the trace, and the reference graph]
  run -->|E4| pf[pass or fail]
  f -->|E5: status| rd[The readiness the record holds]
  f -->|E6: status| vd[The verdicts out of date]
  f -->|E7: status| q[The questions, by kind]
  f -->|E8: status| as[The assumed statements]
  C -->|E9: any call| pure[No file is written]
  f -->|E10: status| hd[The statements waiting for a code spec]
  rd -->|E11: none is recorded| nor[It says no more than that]
```

- **E1** (derived) with no feature, `sdd-check` and `sdd-status` report on every folder under `.agents/spec/` that holds a spec; with a feature, on that one alone. The root's is named `project-spec`.
  <!-- ail sdd.from: sdd, cyber-sdd#390 -->
- **E2** (derived) a name that is no feature is a usage error that names the features.
  <!-- ail sdd.from: sdd, cyber-sdd#390 -->
- **E3** (derived) `sdd-check` runs, for each feature, `rules.mjs check <folder> --ready` and the trace of criteria and tests to the realization, and `check-spec`, over the whole project or over the named feature's spec.
  <!-- ail sdd.from: sdd, cyber-sdd#390 -->
- **E4** (derived) `sdd-check` gives `pass` only when every one of them passes; otherwise it gives `fail` with each failure and exits 1. It gives no judgment and never says a spec is ready.
  <!-- ail sdd.from: sdd, cyber-sdd#390 -->
- **E5** (derived) `sdd-status` gives a feature as ready only when a readiness row is recorded for its spec and still stands (`read.spec.md`); it judges nothing anew.
  <!-- ail sdd.from: sdd, cyber-sdd#390 -->
- **E6** (derived) `sdd-status` counts each verdict row of the project once, under one feature: a record in a feature's spec folder under that feature; a record `<name>.verdicts.md` under the one feature besides `project-spec` whose realization cites `<name>.spec.md` beside it; and every other record, one that several of those features cite or that none does, under `project-spec`, or under the first feature where the project has none. The project's records are those of the files git tracks or would track, without a fixture's under `evals/…/files/` or a nested project's, which has its own `.agents/spec/`. It lists each counted row that is stale by `read.spec.md`, and each record it cannot read.
  <!-- ail sdd.from: sdd, cyber-sdd#390 -->
- **E7** (derived) `sdd-status` lists the open questions apart from those that end `It is assumed.`, which do not block readiness, and from those the Council kept open.
  <!-- ail sdd.from: sdd, cyber-sdd#390 -->
- **E8** (derived) `sdd-status` lists by ID each statement of the spec in state `assumed`.
  <!-- ail sdd.from: sdd, cyber-sdd#390 -->
- **E9** (derived) `sdd-check` and `sdd-status` write no file.
  <!-- ail sdd.from: sdd, cyber-sdd#390 -->
- **E10** (derived) `sdd-status` lists for each feature the statements held for a code spec.
  <!-- ail sdd.from: sdd, cyber-sdd#413 -->
- **E11** (derived) for a feature with no readiness row, `sdd-status` says only that there is no readiness record, and not what a run would do next.
  <!-- ail sdd.from: report -->
