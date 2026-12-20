---
implements:
  - ../../.agents/spec/spec-integrity/README.md
tests:
  - integrity.test.ts
metadata:
  ail: "1.0"
---

# Integrity: the findings of the spec reference graph for one file

The functional spec of the piece that judges one spec file against the spec reference graph (spec-integrity R327 to R330, R373, R374, R399, R446, R502, R507, R509, R518), with its code in `src/spec/integrity.ts` and its criteria in its vitest tests. It reads through the shared resolver (`resolve.ts`), the records (`entries.ts`), and the labels (`labels.ts`), and judges what they return; the structural check `validate.ts` V2 and the whole-project check `project.ts` both call it, so they report the same finding for the same file.

- A1 (induced) The structural check of `spec-controller` (`validate.ts`, V2), and the whole-project check (`project.ts`), which ask for the findings of a file.
  <!-- ail id: A1; sdd.from: src/spec/integrity.ts, ../../.agents/spec/spec-integrity/README.md#R341 -->

## Use cases

### UC1 — Judge one spec file (A1)

- **Trigger:** a check holds a spec file and its resolver.
- **Entry node:** `I` in the integrity flowchart.
- **Entry points:** `fileFindings(file, text, doc, context)` and `makeContext(root, legacy)` in `src/spec/integrity.ts` (primary).
- **Inputs:** the file, its text, and a context holding the resolver and which files are spec files.
- **Success:** the failures of the file, each with a kind and a line, the cites it holds, and the statements it marks to be removed.
- **serves:** ../../.agents/spec/spec-integrity/README.md#R341
- **Extensions:** none, a file that holds nothing to judge has no failure.

## Decision graph

```mermaid
flowchart TD
  I([A spec file])
  I -->|E1: a citation that names nothing| o1[Reported as invalid, or as unrecognized]
  I -->|E2: a statement that cites itself| o2[Reported as a self-citation]
  I -->|E3: an item that repeats another of its list| o3[Reported as a duplicate]
  I -->|E4: a decision list| o4[Counted one item for each label]
  I -->|E5: an ID of a file| o5[Unique within the file, and the same ID in another file is no duplicate]
  I -->|E6: a record of the front matter| o6[Reported when its key or file breaks a rule]
  I -->|E7: an entry of a record| o7[Reported when its path names no file, or a child declares its parent in implements]
  I -->|E8: a record written as a list| o8[Holds no key and no failure, until the migration]
  I -->|E9: a statement the form refuses| o9[Reported as unreadable with its line]
  I -->|E10: a decision in sdd.from or sdd.serves| o10[Refused when the legacy forms are off, with sdd.decided-by named]
  I -->|E11: a citation of a removed statement| o11[Reported as a removed reference, not as one that names nothing]
  I -->|E12: an invalid reference the registry held| o12[Reported with the value the registry held]
```

- E1 (induced) an item of `sdd.from`, `sdd.serves`, or `sdd.decided-by` that does not resolve is a finding of kind `invalid-reference`, and a path to no file or an item of no recognized kind one of kind `unrecognized-reference`, each with the line of its statement and the reason the resolver gives.
  <!-- ail id: E1; sdd.from: src/spec/integrity.ts, ../../.agents/spec/spec-integrity/README.md#R328, ../../.agents/spec/spec-integrity/README.md#R329 -->
- E2 (induced) a statement whose `sdd.from` or `sdd.serves` item resolves to the statement itself, alone or inside a range, is a finding of kind `self-citation`, naming the item.
  <!-- ail id: E2; sdd.from: src/spec/integrity.ts, ../../.agents/spec/spec-integrity/README.md#R330 -->
- E3 (induced) an item that repeats another of the same list is a finding of kind `duplicate`, told apart from an invalid reference: two items that resolve to one statement in any form, two items whose ranges overlap or hold one another, and, for an item that names no statement, two written alike with the same key or path and the same label; an ID next to a range end, `R1..R5, R6`, covers nothing in common and is no duplicate, and an item through a key and one through a path to a file that is no spec file are no duplicate of each other.
  <!-- ail id: E3; sdd.from: src/spec/integrity.ts, ../../.agents/spec/spec-integrity/README.md#R374, ../../.agents/spec/spec-integrity/README.md#R490 -->
