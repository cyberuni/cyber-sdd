---
tests:
  - resolve.test.ts
metadata:
  ail: "1.0"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.implements.spec-controller: ../../skills/spec-controller/spec-controller.spec.md
  ail.imports.resolve: ./resolve.ts
  ail.imports.spec-integrity: ../../.agents/spec/spec-integrity/README.md
  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd
---

# Resolve: whether an item of `sdd.from` or `sdd.serves` names something

The code spec of the piece that decides whether an item of an annotation resolves to what it names (parent R295), with its code in `src/spec/resolve.ts` and its criteria in its vitest tests; the forms before the keyed ones are read by `src/spec/legacy.ts`, which has its own spec (`legacy.spec.md`). Whether an item resolves needs no judgment, so it is one piece: the validation asks it for every item of every statement on every write, and the migration asks it for the items it writes and for which bare IDs name a statement rather than a decision, so neither spells the rule out again. It reads files and edits nothing; it fetches nothing.

- **A1** (induced) The validation and the migration of `spec-controller`, which ask whether an item of an annotation resolves, and which spec files a package holds.
  <!-- ail sdd.from: resolve, project-spec#R295 -->

## Use cases

### **UC1** (induced) — Decide whether an item resolves (A1)

<!-- ail sdd.from: resolve; sdd.serves: project-spec#R295 -->

- **Trigger:** a tool has an item of `sdd.from` or `sdd.serves` of a spec file, and needs to know whether it names something that exists.
- **Entry node:** `I` in the resolve flowchart.
- **Entry points:** `makeResolver(root, removed).why(item, file)` and `.resolveItem(item, citingFile, ctx)` in `src/spec/resolve.ts` (primary).
- **Inputs:** the item as written, the spec file it is in, and the package root.
- **Success:** nothing when the item resolves, or the reason it does not, which the validation names in its finding.
- **Extensions:** none, every item resolves or has a reason.

### **UC2** (induced) — Find the spec files and the package root (A1)

<!-- ail sdd.from: resolve; sdd.serves: project-spec#R295 -->

- **Trigger:** a tool needs every spec file under a folder, the package root of a file, or whether an item is a bare statement ID.
- **Entry node:** `S` in the resolve flowchart.
- **Entry points:** `specFiles(root)`, `packageRootOf(file)`, and `isBareId(item)` in `src/spec/resolve.ts`.
- **Inputs:** a folder, a file, or an item.
- **Success:** the spec files of the folder, the nearest folder above the file that holds a `package.json`, or whether the item is a statement ID and no decision or finding.
- **Extensions:** none, a folder that does not exist holds no spec file.

## Decision graph

```mermaid
flowchart TD
  I([An item of sdd.from or sdd.serves])
  I -->|E1: a decision, a finding, a commit, a reference, a URL, or Council and a date| fm[Resolves by its form, nothing fetched]
  I -->|E2: an ID, a range, or a wildcard| id[Resolves when the spec, its parent, or its children define it]
  I -->|E3: an ID qualified by a spec or a file| qf[Resolves when that spec or file defines it]
  I -->|E4: a path| pa[Resolves when the file exists relative to the package root, ../ included]
  I -->|E5: anything else| no[Does not resolve, with its reason]
  I -->|E6: an ID the migration removed| rm[Does not resolve]
  S([A folder, a file, or an item])
  S -->|E7: a folder| sf[Its spec files, in name order]
  S -->|E8: a file or an item| pr[Its package root, or whether it is a bare statement ID]
  I -->|E9: a key the citing file declares, with an ID| id9[Resolves when the file the key names holds the ID]
  I -->|E10: a braced group| g10[Resolves member by member]
  I -->|E11: a bare key| k11[Resolves to the whole file it names]
  I -->|E12: a path from ./ or ../| p12[Resolves from the citing folder]
  I -->|E13: a path with no ./| p13[Resolves from the skill root, or the citing folder]
  I -->|E14: a path from ~/ or /| p14[Resolves from home, or never]
  I -->|E15: a path that leaves the project| p15[Does not resolve, a legacy package-root path excepted]
  I -->|E16: a URL| u16[Accepted by its form]
  I -->|E17: a range| r17[Covers its ends level, the IDs the file declares between them]
  I -->|E18: an item of any AIL file| l18[Resolves through an item it declares, a range too, when opted in]
  I -->|E19: an item of sdd.decided-by| d19[Resolves through a declared key]
  I -->|E20: an item two forms could read| o20[Read as the first form in one order]
  I -->|E21: a legacy form| g21[Read through legacy.ts, removed by unit 8]
  I -->|E22: a failure that names no file or no kind| u22[Marked unrecognized]
  I -->|E23: the legacy forms off| s23[A decision in sdd.from refused, and each legacy form]
  I -->|E24: the path of a record entry| e24[Its reason when it names no file]
  I -->|E25: the statements an item names| n25[Named by its form, whether they exist or not, a range by its two ends]
  I -->|E26: a file reader| f26[Every file read through it, the disk by default]
  I -->|E27: a wildcard UC*, legacy off| w27[Resolves by its form when the family holds a use case, with no edge]
  I -->|E28: a bare ID the citing file defines| own28[Names its own statement, never another spec of the family]
  I -->|E29: an issue or a merge request in sdd.from or sdd.serves| s29[A source, with no label]
  I -->|E30: a bare ID in a realization| r30[Resolves against the project spec beside it alone]
  I -->|E31: a bare ID a declared file also holds| own31[Names the citing item]
  I -->|E32: words after a decision source| d32[Refused unless a list identifier or a braced group of them]
```

