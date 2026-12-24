---
tests:
  - legacy.test.ts
metadata:
  ail: "1.0"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.implements.spec-controller: ../../skills/spec-controller/spec-controller.spec.md
  ail.imports.legacy: ./legacy.ts
  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd
---

# Legacy: the read of the forms before the keyed ones

The code spec of the piece that reads the forms of `sdd.from` and `sdd.serves` that came before the keyed ones (parent R295, spec-integrity R341), with its code in `src/spec/legacy.ts` and its criteria in its vitest tests. They are `parent R295`, `R1 to R3`, bare IDs and range ends read through the family of the citing file, package-root paths, decisions and commits read by their form, and the old space-qualified items. The resolver (`resolve.spec.md`) calls the piece through one hook, `makeLegacy`, so spec-integrity unit 8 removes the legacy read by deleting this file, its test, and that call. It reads files through the host the resolver gives it, edits nothing, and fetches nothing.

- **A1** (induced) The resolver of `resolve.ts`, which asks the piece whether an item of an old form resolves, which statements it names, and which files a bare ID is read through.
  <!-- ail sdd.from: legacy, project-spec#R295 -->

## Use cases

### **UC1** (induced) — Decide whether an item of an old form resolves (A1)

<!-- ail sdd.from: legacy; sdd.serves: project-spec#R295 -->

- **Trigger:** the resolver has an item of `sdd.from` or `sdd.serves` that no keyed form reads, or a bare range or ID, and needs the old read of it.
- **Entry node:** `I` in the legacy flowchart.
- **Entry points:** `makeLegacy(host)` in `src/spec/legacy.ts`, and its `why`, `range`, `idFiles`, and `names` (primary).
- **Inputs:** the item as written, the spec file it is in, and the host: the package root, the file reader, the IDs a file defines, and the spec files.
- **Success:** nothing when the item resolves, or the reason it does not; the covered IDs of a range; the files a bare ID is read through; or the statements an old form names.
- **Extensions:** none, every item resolves or has a reason.

## Decision graph

```mermaid
flowchart TD
  I([An item read by an old form])
  I -->|E1: a decision, a finding, a commit, a reference, a URL, or Council and a date| fm[Resolves by its form, nothing fetched]
  I -->|E2: an ID, a wildcard, or R1 to R3| id[Resolves when the spec, its parent, or its children define it]
  I -->|E3: an ID qualified by a spec or a file| qf[Resolves when that spec or file defines it]
  I -->|E4: a path, or anything else| pa[A path resolves from the package root, anything else has its reason]
  I -->|E5: a bare range, a bare ID, or the statements an item names| rn[Read through the family]
```

- **E1** (induced) a decision or a finding ID, a commit hash that is not all digits, an issue or pull request reference, a URL, and `Council <date>` resolve by their form, with nothing fetched; an empty item has the reason that it is empty.
  <!-- ail sdd.from: legacy, project-spec#R295; sdd.decided-by: cyber-sdd#289 O3 -->
- **E2** (induced) a statement ID resolves when the spec, its parent, or its children define it, a wildcard such as `UC*` when any ID of that prefix is defined there, and `R1 to R3` when both ends resolve; a code spec's family holds the project specs it implements, read from CRLF front matter too; any other has the reason that it is no item of the spec, its parent, or its children.
  <!-- ail sdd.from: legacy, project-spec#R295 -->
- **E3** (induced) an ID qualified by `parent`, a path, a file name, or the name of a spec resolves when that spec or file defines it, the qualifier matching whole path parts; a qualifier that names no spec or file, and an ID that file does not define, each have a reason.
  <!-- ail sdd.from: legacy, project-spec#R295 -->
- **E4** (induced) a path resolves when the file exists relative to the package root, a path that starts with `../` included, and has the reason that it is no file there, marked unrecognized, when it does not; an item that is none of the forms has the reason that it is neither an ID, a path, a decision, a commit, a reference, a URL, nor a Council date, marked unrecognized.
  <!-- ail sdd.from: legacy, project-spec#R295 -->
- **E5** (induced) `range` covers the IDs a bare range declares through the family, and fails with the end that is declared nowhere; `idFiles` is the family of the citing file, and none for a decision or a finding; `names` gives the two ends of `R1 to R3` and the ID or the two ends of a qualified item in the files its qualifier names, and nothing for an item of no old form or of `sdd.decided-by`.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R490, legacy, project-spec#R295 -->