- E4 (induced) a `sdd.decided-by` item counts as one item for each label it carries, its source the qualifier, so `cyber-sdd#289 {Q97, O245}` holds two items and `repo#289 Q1` repeated, or a label written again under the same source, is a duplicate; a legacy decision in `sdd.from` names no statement and is a duplicate only when written alike.
  <!-- ail id: E4; sdd.from: src/spec/integrity.ts, ../../.agents/spec/spec-integrity/README.md#R518 -->
- E5 (induced) an ID that labels two items of one file, a design or a functional spec, is a finding of kind `duplicate-id` for each item, with its line; the same ID in two files, a heading under Criteria that groups criteria by a use case, and a row of a table headed `Edge` label no duplicate.
  <!-- ail id: E5; sdd.from: src/spec/integrity.ts, ../../.agents/spec/spec-integrity/README.md#R385, ../../.agents/spec/spec-integrity/README.md#R399 -->
- E6 (induced) a key of `implements:`, `imports:`, or `sources:` that breaks the key rule, a key declared in two of the three, and a file declared under two keys of `implements:` and `imports:` (a `sources:` entry for one of those files is no second entry) are each a finding of kind `record`, with the line of the entry.
  <!-- ail id: E6; sdd.from: src/spec/integrity.ts, ../../.agents/spec/spec-integrity/README.md#R446, ../../.agents/spec/spec-integrity/README.md#R503, ../../.agents/spec/spec-integrity/README.md#R504, ../../.agents/spec/spec-integrity/README.md#R507 -->
- E7 (induced) an entry whose path names no file is a finding of kind `record`, and so is an `implements:` entry of a design spec whose folder is below another that names the spec file of the folder above, which belongs in `imports:`; an entry that is a URL is checked by its form.
  <!-- ail id: E7; sdd.from: src/spec/integrity.ts, ../../.agents/spec/spec-integrity/README.md#R507, ../../.agents/spec/spec-integrity/README.md#R509 -->
- E8 (induced) a record written as a list, the form before the keyed one, is read as holding no key and is no finding, until the migration of unit 8 of the build.
  <!-- ail id: E8; sdd.from: src/spec/integrity.ts, ../../.agents/spec/spec-integrity/README.md#R446 -->
- E9 (induced) a statement the form refuses, or a file that holds statements and does not opt in, is a finding of kind `unreadable` with its line; the bare IDs under the `## Untraced` of a realization are keys, and no statement.
  <!-- ail id: E9; sdd.from: src/spec/integrity.ts, ../../.agents/spec/spec-integrity/README.md#R373, ../../.agents/spec/spec-integrity/README.md#R505 -->
- E10 (induced) a context made with the legacy forms off reports a decision source or label in `sdd.from` or `sdd.serves` as a finding that names `sdd.decided-by`; the default context accepts it, until unit 8 of the build.
  <!-- ail id: E10; sdd.from: src/spec/integrity.ts, ../../.agents/spec/spec-integrity/README.md#R502 -->
- E11 (induced) when the registry knows a statement as removed, retired or kept though gone from the files, an item that names it, alone or as the end of a range, is a finding of kind `removed-reference` with the line of its statement, and one that names no statement the registry knows removed stays `invalid-reference`; a range that only spans a removed statement between its ends names it not (R490), and a project with no registry reports each as `invalid-reference`.
  <!-- ail id: E11; sdd.from: src/spec/integrity.ts, ../../.agents/spec/spec-integrity/README.md#R331 -->
- E12 (induced) an invalid reference of a statement the registry held names what the registry held for that item, in its message and in `before`, and names nothing when the registry did not hold the statement.
  <!-- ail id: E12; sdd.from: src/spec/integrity.ts, ../../.agents/spec/spec-integrity/README.md#R363 -->
