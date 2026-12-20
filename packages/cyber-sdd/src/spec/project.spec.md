---
implements:
  - ../../.agents/spec/spec-integrity/README.md
tests:
  - project.test.ts
imports:
  spec-integrity: ../../.agents/spec/spec-integrity/README.md
  rules: ../skill-scripts/rules.ts
metadata:
  ail: "1.0"
---

# Project: the whole-project check of the spec reference graph

The functional spec of the check that reads every spec file of a package through the shared resolver and reports what is wrong with the graph (spec-integrity R327, R328, R355, R356, R410), with its code in `src/spec/project.ts` and its criteria in its vitest tests. It reads the files once through `reading.ts` and judges each through `integrity.ts`, compares the files with the project's registry (R388, R392, R398, R400, `registry.ts`), and writes nothing.

- A1 (induced) The caller of the check: the command line and the repository's verify script, once a later unit wires them.
  <!-- ail id: A1; sdd.from: src/spec/project.ts, ../../.agents/spec/spec-integrity/README.md#R341 -->

## Use cases

### UC1 — Check the project (A1)

- **Trigger:** a caller wants to know whether the spec files of a package hold an invalid reference.
- **Entry node:** `P` in the project flowchart.
- **Entry points:** `checkProject(root, { parts, legacy })` in `src/spec/project.ts` (primary).
- **Inputs:** the package root, and optionally the spec files or folders to report on.
- **Success:** whether the graph is valid, an outcome that says so, each failure with its file, line, and kind, and each warning.
- **serves:** ../../.agents/spec/spec-integrity/README.md#R341
- **Extensions:** none, every project has a result.

## Decision graph

```mermaid
flowchart TD
  P([A package root])
  P -->|E1: a project whose graph holds no invalid reference| o1[Reported valid]
  P -->|E2: a project whose graph holds an invalid reference| o2[Each failure with its file, line, and kind, and not valid]
  P -->|E3: a part that names no spec file or folder| o3[Said so, and not valid]
  P -->|E4: a part of the project| o4[Only its files reported, a citation of another file resolved against the whole]
  P -->|E5: a statement marked to be removed| o5[A warning with each citer, and valid]
  P -->|E6: a fixture tree, a record file, or a file outside the spec set| o6[Not read]
  P -->|E7: a design spec nested at any depth| o7[Checked as any other]
  P -->|E8: the same ID in two files| o8[No failure]
  P -->|E9: a spec file| o9[The same findings the structural check V2 gives]
  P -->|E10: a project with no registry| o10[Judged by its files, said to have no registry, no difference]
  P -->|E11: a registry that differs from the files| o11[Each difference listed, and valid]
  P -->|E12: a registry that cannot be read| o12[Named, each invalid reference still reported, and not valid]
  P -->|E13: a statement the registry keeps marked| o13[A warning with each citer, and valid]
  P -->|E14: a citation of a removed statement| o14[Reported with its file and line as a removed reference]
  P -->|E15: a project to bring a registry up to date| o15[The registry as the files hold it, nothing written]
  P -->|E16: the skills' scripts| o16[The check as `rules.mjs check-spec`, valid or the failures]
  P -->|E17: a spec file marked to be removed| o17[A warning with each entry and citer, or ready for the second removal, and valid]
  P -->|E18: a design spec and a functional spec| o18[Both checked alike]
  P -->|E19: a spec file edited by hand| o19[Judged as it stands, whatever the registry holds]
  P -->|E20: a hand edit that left an invalid reference| o20[Reported as any other, repaired through the update command]
  P -->|E22: the check without the forms before the keyed ones| o22[The failures the migration still has to fix]
```

- E1 (induced) when no file of the project holds an invalid reference, the check reports it valid and its outcome says so; a warning never makes it not valid.
  <!-- ail id: E1; sdd.from: src/spec/project.ts, ../../.agents/spec/spec-integrity/README.md#R327, ../../.agents/spec/spec-integrity/README.md#R410 -->
- E2 (induced) when any file holds a failure, the check reports each with its file, its line, and its kind, and its outcome says it is not valid; a statement form it cannot read (R373) is reported with its file and line, and the set is not reported valid.
  <!-- ail id: E2; sdd.from: src/spec/project.ts, ../../.agents/spec/spec-integrity/README.md#R328, ../../.agents/spec/spec-integrity/README.md#R373 -->
- E3 (induced) a part the caller names that is no spec file of the project and no folder holding one is a failure of kind `unknown-part`, saying so, and the check does not report the set valid.
  <!-- ail id: E3; sdd.from: src/spec/project.ts, ../../.agents/spec/spec-integrity/README.md#R355 -->
- E4 (induced) when the caller names parts, only the failures of their files are reported, and a citation in a part of a statement outside it is resolved against the whole project.
  <!-- ail id: E4; sdd.from: src/spec/project.ts, ../../.agents/spec/spec-integrity/README.md#R356 -->
- E5 (induced) a statement marked with `sdd.removing` is reported as a warning with each statement that still cites it, with the citer's list, file, and line, or as ready for the second removal when none does.
  <!-- ail id: E5; sdd.from: src/spec/project.ts, ../../.agents/spec/spec-integrity/README.md#R410 -->
- E6 (induced) a spec file under an `evals/` folder's `files/` tree is a fixture project of its own and is not read, and a record file is not a spec file.
  <!-- ail id: E6; sdd.from: src/spec/project.ts, ../../.agents/spec/spec-integrity/README.md#R385 -->
- E7 (induced) a design spec at any depth of the tree of `.agents/spec/` is read as every other spec file is.
  <!-- ail id: E7; sdd.from: src/spec/project.ts, ../../.agents/spec/spec-integrity/README.md#R413 -->
