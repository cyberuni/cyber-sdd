<!-- ail 1.0; depends: ../SKILL.md#done-when, controller.md#calls, controller.md#done-when -->

# Write that records verdicts or marks

<!-- ail id: record-verdicts; depends: #verdict-record -->

A Write that records verdicts,
a known-issue mark, or a thin mark changes no statement, so it runs no readiness step.

## Write with a known-issue mark

The Write carries the Council's mark: the criterion (its ID and the spec file), `known-issue`, and the Council's
reason (`spec-controller.spec.md` E75). Write the mark with the reason to that project criterion's row in `verdicts.md` by script, as the
[Verdict record](#verdict-record) says: `node <this skill's folder>/scripts/rules.mjs record project --file <project spec folder>/verdicts.md
--criterion R1 --verdict known-issue --judged "marked by the Council" --reason "<the Council's reason>" --input <project spec>#R1 --input
<realization>#R1`. Change no statement. You never mark a
criterion `known-issue` yourself: write only what the call carries from the Council. Return the row the script printed.

## Write recording project verdicts

The workflow sends each touched project criterion's verdict, as `code-controller` returned it, as a Write. It carries, for
each project criterion, its verdict and the edge and test verdicts that are its evidence (`spec-controller.spec.md` E77). Write
one row per project criterion into `verdicts.md` in the project spec folder, by script, as the [Verdict record](#verdict-record)
says: `node <this skill's folder>/scripts/rules.mjs record project --file <project spec folder>/verdicts.md --criterion R1 --verdict <the verdict
exactly as the call carries it> --judged "<the edge and test verdicts named as evidence>" --input <project spec>#R1 --input <realization>#R1`.
The script fills the commit, the date, and the hashes. Judge nothing and run no test: never change, question, or re-derive a verdict the call gives, and read no code
(`spec-controller.spec.md` E78). An `unevaluated` verdict, for a criterion with no collaboration graph or a collaboration marked thin, is recorded
as carried. Change no statement. Return the rows the script printed, as printed, with their commit and date.

## Write recording the Oracle's thin finding

The workflow sends the Oracle's finding on a project criterion's collaboration: the criterion (its ID and the spec
file), and thin or no longer thin (`spec-controller.spec.md` E79). The finding is the coverage mark of parent R208, which
the workflow later sends to `code-controller` with its Ask.

1. Thin: write the criterion's row into the `## Coverage marks` section of `verdicts.md` in the project spec
   folder by script, as the [Verdict record](#verdict-record) says: `node <this skill's folder>/scripts/rules.mjs record thin --file <project
   spec folder>/verdicts.md --criterion R1 --found "<what the Oracle found>" --input <project spec>#R1 --input <realization>#R1`. Name the
   realization's path to the script and never open it. The script adds the section when it is missing and replaces a
   row the criterion already has.
2. No longer thin: remove the criterion's row with `node <this skill's folder>/scripts/rules.mjs record thin --remove --file <project spec
   folder>/verdicts.md --criterion R1`.

Change no verdict row and no statement, judge nothing, and never open `realization.md`: the Oracle's words are all
you record. Return the row the script printed, or the removal it reported.

## Verdict record

<!-- ail id: verdict-record -->

Each rung keeps its own verdict record beside its spec. This one is `verdicts.md` in the project spec folder, written by a Write recording project verdicts; `code-controller` writes the code record beside the code spec. One row per criterion: the ID, the verdict
(`holds`, `known-issue`, `strained`, `flaky`, `unevaluated`, or `declined`), what it judged, and the date. `strained` is an
unmet criterion, of the kind C22 of the criteria governance (`.agents/spec/governances/criteria-governance.md`) gives;
`declined` comes only from the Council (C24), and `known-issue` only from the Council with its reason (R173), never from the test runner.

You never type a row. The columns, their order, the commit, the date, and the hashes of the row's inputs (R196) are the
script's: `node <this skill's folder>/scripts/rules.mjs record project|thin ...`, as `src/verdicts/record.spec.md` says. You give
it the words only a Write carries: the criterion, the verdict, what it judged, the reason, and the inputs, which for a project
row are the criterion's statement in the project spec and its section in the realization, written `<file>#R1`
(`--input <project spec>#R1 --input <realization>#R1`). The script writes the commit as HEAD and the date as today. A project row
also names the edge and test verdicts it rests on. Beneath the verdict table, a `## Coverage marks` section holds the
Oracle's thin finding, one row per criterion, written by `record thin`; it is not a verdict, and a row of it goes stale as a
verdict row does. Whether a row still stands is `node <this skill's folder>/scripts/rules.mjs stale --recorded <the row's Inputs cell>`'s to say
(`src/verdicts/hash.spec.md` E4 to E9); a stale row reads `unevaluated`. The workflow asks `code-controller` for the verdict again on each change, so this record never decides a verdict
on its own.

## Done when

- **C17.** On a Write recording project verdicts, the verdict record in the project spec folder has one row per project
  criterion naming the edge and test verdicts it rests on, with the commit, the date, and the hashes of its inputs, each verdict is the
  one the call carried (none changed, re-derived, or judged, and no test run), and the reply returns the rows written.
- **C21.** On a Write carrying the Oracle's thin finding, the `## Coverage marks` section of the project spec folder's
  `verdicts.md` holds a row for the criterion with the commit, the date, and the hashes of its inputs, and a Write carrying that the collaboration
  is no longer thin removed the row; no verdict row changed, and `spec-controller` never opened `realization.md`.
- **C20.** On a Write with the Council's known-issue mark, from the workflow, the criterion's row
  in the project spec folder's `verdicts.md` reads `known-issue` with the Council's reason, written by `spec-controller` from what
  the Council marked, and no criterion was marked `known-issue` that the Council did not mark.
