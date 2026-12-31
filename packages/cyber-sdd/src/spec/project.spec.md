---
tests:
  - project.test.ts
metadata:
  ail: "0.1"
  ail.implements.spec-integrity: ../../.agents/spec/spec-integrity/README.md
  ail.imports.rules: ../skill-scripts/rules.ts
  ail.imports.project: ./project.ts
  ail.imports.update: ./update.ts
  ail.imports.spec-command: ../spec-command.ts
  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd
  ail.imports.project-spec: ../../.agents/spec/README.md
---

# Project: the whole-project check of the spec reference graph

The code spec of the check that reads every spec file of a package through the shared resolver and reports what is wrong with the graph (spec-integrity R327, R328, R355, R356, R410), with its code in `src/spec/project.ts` and its criteria in its vitest tests. It reads the files once through `reading.ts` and judges each through `integrity.ts`, compares the files with the project's registry (R388, R392, R398, R400, `registry.ts`), and writes nothing.

- **A1** (derived) The caller of the check: the command line and the repository's verify script, once a later unit wires them.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R341, project -->

## Use cases

### **UC1** — Check the project (A1)

<!-- ail sdd.from: project; sdd.serves: spec-integrity#R341 -->

(derived)

- **Trigger:** a caller wants to know whether the spec files of a package hold an invalid reference.
- **Entry node:** `P` in the project flowchart.
- **Entry points:** `checkProject(root, { parts })` in `src/spec/project.ts` (primary).
- **Inputs:** the package root, and optionally the spec files or folders to report on.
- **Success:** whether the graph is valid, an outcome that says so, each failure with its file, line, and kind, and each warning.
- **Extensions:** none, every project has a result.

## Decision graph

```mermaid
flowchart TD
  Cm([A command of the spec set is run])
  P([A package root])
  P -->|E1: a project whose graph holds no invalid reference| o1[Reported valid]
  P -->|E2: a project whose graph holds an invalid reference| o2[Each failure with its file, line, and kind, and not valid]
  P -->|E3: a part that names no spec file or folder| o3[Said so, and not valid]
  P -->|E4: a part of the project| o4[Only its files reported, a citation of another file resolved against the whole]
  P -->|E5: a statement marked to be removed| o5[A warning with each citer, and valid]
  P -->|E6: a fixture tree, a record file, or a file outside the spec set| o6[Not read]
  P -->|E7: a spec nested at any depth| o7[Checked as any other]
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
  P -->|E18: a project or feature spec and a code spec| o18[Both checked alike]
  P -->|E19: a spec file edited by hand| o19[Judged as it stands, whatever the registry holds]
  P -->|E20: a hand edit that left an invalid reference| o20[Reported as any other, repaired through the update command]
  P -->|E22: a reference in a form before the keyed ones| o22[Reported with its file and line, and not valid]
  P -->|E23: a tests entry that names no file or leaves the project| o23[Reported with its file and line, and not valid]
  P -->|E24: a realization heading or Untraced item for an unknown ID| o24[Reported with its file and line, and not valid]
  P -->|E25: a verdict row for an unknown ID| o25[Reported with its file and line, and not valid]
  P -->|E26: any project| o26[The reference kinds covered, listed]
  P -->|E27: a duplicate label in a spec file or a referenced file| o27[Each place reported, and not valid]
  P -->|E28: a marked statement cited by a test name or its own realization section| o28[Test names counted, its own section not]
  P -->|E29: a realization with a record the rules refuse| o29[Reported as a record failure, and not valid]
  P -->|E30: a test name with an ID that names nothing| o30[Reported with its file and line, and not valid]
  P -->|E31: the repository verify script| o31[Runs the check]
  P -->|E32: a spec file in an old form| o32[Each old form reported with the form to write, and not valid]
  Cm -->|E21: a command of the spec set| oE21[Served as cyber-sdd spec with the same JSON and exit code]
```