- **E1** (induced) a decision or a finding ID (`Q`, `O`, `P`, `D`, `F`, or `J` and a number, a list identifier with no letter suffix (R532), alone, in a run such as `Q1 O2`, or after `<repository>#<number>`), a commit hash of 7 to 40 hexadecimal characters that is not all digits, an issue or pull request reference, a URL, and `Council <date>` resolve by their form, with nothing fetched, so a commit a squash merge leaves unreachable still resolves.
  <!-- ail sdd.from: resolve, project-spec#R295, spec-integrity#R532; sdd.decided-by: cyber-sdd#289 O3 -->
- **E2** (induced) a statement ID resolves when the spec, its parent, or its children define it; a wildcard such as `UC*` when any ID of that prefix is defined there; a range such as `R1 to R3` when both ends resolve; any other is no item of the spec, its parent, or its children, and the reason says so.
  <!-- ail sdd.from: resolve, project-spec#R295 -->
- **E3** (induced) an ID qualified by `parent`, a path, a file name, or the name of a spec resolves when that spec or file defines it; a qualifier that names no spec or file, and an ID that file does not define, each have a reason.
  <!-- ail sdd.from: resolve, project-spec#R295 -->
- **E4** (induced) a path resolves when the file exists relative to the package root, a path that starts with `../` included, and has the reason that it is no file there when it does not.
  <!-- ail sdd.from: resolve, project-spec#R295 -->
- **E5** (induced) an item that is none of these, or is empty, has the reason that it is neither an ID, a path, a decision, a commit, a reference, a URL, nor a Council date, or that it is empty.
  <!-- ail sdd.from: resolve, project-spec#R295 -->
- **E6** (induced) an ID the migration is about to remove from a file no longer resolves there, though the file still holds it.
  <!-- ail sdd.from: resolve; sdd.decided-by: cyber-sdd#289 {Q125, O315} -->
- **E7** (induced) the spec files of a folder are every `*.spec.md` and every Markdown file under a `.agents/spec/` folder, in name order, with record files, the eval stubs under an `evals/` folder, and `node_modules`, `dist`, `.git`, and `.turbo` left out; a folder that does not exist holds none.
  <!-- ail sdd.from: resolve, project-spec#R283 -->
- **E8** (induced) the package root of a file is the nearest folder above it that holds a `package.json`, else, for a file under `.agents/spec/`, the folder that holds that folder, else the nearest folder above it that holds an `.agents/spec/` or a `.git`, else the file's own folder; an item is a bare statement ID when it is a statement ID and not a decision or a finding (cyber-sdd#289 Q109 O273).
  <!-- ail sdd.from: resolve; sdd.decided-by: cyber-sdd#289 {Q109, O273} -->
