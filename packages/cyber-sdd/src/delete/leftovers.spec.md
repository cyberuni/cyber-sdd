---
tests:
  - leftovers.test.ts
metadata:
  ail: "0.1"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.implements.implement-workflow: ../../skills/implement-workflow/implement-workflow.spec.md
  ail.implements.code-controller: ../../skills/code-controller/code-controller.spec.md
  ail.imports.leftovers: ./leftovers.ts
---

# Leftovers: what still refers to a deleted feature

The code spec of the rule `implement` and `code` run as `scripts/rules.mjs leftovers` (parent R184, R189, R194;
implement-workflow.spec.md E17, E74, E75; parent R36). After a feature's spec, implementation, and tests are
removed, no other spec, code, test, realization, or verdict record may refer to them, and the workflow sends each
remaining reference to the controller whose set holds it, until none remains (`implement-workflow.spec.md` E74). Finding the
references needs no judgment, so it is its own piece, with its code in `src/delete/leftovers.ts` and its criteria in
its vitest tests (parent R194). It reads files and edits nothing; what to do with a reference, and whether a hit of the
bare name is a real reference, stay with the controller that holds it.

- **A1** (derived) `implement`, which searches the specs, code, tests, and documents after the removal; it never opens a realization
  (E17), so it asks for those kinds only.
  <!-- ail sdd.from: leftovers -->
- **A2** (derived) `code`, which searches the realizations and verdict records after the removal.
  <!-- ail sdd.from: leftovers -->

## Use cases

### **UC1** — List what still refers to a deleted feature (A1, A2)

<!-- ail sdd.from: leftovers; sdd.serves: project-spec#R36 -->

(derived)

- **Trigger:** the removal of a feature's spec, implementation, and tests has been written.
- **Entry node:** `L` in the leftovers flowchart.
- **Entry points:** `rules.mjs leftovers <feature> [--file <removed path>]... [--in <kind>,...]` (primary), run at the
  repository root.
- **Inputs:** the deleted feature, the repository-relative paths the removal deleted, and the kinds to search.
- **Success:** exit 0 and `clean` when no reference remains; otherwise exit 1 and each reference with its kind, how it
  matched, file, and line, and each path that should be gone and is not.
- **Extensions:**
  - **UC1.1** (derived) A kind is not one of the six: a usage error (E3).
    <!-- ail sdd.from: leftovers -->

## Decision graph

```mermaid
flowchart TD
  L([The deleted feature, its removed files, the kinds to search])
  L -->|E8: the files git lists| f[Tracked files, and untracked files that are not ignored]
  f -->|E7: a changeset, a changelog, a binary, a large file, a file gone from disk| skip[Not read]
  f -->|E2: the kind of each file| k[spec, code, test, document, realization, verdict]
  f -->|E2: a record file| rf[Not read, not reported]
  k -->|E3: a kind not asked for| skip2[Not read, not printed]
  k -->|E5: the feature's spec folder, or a removed file, still there| se[stillExists]
  k -->|E4: a citation, the folder, a removed path, or the name| hit[A leftover, with its file and line]
  hit --> r{Any left?}
  se --> r
  r -->|E6: none| ok[clean, exit 0]
  r -->|E6: some| bad[The list, exit 1]
  f -->|E9: the registry| skip
  L -->|E1: a reference to a deleted feature| oE1[Searched for by feature name and removed files in specs, code, tests, realizations and records]
```

- **E1** (derived) a reference to a deleted feature is a reference
  to its spec, its implementation, or its tests, found in the project's specs, code, tests, realizations, and verdict
  records, and the search looks for the feature's name and its removed files.
  <!-- ail sdd.from: implement-workflow#E74, project-spec#R36 -->
- **E2** (assumed) a file's kind is decided by its name and place: `realization.md`; `verdicts.md` or `*.verdicts.md`; a record file, as [record](../spec/record.spec.md) E4 names it, `changes.md` beside a project or feature spec's `README.md` or `<name>.changes.md` beside a `<name>.spec.md`, which is history (parent R292), is not read and not reported, as a changelog is (E7); a project document such as `docs/changes.md` is not one and is read; a test under an `evals/`, `test/`, `tests/`, or `__tests__/` folder, named `*.test.*` or `*.spec.*` as code, or a `.feature`; a spec as `*.spec.md` or Markdown under `.agents/spec/` or `.agents/specs/`; another Markdown file a document; the rest code.
  <!-- ail -->
- **E3** (derived) `implement` never opens a realization, so `--in` restricts the
  search to the kinds asked for, and a kind not asked for is not read and nothing of it is printed, not even a path.
  Without `--in`, every kind is searched. A kind that is not one of the six is a usage error.
  <!-- ail sdd.from: implement-workflow#E17, project-spec#R189 -->
- **E4** (assumed) a line refers to the feature when it holds a citation `<feature>#R<n>`, the folder
  `.agents/spec/<feature>/`, the path of a removed file (written whole, or as a relative link or import that reaches it, with or without its
  extension), or the feature's name as a whole word (not part of a longer
  name joined by `-` or `_`); each line is reported once, as the most specific of those four. The bare name is the
  noisiest, so it is reported as such for the controller to judge.
  <!-- ail -->
- **E5** (derived) the feature's spec folder and the files the removal
  named are gone after the removal, so one that is still there is reported as `stillExists`.
  <!-- ail sdd.from: project-spec#R35 -->
- **E6** (derived) with nothing remaining the rule says `clean` and exits 0, and the loop goes
  on; with any reference or path remaining it prints them all and exits 1, so the references go to their controllers and
  the search is repeated.
  <!-- ail sdd.from: implement-workflow#{E74, E75} -->
- **E7** (assumed) a changeset, a `CHANGELOG.md`, a path under `node_modules`, a file with a NUL byte or over 1 MB, and a
  file removed from the working tree while still in the index are not read: a changelog keeps the history of the
  feature by design.
  <!-- ail -->
- **E8** (assumed) the files searched are the ones git lists under the root, tracked or untracked and not ignored, so a new
  file the removal has not committed is searched as any other.
  <!-- ail -->
- **E9** (derived) the registry, `.agents/spec/registry.json`, is not read: it keeps the retired IDs of a removed spec under its path so that none is given again, and only a command writes it, so a hit there is no reference a controller can remove.
  <!-- ail sdd.from: E7, project-spec#R36 -->