- **E1** (derived) when no file of the project holds an invalid reference, the check reports it valid and its outcome says so; a warning never makes it not valid.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R327, R410}, project -->
- **E2** (derived) when any file holds a failure, the check reports each with its file, its line, and its kind, and its outcome says it is not valid; a statement form it cannot read (R373) is reported with its file and line, and the set is not reported valid.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R328, R373}, project -->
- **E3** (derived) a part the caller names that is no spec file of the project and no folder holding one is a failure of kind `unknown-part`, saying so, and the check does not report the set valid.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R355, project -->
- **E4** (derived) when the caller names parts, only the failures of their files are reported, and a citation in a part of a statement outside it is resolved against the whole project.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R356, project -->
- **E5** (derived) a statement marked with `sdd.removing` is reported as a warning with each statement that still cites it, with the citer's list, file, and line, or as ready for the second removal when none does.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R410, project -->
- **E6** (derived) a spec file under an `evals/` folder's `files/` tree is a fixture project of its own and is not read, and a record file is not a spec file.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R385, project -->
- **E7** (derived) a spec at any depth of the tree of `.agents/spec/` is read as every other spec file is.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R413, project -->
- **E8** (derived) the same ID in two spec files of the project, the root and a child among them, is no failure.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R385, R399}, project -->
- **E9** (derived) the findings the check gives for a spec are those the structural check `folder-check.ts` V2 gives for it, since both read the file through `integrity.ts`.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R341, project -->
- **E10** (derived) a project with no registry file is judged by its files, its outcome says no registry exists, and the check reports no difference.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R392, project -->
- **E11** (derived) when the files and the registry differ, the check lists each difference with its file, its line, and the value the registry held, proposes no fix, and reports the project valid when every reference it covers is valid.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R388, R398}, project -->
- **E12** (derived) a registry that cannot be read, as when it is corrupt, is a failure of kind `registry` that names it, each invalid reference the files hold is still reported, and the project is not valid.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R400, project -->
- **E13** (derived) a statement the registry keeps marked to be removed, gone from the files, is reported as a warning with each statement of the files that still cites it, whose citation names it by its text or by the value the registry kept, or as ready for the second removal when none does, and it does not make the project not valid.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R410, R405}, project -->
- **E14** (derived) a citation of a statement the registry knows as removed is reported with its file and line as a removed reference, in the whole project and in a part of it, and the project is not valid.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R331, project -->
- **E15** (derived) `updatedRegistry(root)` of `src/spec/update.ts` reads every spec file through the one resolver and returns the registry the files give, brought up to date from the project's registry or created from them with the removed IDs the history shows retired, or says why the registry cannot be read; it writes no file.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R394, R396, R434}, update -->
- **E16** (derived) the `spec-controller` and `code-controller` skills' scripts serve the check as `rules.mjs check-spec [--part <path>]... [<root>]`: it prints the result and exits 0 when the graph is valid, and prints it and exits 1 when it is not (spec-integrity R327, R342).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R327, R342}, rules -->
- **E17** (derived) a spec file marked to be removed (`metadata.sdd.removing` in its front matter, spec-integrity R494) is reported as a warning of kind `file`, as a marked statement is (E13): each entry of another file that names it, each item that cites through that entry's key, each citer of a statement of it, and each test name that cites it, with the citer's kind, file, and line, the records removed with it left out; or as ready for the second removal when none remains; the warning by itself leaves the project valid, and a part that leaves the file out leaves its warning out (UC27.11, R496).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R496, R410} -->
- **E18** (derived) the check reads the project and feature specs and the code specs (`*.spec.md`) of the project alike, and reports an invalid reference in either with its file, line, and kind (R332).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R332 -->
- **E19** (derived) the check judges the spec files as they are when it runs: after a file is edited by hand its result reflects the edit, whatever the registry holds, and the check writes no registry (R334).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R334, R398} -->
- **E20** (derived) a hand edit that left an invalid reference is reported as any other invalid reference, and a repair through the `update` command makes the project valid again (R335).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R335 -->
- **E21** (derived) the commands of the spec set (`check-spec`, `create`, `read`, `update`, `remove`, `renumber`, `create-spec`, `entry`, `move`, `move-statement`, `format`, `remove-spec`, `verify-urls`) are served by the package's command line as `cyber-sdd spec <command> ...` through the one table `rules.mjs` serves, so the same input gives the same JSON on stdout and the same exit code (0, 1 for a refusal, 2 for a usage error) from either entry point (R342).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R342, spec-command -->
- **E22** (derived) `rules.mjs check-spec` reads only the keyed forms, so a decision, `parent R295`, a bare ID of the parent, a package-root path, and a range written `R1 to R3` in a `sdd.from` or `sdd.serves` list are each reported as a failure, and no option reads them (R341, R502).
  <!-- ail sdd.from: spec-integrity#{R341, R502}, rules -->
