---
tests:
  - refwrite.test.ts
metadata:
  ail: "0.1"
  ail.implements.spec-integrity: ../../.agents/spec/spec-integrity/README.md
  ail.imports.refwrite: ./refwrite.ts
---

# Refwrite: the form a command writes a reference in

The code spec of how a command writes the references of a statement (spec-integrity R472, R473, R481, R482, R498, R514, R518, R529), with its code in `src/spec/refwrite.ts` and its criteria in its vitest tests: each item through the key the citing file declares for the file it names, an entry added to the file's records when none is, the items of one key as one braced group. It judges nothing: whether an item resolves is the check's, which the write step runs before anything is written.

- **A1** (derived) the commands that write a statement's references, through `rules.mjs` (spec-integrity R472).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R472, refwrite -->

## Use cases

### **UC1** — Prepare the references of a statement (A1)

<!-- ail sdd.from: refwrite; sdd.serves: spec-integrity#R472 -->

(derived)

- **Trigger:** a command has the references an agent gave a statement.
- **Entry node:** `K` in the flowchart.
- **Entry points:** `prepareReferences(input)`, `deriveKey(target, taken)`, and `addEntry(text, record, key, reference)` in `src/spec/refwrite.ts` (primary) (primary).
- **Inputs:** the citing file and its text, the project, and the three lists.
- **Success:** the lists in the form a command writes, the file's text with the entries added, and the entries added.
- **Extensions:** none, every input has an outcome.

## Decision graph

```mermaid
flowchart TD
  K([Prepare the references of a statement])
  K -->|E1: a file| o1[A key from its name]
  K -->|E2: a spec or a skill| o2[A key from its folder]
  K -->|E3: a URL| o3[A key from its name]
  K -->|E4: a key that is taken| o4[Refused, the entries named]
  K -->|E5: an entry added to a record| o5[Written under metadata, or with a front matter made]
  K -->|E6: a front matter that can hold no entry| o6[Refused, the reason named]
  K -->|E7: items of one key| o7[One braced group]
  K -->|E8: the labels of one decision source| o8[One braced group]
  K -->|E9: a path to a file a record declares| o9[Written through its key]
  K -->|E10: a URL item| o10[Written through an entry holding the URL, or as given]
  K -->|E11: an entry added to a file opted in by the comment line| o11[Front matter with the opt-in, in place of the comment]
  K -->|E12: a derived key that begins with a digit| o12[Refused, and the caller gives the key]
```

- **E1** (derived) the key of an entry for a file is derived from the file's name without its `.spec.md` or extension, lowercase, with each other run of characters as one `-`, so the same file gives the same key (R498, R446).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R498, R446} -->
- **E2** (derived) the key of a spec's `README.md` or `spec.md`, or of a skill's `SKILL.md`, is derived from the name of its folder, and the root project spec's is `project-spec` in every file (R498).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R498 -->
- **E3** (derived) the key of an entry for a URL is derived from the last part of its path without its extension (R498, R514).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R498, R514} -->
- **E4** (derived) a derived key that equals one of the file's records declares, or one the command has derived for this change, or that would not begin with a letter, is derived for none of the entries involved: the command refuses under the reason `key-collision`, names them, never adds a number, and a derived key always follows the key rule (R498, R503, R446).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R498, R503, R446} -->
- **E5** (derived) an entry is added to a record of the front matter, one line under `metadata` after the last entry of its record, `metadata` and the front matter made when the file has none, and the file's other text is as it was (R473).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R473 -->
- **E6** (derived) an entry cannot be added to a front matter that cannot be read or whose `metadata` is no map of keys, and the command says so (R446).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R446 -->
- **E7** (derived) the items of one key are one braced group, in the order they first appear, one member alone without braces, and a range in braces with its `..` form (R472, R481, R482).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R472, R481, R482} -->
- **E8** (derived) the labels of one decision source are one braced group after the source (R518, R501).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R518, R501} -->
- **E9** (derived) a path item that names a file a record of the citing file declares, under any key, is written through that key and adds no entry (R472, R473).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R472, R473} -->
- **E10** (derived) a URL item is written through an entry holding its URL under a key derived from its name, the key alone for the whole file, and `key#ID` for an item of it; one no key form carries without deriving a URL, as a URL with a fragment that is no ID, is written as given in the list, and the command says so (R514, R529).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R514, R529} -->
- **E11** (derived) an entry added to a file opted in by the `<!-- ail 0.1 -->` line gives the file front matter that carries `metadata.ail: "0.1"` in place of that line, so the file keeps its one opt-in and the items it declares still resolve (R532).
  <!-- ail sdd.from: refwrite, spec-integrity#R532; sdd.decided-by: Council 2026-12-28 -->
- **E12** (derived) a key derived for an entry that would not begin with a letter, as one from `0037-keys.md`, is refused under the reason `key-collision` with the entry named, and an entry that has a key keeps it.
  <!-- ail sdd.from: spec-integrity#{R446, R498}, refwrite -->
