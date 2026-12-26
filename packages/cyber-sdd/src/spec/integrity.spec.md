---
tests:
  - integrity.test.ts
metadata:
  ail: "1.0"
  ail.implements.spec-integrity: ../../.agents/spec/spec-integrity/README.md
  ail.imports.integrity: ./integrity.ts
  ail.imports.project-spec: ../../.agents/spec/README.md
  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd
---

# Integrity: the findings of the spec reference graph for one file

The code spec of the piece that judges one spec file against the spec reference graph (spec-integrity R327 to R330, R373, R374, R399, R446, R502, R507, R509, R518), with its code in `src/spec/integrity.ts` and its criteria in its vitest tests. It reads through the shared resolver (`resolve.ts`), the records (`entries.ts`), and the labels (`labels.ts`), and judges what they return; the structural check `folder-check.ts` V2 and the whole-project check `project.ts` both call it, so they report the same finding for the same file.

- **A1** (derived) The structural check of `spec-controller` (`folder-check.ts`, V2), and the whole-project check (`project.ts`), which ask for the findings of a file.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R341, integrity -->

## Use cases

### **UC1** — Judge one spec file (A1)

<!-- ail sdd.from: integrity; sdd.serves: spec-integrity#R341 -->

(derived)

- **Trigger:** a check holds a spec file and its resolver.
- **Entry node:** `I` in the integrity flowchart.
- **Entry points:** `fileFindings(file, text, doc, context)` and `makeContext(root, registry, fs)` in `src/spec/integrity.ts` (primary).
- **Inputs:** the file, its text, and a context holding the resolver and which files are spec files.
- **Success:** the failures of the file, each with a kind and a line, the cites it holds, and the statements it marks to be removed.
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
  I -->|E7: an entry of a record| o7[Reported when its path names no file, implements names no spec file, or a child declares its parent in implements]
  I -->|E8: a record at the top level| o8[Reported, giving the line to write, and holds no key]
  I -->|E9: a statement the form refuses| o9[Reported as unreadable with its line]
  I -->|E10: a decision in sdd.from or sdd.serves| o10[Refused, with sdd.decided-by named]
  I -->|E11: a citation of a removed statement| o11[Reported as a removed reference, not as one that names nothing]
  I -->|E12: an invalid reference the registry held| o12[Reported with the value the registry held]
  I -->|E13: a code use case written plain| o13[Reported as a use-case-form finding]
  I -->|E15: a verdict record with several rows of one ID| o14v[No duplicate]
  I -->|E16: an edge a table row of the decision graph names| o16[Reported as an invalid reference when no statement declares it]
  I -->|E17: a spec use case written plain| o17[Reported as a use-case-form finding]