- **E23** (derived) a `tests:` entry of a code spec that names no file, or a path that leaves the project, is a failure of kind `record` with the code spec and the line of the entry (R333, R517).
  <!-- ail sdd.from: spec-integrity#{R333, R517} -->
- **E24** (derived) a heading `## R<n>` or an `## Untraced` item `- R<n>`, the forms the realization parser reads as a key, that names no statement of the spec beside the realization is a failure with the realization and its line, and the heading declares no ID that another item resolves to; any other heading is a plain heading (R375, R484).
  <!-- ail sdd.from: spec-integrity#{R375, R484} -->
- **E25** (derived) the first cell of a row of a table headed `Criterion` in a verdict record that is a bare ID naming no statement of the spec file beside it is a failure with the record and the line of the row; a cell that is no bare ID, a `<key>#<ID>` among them, cites nothing (R375, R450).
  <!-- ail sdd.from: spec-integrity#{R375, R450} -->
- **E26** (derived) the result lists the reference kinds the check covered (R333), test names among them, with the note that a test file no code spec lists is not scanned.
  <!-- ail sdd.from: spec-integrity#R333 -->
- **E27** (derived) two labels of one file that differ only in the padding of their numbers, as `E01` and `E1`, are a duplicate, and every duplicate item of a file a reference names, cited or not, is a failure with each of its places (R533).
  <!-- ail sdd.from: spec-integrity#R533 -->
- **E28** (derived) a marked statement's warning counts the citers a removal counts: the lines that name it and the test names that cite it, the lines of its own realization section left out (R410).
  <!-- ail sdd.from: spec-integrity#R410 -->
- **E29** (derived) the `implements:` and `imports:` of a realization are judged as a spec file's records are (R515, R507).
  <!-- ail sdd.from: spec-integrity#{R515, R507} -->
- **E30** (derived) an ID in the name of a test in a file a code spec lists is a failure with the test file and the line of the name unless a code spec that lists the file resolves it, reported once: a bare one that spec's own, read as an ID only with the prefix `E` or `UC` where it opens the name or stands in parentheses or square brackets, alone or in a comma-separated list of IDs, so `S3` and `gives E404` are words, and `<key>#<ID>`, or a member of `<key>#{...}`, read only when a listing spec declares the key; a range is not read, and a test file no code spec lists is not scanned (R333, R375, R387).
  <!-- ail sdd.from: spec-integrity#{R333, R375, R387} -->
- **E31** (derived) the repository `verify` script runs `check:spec-integrity`, which runs `check-spec` and stops at its failure (R362).
  <!-- ail sdd.from: spec-integrity#R362 -->
- **E32** (derived) a spec file still in an old form fails the check, and each failure names the line, what is wrong with it, and the current form to write: a record at the top level of the front matter, sources in the parenthesis after the state, an annotation with an `id`, and an ID that is not in bold; for a use case written as a plain heading, and for a `- **serves:**` field bullet the failure says how to write it.
  <!-- ail sdd.from: project-spec#{R283, R299}; sdd.decided-by: Council 2026-12-24, cyber-sdd#340, Council 2026-12-26, cyber-sdd#419 -->
