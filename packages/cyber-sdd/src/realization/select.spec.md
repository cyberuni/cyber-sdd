---
tests:
  - parse.test.ts
  - select.test.ts
  - ../skill-scripts/code/select.test.ts
metadata:
  ail: "0.1"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.implements.code-controller: ../../skills/code-controller/code-controller.spec.md
  ail.imports.select: ./select.ts
  ail.imports.implement: ../../.agents/spec/implement/README.md
  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd
---

# Select: the tests a project criterion involves

The code spec of the script `code-controller` runs as `scripts/select.mjs` (parent R192, R194; code-controller.spec.md E66,
E77). Given references to project criteria, it reads each feature's realization, `.agents/spec/<feature>/realization.md`,
and prints, for each criterion, the edges of its collaboration graph and the tests those edges carry, so `code-controller`
runs that filtered list and never picks tests by judgment. Given changed files or pieces, it prints the project
criteria they touch. It needs no judgment, so it is its own piece, with its code in `src/realization/` and its
criteria in its vitest tests (parent R194, R167); `code-controller` cites it from the realization.

The grammar of an edge line is the statement form of parent R199 and R285, the line and its annotation, and the script reads it strictly: a line it
cannot parse is an error, never a silent gap in a selection.

- **A1** (derived) `code-controller`, which runs the script over the references it was given.
  <!-- ail sdd.from: select -->
- **A2** (derived) The Council, which runs it by hand to see what a criterion rests on.
  <!-- ail sdd.from: select -->

## Use cases

### **UC1** — Select the tests a project criterion involves (A1, A2)

<!-- ail sdd.from: select; sdd.serves: project-spec#R7, implement#R102 -->

(derived)

- **Trigger:** references to project criteria such as `implement#R1,R2`.
- **Entry node:** `Q` in the selection flowchart.
- **Entry points:** `select.mjs [--criteria] <ref>...` (primary).
- **Inputs:** the references, and the root holding `.agents/spec/`.
- **Success:** one entry per referenced criterion, in the order given, holding its edges and the tests they carry, and
  the tests of all criteria without repeats, as JSON on stdout.
- **Extensions:**
  - **UC1.1** (derived) A criterion has no section, or its feature has no realization: it is listed untraced, with no edges (E5).
    <!-- ail sdd.from: select -->
  - **UC1.2** (derived) A reference is malformed: the script stops with a usage error and prints nothing (E2).
    <!-- ail sdd.from: select -->

### **UC2** — Find the project criteria a change touches (A1)

<!-- ail sdd.from: select; sdd.serves: implement#R102 -->

(derived)

- **Trigger:** `--touches` with changed files, `--since <rev>`, or pieces.
- **Entry node:** `C` in the reverse-index flowchart.
- **Entry points:** `select.mjs --touches [--edges] ...` (primary).
- **Inputs:** the changed files or pieces, and every realization under the root.
- **Success:** each project criterion with an edge the change stands on; the changed files no edge stands on are listed
  apart. The edges, and what matched each, are printed only with `--edges` (E18).
- **Extensions:** none, a change that touches no edge prints an empty list, and its files as unmatched.

### **UC3** — Fail on a realization the grammar does not accept (A1, A2)

<!-- ail sdd.from: select -->

(derived)

- **Trigger:** either mode reads a realization that holds a malformed line.
- **Entry node:** `P` in the grammar flowchart.
- **Entry points:** both modes of `select.mjs`.
- **Inputs:** the realization file.
- **Success:** the script exits non-zero and names the file and line of the first malformed one.
- **Extensions:** none.

## Decision graph

```mermaid
flowchart TD
  Q([References to project criteria])
  Q -->|E1: each is implement#R1,R2, or a bare R2 after one| refs[The references, in order, without repeats]
  Q -->|E2: one is neither| use[A usage error, and nothing is printed]
  refs --> sec{Has the realization a section for the criterion?}
  sec -->|E3: yes| edges[Its edges in the order written, and the tests they carry]
  sec -->|E5: no section, or no realization.md| unt[Untraced, with no edges]
  edges -->|E4: a test two edges carry| once[Listed once, with both edges]
  edges -->|E6: several criteria| inv[Involved: every test once]
  C([Changed files or pieces])
  C -->|E7: a file is, or is under, a called script's path| hit[The edge, and the criterion it sits in]
  C -->|E8: a file is under the folder a called piece's cite links into| hit
  C -->|E9: a file is one an edge's source names| hit
  C -->|E10: a piece is named as an edge's callee| hit
  C -->|E11: a file no edge stands on| un[Listed as unmatched]
  P([A line of a realization])
  P -->|E12: an edge line and its annotation| ok[Parsed: id, state, caller, callee, cite, then tests, a note, or no piece spec, and sources]
  P -->|E13: a malformed line in a section, or an edge line with no annotation| err[An error naming the file and the line]
  P -->|E14: an edge of another criterion, or an ID twice| err
  P -->|E15: no front matter declaring the spec, a heading that is not a bare R<n>, or a section twice| err
  P -->|E16: prose before the first section, or under Untraced| skip[Ignored]
  C -->|E19: a file is the one a keyed source of an edge names| hit
  refs -->|E20: a vitest or integration test| pat[The pattern its runner selects it by]
  refs -->|E21: a test file whose titles are read| titles[Each title of a test call, none lost]
  Q -->|E17: the key project-spec| oE17[The spec root realization, read with every feature, cites resolved from .agents/spec/]
  C -->|E18: --touches| oE18[Prints only criterion refs and unmatched files, edges only with --edges]
```