- E8 (induced) the same ID in two spec files of the project, the root and a child among them, is no failure.
  <!-- ail id: E8; sdd.from: src/spec/project.ts, ../../.agents/spec/spec-integrity/README.md#R385, ../../.agents/spec/spec-integrity/README.md#R399 -->
- E9 (induced) the findings the check gives for a design spec are those the structural check `validate.ts` V2 gives for it, since both read the file through `integrity.ts`.
  <!-- ail id: E9; sdd.from: src/spec/project.ts, ../../.agents/spec/spec-integrity/README.md#R341 -->
- E10 (induced) a project with no registry file is judged by its files, its outcome says no registry exists, and the check reports no difference.
  <!-- ail id: E10; sdd.from: src/spec/project.ts, ../../.agents/spec/spec-integrity/README.md#R392 -->
- E11 (induced) when the files and the registry differ, the check lists each difference with its file, its line, and the value the registry held, proposes no fix, and reports the project valid when every reference it covers is valid.
  <!-- ail id: E11; sdd.from: src/spec/project.ts, ../../.agents/spec/spec-integrity/README.md#R388, ../../.agents/spec/spec-integrity/README.md#R398 -->
- E12 (induced) a registry that cannot be read, as when it is corrupt, is a failure of kind `registry` that names it, each invalid reference the files hold is still reported, and the project is not valid.
  <!-- ail id: E12; sdd.from: src/spec/project.ts, ../../.agents/spec/spec-integrity/README.md#R400 -->
- E13 (induced) a statement the registry keeps marked to be removed, gone from the files, is reported as a warning with each statement of the files that still cites it, whose citation names it by its text or by the value the registry kept, or as ready for the second removal when none does, and it does not make the project not valid.
  <!-- ail id: E13; sdd.from: src/spec/project.ts, ../../.agents/spec/spec-integrity/README.md#R410, ../../.agents/spec/spec-integrity/README.md#R405 -->
- E14 (induced) a citation of a statement the registry knows as removed is reported with its file and line as a removed reference, in the whole project and in a part of it, and the project is not valid.
  <!-- ail id: E14; sdd.from: src/spec/project.ts, ../../.agents/spec/spec-integrity/README.md#R331 -->
- E15 (induced) `updatedRegistry(root)` of `src/spec/update.ts` reads every spec file through the one resolver and returns the registry the files give, brought up to date from the project's registry or created from them with the removed IDs the history shows retired, or says why the registry cannot be read; it writes no file.
  <!-- ail id: E15; sdd.from: src/spec/update.ts, ../../.agents/spec/spec-integrity/README.md#R394, ../../.agents/spec/spec-integrity/README.md#R396, ../../.agents/spec/spec-integrity/README.md#R434 -->
- E16 (induced) the `spec-controller` and `code-controller` skills' scripts serve the check as `rules.mjs check-spec [--part <path>]... [<root>]`: it prints the result and exits 0 when the graph is valid, and prints it and exits 1 when it is not (spec-integrity R327, R342).
  <!-- ail id: E16; sdd.from: src/skill-scripts/rules.ts, ../../.agents/spec/spec-integrity/README.md#R327, ../../.agents/spec/spec-integrity/README.md#R342 -->
- E17 (induced) a spec file marked to be removed (`metadata.sdd.removing` in its front matter, spec-integrity R494) is reported as a warning of kind `file`, as a marked statement is (E13): each entry of another file that names it, each item that cites through that entry's key, each citer of a statement of it, and each test name that cites it, with the citer's kind, file, and line, the records removed with it left out; or as ready for the second removal when none remains; the warning by itself leaves the project valid, and a part that leaves the file out leaves its warning out (UC27.11, R496).
  <!-- ail id: E17; sdd.from: ../../.agents/spec/spec-integrity/README.md#R496, ../../.agents/spec/spec-integrity/README.md#R410 -->
- E18 (induced) the check reads the design specs and the functional specs (`*.spec.md`) of the project alike, and reports an invalid reference in either with its file, line, and kind (R332).
  <!-- ail id: E18; sdd.from: ../../.agents/spec/spec-integrity/README.md#R332 -->
- E19 (induced) the check judges the spec files as they are when it runs: after a file is edited by hand its result reflects the edit, whatever the registry holds, and the check writes no registry (R334).
  <!-- ail id: E19; sdd.from: ../../.agents/spec/spec-integrity/README.md#R334, ../../.agents/spec/spec-integrity/README.md#R398 -->
- E20 (induced) a hand edit that left an invalid reference is reported as any other invalid reference, and a repair through the `update` command makes the project valid again (R335).
  <!-- ail id: E20; sdd.from: ../../.agents/spec/spec-integrity/README.md#R335 -->
- E21 (induced) the commands of the spec set (`check-spec`, `create`, `read`, `update`, `remove`, `renumber`, `create-spec`, `entry`, `move`, `move-statement`, `format`, `remove-spec`, `verify-urls`) are served by the package's command line as `cyber-sdd-2 spec <command> ...` through the one table `rules.mjs` serves, so the same input gives the same JSON on stdout and the same exit code (0, 1 for a refusal, 2 for a usage error) from either entry point (R342).
  <!-- ail id: E21; sdd.from: src/spec-command.ts, ../../.agents/spec/spec-integrity/README.md#R342 -->
- E22 (induced) `rules.mjs check-spec --no-legacy` runs the check with only the keyed forms read (`legacy: false`), so a decision, `parent R295`, a bare ID of the parent, a package-root path, and a range written `R1 to R3` in a `sdd.from` or `sdd.serves` list are each reported as a failure, and the count is the work left for the migration to the keyed forms; without the flag the check reads the forms before the keyed ones, as it does today (R341, R502).
  <!-- ail id: E22; sdd.from: spec-integrity#{R341, R502}, rules -->
