---
metadata:
  ail: "1.0"
  ail.implements.implement: ./README.md
  ail.imports.project-spec: ../README.md
  ail.imports.sdd: ../../../skills/sdd/SKILL.md
  ail.imports.verdicts: ../../../src/verdicts/verdicts.ts
  ail.imports.select: ../../../src/realization/select.ts
  ail.imports.hash: ../../../src/verdicts/hash.ts
  ail.imports.record: ../../../src/verdicts/record.ts
  ail.imports.check: ../../../src/verdicts/check.ts
  ail.imports.read: ../../../src/verdicts/read.ts
  ail.imports.serves: ../../../src/realization/serves.ts
---

# Realization: implement

The realization of the [implement](README.md) project spec: for each project criterion, a collaboration graph over the pieces
that carry it out, after the use-case realization of the Rational Unified Process (parent#R190; [ADR-0040](../../../../../docs/adr/0040-sdd-v2-project-spec-rationale-moved-out.md) D1, which holds the retired R204). It differs from
RUP's in grain (a project criterion, not a use case), in being partly checked by script, and in being written by the
implementation's Architect, and it shows how the parts carry a criterion out, not that the criterion is met. `code-controller`
holds it (parent#{R189, R193}).

The criteria of the plugin's use cases moved to the parent with their realization, now
[`../realization.md`](../realization.md), where they are its own spec's criteria (the Council 2026-12-09, Q226 O346). Each section here is
one project criterion of the workflow's own, headed by its bare ID, `## R<n>`, a criterion of the project spec this file's front matter declares in `implements:` (parent#R195; Council 2026-12-20, cyber-sdd#289 Q413 O771, Q402 O747). Each line is one edge, in the
statement form of parent#R199 and parent#R285: the line holds an ID, a state, and the text, with the annotation under it, and the text names the caller and the called piece and cites
the called piece's intent part with a link. The edges are derived, since the Architect reads them off how the code is
split (parent#R209). An edge's tests are the eval cases of the called piece, carried over from the retired `mapping.md`.

Every project criterion of the implement spec has a collaboration graph below, so the file lists no untraced criterion
(parent#R254).

## R100

- **R100.1** (derived) sdd -> implement: [implement UC10](../../../skills/implement-workflow/implement-workflow.spec.md#uc10-derived--carry-a-change-of-the-spec-down-to-the-code-a2). Tests: implement-workflow cases `create-oracle-finding`.
  <!-- ail sdd.from: project-spec#R227, sdd -->
- **R100.2** (derived) sdd -> implement: [implement UC10](../../../skills/implement-workflow/implement-workflow.spec.md#uc10-derived--carry-a-change-of-the-spec-down-to-the-code-a2). Tests: implement-workflow cases `update-oracle-settled`.
  <!-- ail sdd.from: project-spec#R227, sdd -->

## R101

- **R101.1** (derived) implement -> spec: [spec UC9](../../../skills/spec-controller/spec-controller.spec.md#uc9-derived--reconcile-a-change-in-the-spec-set-a1). Tests: spec-controller cases `reconcile-review`.
  <!-- ail sdd.from: R101 -->
- **R101.2** (derived) implement -> code: [code UC4](../../../skills/code-controller/code-controller.spec.md#uc4-derived--reconcile-changed-code-into-statements-a1). Tests: code-controller cases `reconcile-architecture`.
  <!-- ail sdd.from: R101 -->
- **R101.3** (derived) sdd -> implement: [implement UC10](../../../skills/implement-workflow/implement-workflow.spec.md#uc10-derived--carry-a-change-of-the-spec-down-to-the-code-a2). Tests: implement-workflow cases `update-mapped-design`.
  <!-- ail sdd.from: project-spec#R227, sdd -->

## R102

- **R102.1** (derived) sdd -> implement: [implement UC10](../../../skills/implement-workflow/implement-workflow.spec.md#uc10-derived--carry-a-change-of-the-spec-down-to-the-code-a2). Tests: implement-workflow cases `update-oracle-settled`.
  <!-- ail sdd.from: project-spec#R227, sdd -->
- **R102.2** (derived) implement -> code: [code UC5](../../../skills/code-controller/code-controller.spec.md#uc5-derived--decide-the-criterias-verdicts-a1). Tests: code-controller cases `gate-known-failing`, `gate-own-failure`, `gate-no-base-untouched`, `gate-no-base-touched`, `gate-eval-base-reuse`.
  <!-- ail sdd.from: R102 -->
- **R102.3** (derived) code -> script `src/verdicts`: [verdicts UC2](../../../src/verdicts/verdicts.spec.md#uc2-derived--decide-whether-a-set-of-verdicts-passes-the-gate-a1-a2). Tests: vitest tests `src/verdicts/verdicts.test.ts#E5`, `src/verdicts/verdicts.test.ts#E6`.
  <!-- ail sdd.from: verdicts -->
- **R102.4** (derived) code -> script `src/realization`: [select UC2](../../../src/realization/select.spec.md#uc2-derived--find-the-project-criteria-a-change-touches-a1). Tests: vitest tests `src/realization/select.test.ts#E7`, `src/realization/select.test.ts#E8`, `src/realization/select.test.ts#E9`, `src/realization/select.test.ts#E10`, `src/realization/select.test.ts#E11`.
  <!-- ail sdd.from: select -->
- **R102.5** (derived) code -> script `src/verdicts`: [hash UC1](../../../src/verdicts/hash.spec.md#uc1-derived--record-the-hashes-a-row-rests-on-a1-a2). Tests: vitest tests `src/verdicts/hash.test.ts#E1`, `src/verdicts/hash.test.ts#E2`, `src/verdicts/hash.test.ts#E3`, `src/verdicts/hash.test.ts#E4`.
  <!-- ail sdd.from: hash -->
- **R102.6** (derived) code -> script `src/verdicts`: [hash UC2](../../../src/verdicts/hash.spec.md#uc2-derived--decide-whether-a-standing-row-still-stands-a1-a2). Tests: vitest tests `src/verdicts/hash.test.ts#E4`, `src/verdicts/hash.test.ts#E5`, `src/verdicts/hash.test.ts#E6`, `src/verdicts/hash.test.ts#E7`.
  <!-- ail sdd.from: hash -->
- **R102.7** (derived) code -> script `src/verdicts`: [record UC1](../../../src/verdicts/record.spec.md#uc1-derived--record-a-code-verdict-a1). Tests: vitest tests `src/verdicts/record.test.ts#E1`, `src/verdicts/record.test.ts#E7`, `src/verdicts/record.test.ts#E9`, `src/verdicts/record.test.ts#E10`, `src/verdicts/record.test.ts#E11`.
  <!-- ail sdd.from: record -->
- **R102.8** (derived) code -> script `src/verdicts`: [check UC1](../../../src/verdicts/check.spec.md#uc1-derived--decide-a-criterions-verdict-from-its-checks-results-a1). Tests: vitest tests `src/verdicts/check.test.ts#E1`, `src/verdicts/check.test.ts#E2`, `src/verdicts/check.test.ts#E3`, `src/verdicts/check.test.ts#E4`, `src/verdicts/check.test.ts#E5`, `src/verdicts/check.test.ts#E6`, `src/verdicts/check.test.ts#E7`, `src/verdicts/check.test.ts#E8`, `src/verdicts/check.test.ts#E9`, `src/verdicts/check.test.ts#E10`.
  <!-- ail sdd.from: check -->
- **R102.9** (derived) code -> script `src/verdicts`: [read UC1](../../../src/verdicts/read.spec.md#uc1-derived--decide-whether-the-rows-of-a-record-still-stand-a1-a2). Tests: vitest tests `src/verdicts/read.test.ts#E1`, `src/verdicts/read.test.ts#E2`, `src/verdicts/read.test.ts#E3`, `src/verdicts/read.test.ts#E4`.
  <!-- ail sdd.from: read -->
- **R102.10** (derived) code -> script `src/verdicts`: [verdicts UC6](../../../src/verdicts/verdicts.spec.md#uc6-derived--decide-a-whole-gate-in-one-call-a1). Tests: vitest tests `src/verdicts/verdicts.test.ts#E18`, `src/verdicts/verdicts.test.ts#E19`, `src/verdicts/verdicts.test.ts#E20`.
  <!-- ail sdd.from: verdicts -->
- **R102.11** (derived) code -> script `src/realization`: [serves UC1](../../../src/realization/serves.spec.md#uc1-derived--name-the-project-criteria-a-piece-or-a-test-serves-a1-a2). Tests: vitest tests `src/realization/serves.test.ts#E1`, `src/realization/serves.test.ts#E2`, `src/realization/serves.test.ts#E3`, `src/realization/serves.test.ts#E4`, `src/realization/serves.test.ts#E5`, `src/realization/serves.test.ts#E6`, `src/realization/serves.test.ts#E7`.
  <!-- ail sdd.from: serves -->