- **E1** (decided) a reference is `implement#R1,R2`, as the Ask writes it
  (`implement#R1, R2?` reaches the script as `implement#R1,` and `R2?`), and a bare `R2` belongs to the feature before it.
  The key joining a criterion to its realization is the citation ID, never free text.
  <!-- ail sdd.from: project-spec#R195; sdd.decided-by: Council 2026-12-03 {Q135, D10} -->
- **E2** (derived) a token that is not a reference, such as free text or a bare ID with no feature before it, is a usage
  error, and the script prints nothing.
  <!-- ail sdd.from: select -->
- **E3** (decided) a criterion with a section lists that section's edges in the order written,
  and the tests each carries: eval cases of a skill (`implement cases`) or vitest tests (`vitest tests`).
  <!-- ail sdd.from: code-controller#E66 -->
- **E4** (derived) a test that several edges carry is listed once, with each edge it comes from.
  <!-- ail sdd.from: select -->
- **E5** (decided) a criterion with no section, or whose feature has no `realization.md`, is
  listed as untraced with no edges and no tests; the roll-up reads it `unevaluated`.
  <!-- ail sdd.from: code-controller#E68 -->
- **E6** (derived) the tests of all the criteria, without repeats, are listed as the set to run.
  <!-- ail sdd.from: select -->
- **E7** (derived) a changed file touches an edge whose callee is a script when the file is that
  script's path or sits under it.
  <!-- ail sdd.from: code-controller#E77 -->
- **E8** (derived) a changed file touches an edge whose callee is a piece when the file sits
  under the folder of the file the edge's cite links to.
  <!-- ail sdd.from: code-controller#E77 -->
- **E9** (derived) a changed file touches an edge whose source names it, as in `sdd.from: src/verdicts/verdicts.ts`.
  <!-- ail sdd.from: select -->
- **E10** (derived) a piece named with `--piece` touches the edges that call it.
  <!-- ail sdd.from: select -->
- **E11** (derived) a changed file that no edge stands on is listed as unmatched, so a caller sees what the index did not
  cover.
  <!-- ail sdd.from: select -->
- **E12** (decided) an edge line is `- **R<n>.<m>** (<state>) <caller> -> <callee>: [<cite>](<link>).`, its ID in bold, ending in `Tests: <owner> cases|tests `<id>`, ...`, in `The script has no piece spec yet.`, or in nothing; or, for a piece outside this repository, in `:` and a note. An edge may instead end its callee in `integration test `<file>` `<title>`.`, which carries that test and cites no piece; the test is listed as an `integration` test with the ID `<file>#<title>`. The annotation of `statement.spec.md` E14 follows the line: its `from` holds the edge's sources.
  <!-- ail from: project-spec#{R199, R285}; sdd.decided-by: Council 2026-12-03 {Q135, D14}, cyber-sdd#289 {Q69, O192}, cyber-sdd#304 {Q11, O30}, Council 2026-12-24, cyber-sdd#340, Council 2026-12-28 -->
- **E13** (decided) a line in a section that is not an edge line or the annotation under one is an error naming the file and
  line, and so is an edge line with no annotation or with one that `statement.spec.md` refuses; the script never skips it.
  <!-- ail sdd.from: project-spec#{R199, R184, R285} -->
- **E14** (derived) an edge whose ID names another criterion than its section, or an edge ID that appears twice, is an
  error.
  <!-- ail sdd.from: select -->
- **E15** (derived) a realization opens with front matter whose `implements:` declares the spec beside it, under any key that follows the key rule, as `spec-integrity: ./README.md` or `spec: ./README.md` (the first entry that names a file beside it, when it holds several), and each section's heading is the bare `R<n>` of a criterion of that spec, which a selection names as `<feature>#R<n>`, the feature being the folder that holds the file. A realization with no such front matter, a `##` heading that is neither `R<n>` nor `Untraced`, such as `<feature>#R<n>`, or a section that appears twice, is an error.
  <!-- ail sdd.from: select; sdd.decided-by: Council 2026-12-20, cyber-sdd#289 {Q413, O771, Q402, O747} -->
- **E16** (derived) the prose before the first section, and under `## Untraced`, is not parsed.
  <!-- ail sdd.from: select -->
- **E17** (assumed) the key `project-spec` names the spec root's own criteria, as `project-spec#R6`: its realization is `.agents/spec/realization.md`, read with every feature's, and an edge's cite in it stands on a path resolved from `.agents/spec/`.
  <!-- ail sdd.decided-by: Council 2026-12-09 {Q226, O346} -->
- **E18** (decided) `--touches` prints only the criterion refs and the
  unmatched files; the edges and what matched each (`via`) are printed only with `--edges`.
  <!-- ail sdd.from: code-controller#E77; sdd.decided-by: Council 2026-12-09 F152 -->
- **E19** (derived) a changed file touches an edge whose source is a key of the realization's `implements:` or `imports:`, as `legacy` or `legacy#R5`, when the file is the one the key names or sits under it.
  <!-- ail sdd.from: select -->
- **E20** (derived) each test that carries a `<file>#<title>` ID is printed with a `pattern`, the regular expression the runner's name filter selects it by: it matches the title of every row of a table, with what the runner fills in (`%s` and the like, `$name`, `${...}`) left open, and the tests inside it when the title names a `describe`; an eval case carries none.
  <!-- ail sdd.from: select -->
- **E21** (derived) the titles of a test file in JavaScript or TypeScript (`.js`, `.jsx`, `.ts`, `.tsx`, and their `.mjs`, `.cjs`, `.mts`, `.cts` forms) are read by its tokens, JSX read in `.js`, `.jsx`, and `.tsx`: each is the title of a call to `it`, `test`, or `describe`, so none is read from a string or a comment; a file in any other language, and one whose tokens lose their place, is read by its text, every `it`, `test`, or `describe` written before a title, so a title may be read that no test has and none is lost.
  <!-- ail sdd.from: select -->