- **E9** (induced) `<key>#<ID>` resolves when the file the key names, in the citing file's `implements:` or `imports:`, holds the ID; an undeclared key does not resolve, and no folder or package root is tried instead.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R445, R341}, resolve -->
- **E10** (induced) `<key>#{<member>, <member>}` resolves member by member, each an ID, a list identifier, or a range; an empty group, a range outside braces, and `spec#K1..spec#K11` do not resolve.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R481, resolve -->
- **E11** (induced) a bare key in a `from` or `serves` item names the whole file its `implements:` or `imports:` entry names, and resolves when it exists; an undeclared one does not.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R528, resolve -->
- **E12** (induced) an item written `./` or `../` resolves from the citing file's folder, and `<path>#<ID>` resolves only when the file holds the ID.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R435, resolve -->
- **E13** (induced) a path with no `./` or `../` resolves from the skill root, the nearest folder holding `SKILL.md` up to the project folder, and outside a skill from the citing file's folder.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R499, resolve -->
- **E14** (induced) `~/` resolves from the home folder of the user who runs the check, and an item that starts `/` never resolves.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R500, resolve -->
- **E15** (induced) a path that leaves the project does not resolve, `~/` excepted; while the legacy forms are kept, a path with no fragment that names no file from the citing folder is tried from the package root, by `legacy.ts`.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R517, resolve -->
- **E16** (induced) a URL resolves by its form and is never fetched.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R510, resolve -->
- **E17** (induced) a range, `R1..R5` or `R1-R5`, covers the IDs the file declares at its ends level between its two ends: a number between them that the file does not declare, never used or removed, is covered by nothing and is no failure, an end the file does not declare does not resolve, digits compare as written (`E1..E5` covers nothing of `E01..E05`), and the level counts dots (`D2.1..D2.3` covers D2.1 to D2.3, not `D2`); a reversed range, and a range of mixed prefix or level, do not resolve.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R490, resolve -->
- **E18** (induced) `<key>#<ID>` into any file resolves when the file is an AIL file, opted in by the comment line or `metadata.ail`, and declares the item once, a spec file or not, and a range into it resolves when each ID of it does; a file not opted in, a label declared twice, and one written only inline do not (cyber-sdd#304 Q16).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R532, R533, R534}, resolve; sdd.decided-by: cyber-sdd#304 {Q16, Q19} -->
- **E19** (induced) in `sdd.decided-by`, `<key>#<ID>` resolves through a key `implements:` or `imports:` declares, a bare key is no form there, and `<key>#<number>` and `<key>!<number>`, each with its labels, resolve by their form through a key whose entry is a URL, and `Council <date>` and `Council` with no date, each with its labels, by their form.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R445, R501}, resolve -->
- **E20** (induced) an item that two forms could read is read as the first of them in one order, so a declared key wins over a commit ID and an ID over a path.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R531, resolve -->
- **E21** (induced) the forms before the keyed ones, `parent R295`, `R1 to R3`, bare IDs read through the family, package-root paths, and the old space-qualified items, still resolve, each read through the one hook into `src/spec/legacy.ts` (`legacy.spec.md`), which unit 8 removes; a key named `parent` that a file declares reads as any key.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R341, resolve -->
- **E22** (induced) a failure of `resolveItem` carries `unrecognized` when the item is a path to no file or an item of no recognized kind, and not when it names a file or an item that something lacks, so the check tells the two apart (spec-integrity R329).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R329, resolve -->
- **E23** (induced) a resolver made with `legacy: false` reads none of the forms before the keyed ones, E21's among them, and refuses a `Council` source and any label, `Council 2026-12-19`, `cyber-sdd#289 Q280`, or `Q280`, in `sdd.from` and `sdd.serves`, naming `sdd.decided-by` as the list that holds it; the default is `legacy: true`, until unit 8 of the build removes the legacy forms.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R502, resolve -->
- **E24** (induced) `entryWhy(ref, citingFile)` says why the path of a record entry names no file, read as a reference path is (E12 to E15), and nothing for a path that names a file or for a URL (spec-integrity R507, R514).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R507, R514}, resolve -->
- **E25** (induced) `names(item, citingFile, ctx)` returns the statements an item names by its form alone, whether or not they exist: an ID or a range its citing file's, and through the family while the legacy read lasts, an item through a key or a path the file that key or path names, a range by its two ends and never by what lies between them, and an item that names no statement, a URL, a commit, or a bare key, none.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R331, R405, R490}, resolve -->
- **E26** (induced) the resolver reads each file it resolves an item through the file reader it is given (`options.fs`, `files.ts`), the disk by default, so an edit set held in memory is resolved as it would be once written.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R320, R434}, resolve -->
- **E27** (induced) a wildcard `UC*`, with `legacy: false`, is a placeholder for the child a criterion applies to (spec-integrity R530): it resolves by its form when the citing spec's family holds a use case, expands to no IDs and covers no statement, so the graph holds no edge for it and its members are not counted; any other wildcard, and `UC*` where the family holds no use case, does not resolve.
  <!-- ail sdd.from: resolve, spec-integrity#R530; sdd.decided-by: cyber-sdd#304 {Q3, O7} -->
- **E28** (induced) a bare ID that the citing file defines names that file's own statement alone, in `names` as in `resolveItem`; the family is read only for an ID the citing file does not define, so a command that rewrites citers never takes a citation of another spec's statement of the same ID.
  <!-- ail sdd.from: resolve, UC1 -->
- **E29** (induced) in `sdd.from` and `sdd.serves`, `<key>#<number>` and `<key>!<number>` resolve by their form through a key whose entry is a URL, and one with a label, or through a key whose entry is no URL, does not.
  <!-- ail sdd.from: spec-integrity#{R501, R502}, resolve -->
- **E30** (induced) a bare ID or range in a realization names statements of the project spec beside it, with the legacy reading or without it, and never a heading of the realization or a statement of another spec of the family (R484).
  <!-- ail sdd.from: spec-integrity#R484 -->
- **E31** (induced) a bare ID that a file the citing spec declares also holds names the citing file's own item and is not ambiguous (R339).
  <!-- ail sdd.from: spec-integrity#R339 -->
- **E32** (induced) in `sdd.decided-by`, what follows a decision source is one list identifier or a braced group of them, and any other text, two labels without braces among them, does not resolve, so the check and the commands refuse it (R501, R508).
  <!-- ail sdd.from: spec-integrity#{R501, R508} -->