```

- **E1** (derived) an item of `sdd.from`, `sdd.serves`, or `sdd.decided-by` that does not resolve is a finding of kind `invalid-reference`, and a path to no file or an item of no recognized kind one of kind `unrecognized-reference`, each with the line of its statement and the reason the resolver gives.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R328, R329}, integrity -->
- **E2** (derived) a statement whose `sdd.from` or `sdd.serves` item resolves to the statement itself, alone or inside a range, is a finding of kind `self-citation`, naming the item.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R330, integrity -->
- **E3** (derived) an item that repeats another of the same list is a finding of kind `duplicate`, told apart from an invalid reference: two items that resolve to one statement in any form, two items whose ranges overlap or hold one another, and, for an item that names no statement, two written alike with the same key or path and the same label; an ID next to a range end, `R1..R5, R6`, covers nothing in common and is no duplicate, and an item through a key and one through a path to a file that is no spec file are no duplicate of each other.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R374, R490}, integrity -->
- **E4** (derived) a `sdd.decided-by` item counts as one item for each label it carries, its source the qualifier, so `cyber-sdd#289 {Q97, O245}` holds two items and `repo#289 Q1` repeated, or a label written again under the same source, is a duplicate.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R518, integrity -->
- **E5** (derived) an ID that labels two items of one file, a project or a code spec, is a finding of kind `duplicate-id` for each item, with its line, whether the label is bold or bare; the same ID in two files, a heading under Criteria that groups criteria by a use case, bare or bold, and a table row, which names an item and declares none (R546), label no duplicate.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R385, R399}, integrity; sdd.decided-by: Council 2026-12-24 -->
- **E6** (derived) a key of `implements:` or `imports:` that breaks the key rule, a key declared twice in the file, in one record or in both, and a file or a repository declared under two keys are each a finding of kind `record`, with the line of the entry.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R446, R503, R504, R507}, integrity -->
- **E7** (derived) an entry whose path names no file is a finding of kind `record`, and so is an `implements:` entry whose path names a file that is no spec file, and one of a spec whose folder is below another that names the spec file of the folder above, which belongs in `imports:`; an entry that is a URL is checked by its form.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R507, R509}, integrity -->
- **E8** (derived) an `implements:`, `imports:`, or `sources:` record at the top level of the front matter, the form before the present one, is a finding of kind `record` with its line, names its line and gives the line to write under `metadata` for each entry, and holds no key.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R446, integrity; sdd.decided-by: Council 2026-12-26, cyber-sdd#419 -->
- **E9** (derived) a statement the form refuses, or a file that holds statements and does not opt in, is a finding of kind `unreadable` with its line; the bare IDs under the `## Untraced` of a realization are keys, and no statement.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R373, R505}, integrity -->
- **E10** (derived) a decision source or label in `sdd.from` or `sdd.serves` is a finding that names `sdd.decided-by`.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R502, integrity -->
- **E11** (derived) when the registry knows a statement as removed, retired or kept though gone from the files, an item that names it, alone or as the end of a range, is a finding of kind `removed-reference` with the line of its statement, and one that names no statement the registry knows removed stays `invalid-reference`; a range that only spans a removed statement between its ends names it not (R490), and a project with no registry reports each as `invalid-reference`.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R331, integrity -->
- **E12** (derived) an invalid reference of a statement the registry held names what the registry held for that item, in its message and in `before`, and names nothing when the registry did not hold the statement.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R363, integrity -->
- **E13** (derived) a code spec, a `*.spec.md` file, whose use case is a plain heading `### UC<n> …` with no bold ID, or that holds a `- **serves:**` field bullet, is a finding of kind `use-case-form` for each, with its line, saying that the heading takes the form of project-spec R199 and that the link goes in `sdd.serves` of the annotation under the heading; a bold heading, a project or feature spec, and a plain heading or bullet inside a code fence are no finding (spec-integrity R549, project-spec R199, R286).
  <!-- ail sdd.from: spec-integrity#R549, project-spec#{R199, R286}; sdd.decided-by: cyber-sdd#304 {Q37, O91}; sdd.serves: spec-integrity#R341 -->
- **E15** (derived) a spec verdict record, `verdicts.md`, is no spec file, so several rows of one ID in it are not reported as a duplicate label (R399, R536).
  <!-- ail sdd.from: spec-integrity#R536 -->
- **E16** (derived) an edge that opens a table row of a decision graph refers to the statement that declares it, so one that no statement of the file declares is a finding of kind `invalid-reference` with the line of the row; a row in a code fence is no reference, and an edge label of a Mermaid block is not judged.
  <!-- ail sdd.from: spec-integrity#R546; sdd.decided-by: Council 2026-12-24 -->
- **E17** (derived) a use case of a project or feature spec written as a plain heading, `### UC<n> — <title>`, under its Use cases section is a finding of kind `use-case-form` with its line, so a spec in the old form is never read as one with no use case; it names the line and gives the heading to write in the current form; the group headings `### UC<n>` of its criteria are none.
  <!-- ail sdd.from: project-spec#{R199, R283}; sdd.decided-by: Council 2026-12-24, cyber-sdd#340, Council 2026-12-26, cyber-sdd#419; sdd.serves: spec-integrity#R341 -->
