---
implements:
  - ../../.agents/spec/spec-integrity/README.md
tests:
  - refwrite.test.ts
imports:
  refwrite: ./refwrite.ts
  spec-integrity: ../../.agents/spec/spec-integrity/README.md
metadata:
  ail: "1.0"
---

# Refwrite: the form a command writes a reference in

The functional spec of how a command writes the references of a statement (spec-integrity R472, R473, R481, R482, R498, R514, R518, R529), with its code in `src/spec/refwrite.ts` and its criteria in its vitest tests: each item through the key the citing file declares for the file it names, an entry added to the file's records when none is, the items of one key as one braced group. It judges nothing: whether an item resolves is the check's, which the write step runs before anything is written.

- A1 (induced) the commands that write a statement's references, through `rules.mjs` (spec-integrity R472).
  <!-- ail id: A1; sdd.from: src/spec/refwrite.ts, ../../.agents/spec/spec-integrity/README.md#R472 -->

## Use cases

### UC1 — Prepare the references of a statement (A1)

- **Trigger:** a command has the references an agent gave a statement.
- **Entry node:** `K` in the flowchart.
- **Entry points:** `prepareReferences(input)`, `deriveKey(target, taken)`, and `addEntry(text, record, key, reference)` in `src/spec/refwrite.ts` (primary) (primary).
- **Inputs:** the citing file and its text, the project, and the three lists.
- **Success:** the lists in the form a command writes, the file's text with the entries added, and the entries added.
- **serves:** ../../.agents/spec/spec-integrity/README.md#R472
- **Extensions:** none, every input has an outcome.

## Decision graph

```mermaid
flowchart TD
  K([Prepare the references of a statement])
  K -->|E1: a file| o1[A key from its name]
  K -->|E2: a design spec or a skill| o2[A key from its folder]
  K -->|E3: a URL| o3[A key from its name]
  K -->|E4: a key that is taken| o4[The next free key]
  K -->|E5: an entry added to a record| o5[Written beside metadata, or with a front matter made]
  K -->|E6: a record written as a list| o6[Refused, the record named]
  K -->|E7: items of one key| o7[One braced group]
  K -->|E8: the labels of one decision source| o8[One braced group]
  K -->|E9: a path to a file a record declares| o9[Written through its key]
  K -->|E10: a URL item| o10[Written through an entry holding the URL, or as given]
  K -->|E11: an entry added to a file opted in by the comment line| o11[Front matter with the opt-in, in place of the comment]
```

- E1 (induced) the key of an entry for a file is derived from the file's name without its `.spec.md` or extension, lowercase, with each other run of characters as one `-`, so the same file gives the same key (R498, R446).
  <!-- ail id: E1; sdd.from: ../../.agents/spec/spec-integrity/README.md#R498, ../../.agents/spec/spec-integrity/README.md#R446 -->
- E2 (induced) the key of a design spec's `README.md` or `spec.md`, or of a skill's `SKILL.md`, is derived from the name of its folder, and the root design spec's is `project-spec` in every file (R498).
  <!-- ail id: E2; sdd.from: ../../.agents/spec/spec-integrity/README.md#R498 -->
- E3 (induced) the key of an entry for a URL is derived from the last part of its path without its extension (R498, R514).
  <!-- ail id: E3; sdd.from: ../../.agents/spec/spec-integrity/README.md#R498, ../../.agents/spec/spec-integrity/README.md#R514 -->
- E4 (induced) a derived key one of the file's records declares, or the command has added, is made unique by a number after it, and always follows the key rule (R498, R503, R446).
  <!-- ail id: E4; sdd.from: ../../.agents/spec/spec-integrity/README.md#R498, ../../.agents/spec/spec-integrity/README.md#R503, ../../.agents/spec/spec-integrity/README.md#R446 -->
- E5 (induced) an entry is added to a record of the front matter, the record made before `metadata` when the file has none, and the front matter made when the file has none, and the file's other text is as it was (R473).
  <!-- ail id: E5; sdd.from: ../../.agents/spec/spec-integrity/README.md#R473 -->
- E6 (induced) an entry cannot be added to a record written as a list, which holds no key, and the command says so (R446).
  <!-- ail id: E6; sdd.from: ../../.agents/spec/spec-integrity/README.md#R446 -->
- E7 (induced) the items of one key are one braced group, in the order they first appear, one member alone without braces, and a range in braces with its `..` form (R472, R481, R482).
  <!-- ail id: E7; sdd.from: ../../.agents/spec/spec-integrity/README.md#R472, ../../.agents/spec/spec-integrity/README.md#R481, ../../.agents/spec/spec-integrity/README.md#R482 -->
- E8 (induced) the labels of one decision source are one braced group after the source (R518, R501).
  <!-- ail id: E8; sdd.from: ../../.agents/spec/spec-integrity/README.md#R518, ../../.agents/spec/spec-integrity/README.md#R501 -->
- E9 (induced) a path item that names a file a record of the citing file declares, under any key, is written through that key and adds no entry (R472, R473).
  <!-- ail id: E9; sdd.from: ../../.agents/spec/spec-integrity/README.md#R472, ../../.agents/spec/spec-integrity/README.md#R473 -->
- E10 (induced) a URL item is written through an entry holding its URL under a key derived from its name, the key alone for the whole file, and `key#ID` for an item of it; one no key form carries without deriving a URL, as a URL with a fragment that is no ID, is written as given in the list, and the command says so (R514, R529).
  <!-- ail id: E10; sdd.from: ../../.agents/spec/spec-integrity/README.md#R514, ../../.agents/spec/spec-integrity/README.md#R529 -->
- E11 (induced) an entry added to a file opted in by the `<!-- ail 1.0 -->` line gives the file front matter that carries `metadata.ail: "1.0"` in place of that line, so the file keeps its one opt-in and the items it declares still resolve (R532).
  <!-- ail id: E11; sdd.from: refwrite, spec-integrity#R532 -->
