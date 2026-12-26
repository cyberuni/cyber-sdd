---
tests:
  - show.test.ts
metadata:
  ail: "1.0"
  ail.implements.spec-integrity: ../../.agents/spec/spec-integrity/README.md
  ail.imports.show: ./show.ts
  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd
---

# Show: a statement and its references

The code spec of the command that reads a statement (spec-integrity UC19, R307, R308, R309, R366, R402, R493, R530), with its code in `src/spec/show.ts` and its criteria in its vitest tests. It reads the project through the one reading the check uses (`reading.ts`) and changes no file. The citers it lists are those the graph covers: statements, use case field bullets and outcome sentences, test names, `verdicts.md` rows, and realization keys.

- **A1** (derived) the Council and an agent that changes specs, who read a statement through `rules.mjs read` (spec-integrity A1, A8).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R307, show -->

## Use cases

### **UC1** — Read a statement (A1)

<!-- ail sdd.from: show; sdd.serves: spec-integrity#R307 -->

(derived)

- **Trigger:** the Council or an agent needs to know what a statement says and what it is connected to.
- **Entry node:** `S` in the flowchart.
- **Entry points:** `showStatement(root, name)` in `src/spec/show.ts` and `rules.mjs read` (primary) (primary).
- **Inputs:** the statement, `<path>#<ID>` or a bare ID.
- **Success:** the statement's text and state, what it cites, and every citer the graph covers, or why the ID names none.
- **Extensions:** none, every input has an outcome.

## Decision graph

```mermaid
flowchart TD
  S([Read a statement])
  S -->|E1: a statement named by its path and ID| o1[Its text, state, cites, and citers]
  S -->|E2: a bare ID that names one statement| o2[The same]
  S -->|E3: an ID that names no statement| o3[Said so, no file changed]
  S -->|E4: a bare ID that names several statements| o4[The candidates named]
  S -->|E5: a statement nothing cites| o5[Shown with no citers]
  S -->|E6: an item that does not resolve| o6[Shown as unresolved with its cause]
  S -->|E7: a wildcard| o7[Shown as a placeholder]
  S -->|E8: a key and an ID on the command line| o8[Refused]
  S -->|E9: a use case field bullet that cites it| o9[Listed among the citers by its field]
  S -->|E10: the skill script| o10[The same result]
  S -->|E11: a line address, <path>:<line>| o11[The statement at that line, or the line said]
  S -->|E12: a code use case| o12[Read like any statement]
  S -->|E13: a test name, a verdict row, or a realization key that cites it| o13[Listed among the citers]
  S -->|E14: a field bullet or outcome sentence that cites it| o14[Named by the address update accepts]
```

- **E1** (derived) reading `<path>#<ID>` shows the statement's text and state, each item it cites with the statements it resolves to, and every citer of it with its kind, file, and line (R307, R493).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R307, R493} -->
- **E2** (derived) a bare ID that names one statement of the project is read as `<path>#<ID>` of that statement (R493).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R493 -->
- **E3** (derived) an ID that names no statement is said so, nothing is chosen, and no file is changed (R308).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R308 -->
- **E4** (derived) a bare ID that names more than one statement of the project is said so, each candidate is named by file and line, and none is read (R308, R493).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R308, R493} -->
- **E5** (derived) a statement nothing cites is shown with an empty list of citers, and that is not an error (R309).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R309 -->
- **E6** (derived) an item the statement cites that does not resolve is shown as unresolved with its cause, and the read does not fail (R366).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R366 -->
- **E7** (derived) a wildcard item, an ID prefix followed by `*`, is shown as a placeholder and not as unresolved (R530, R366).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R530, R366} -->
- **E8** (derived) `<key>#<ID>` is refused on the command line, where no file declares the key, and the shell path form is named (R493).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R493 -->
- **E9** (derived) a use case's field bullet or an outcome sentence that cites the statement is listed among its citers, named by the address `update` accepts (R307, R402).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R307, R402} -->
- **E10** (derived) `rules.mjs read` of the `spec-controller` skill gives the result of `showStatement` for the same input, printing it and exiting 0, or printing that the ID names none and exiting 1, and changes no file (R342).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R342, R307} -->
- **E11** (derived) a line address, `<path>:<line>`, names the statement at that line of a spec file, so a statement whose ID another statement of its file also holds is read, with its own citations, and a line that is no statement line is refused with what is there said; an ID-less paragraph that opens with its state is read with an empty ID and no citers (R402, R493).
  <!-- ail sdd.from: spec-integrity#R402 -->
- **E12** (derived) `read` of a use case of a code spec, `<path>#UC<n>`, gives its state, its text after the dash, the items of its `sdd.from`, `sdd.serves`, and `sdd.decided-by` with what each resolves to, and each citer of the use case, as it does for any statement (spec-integrity R548, R402).
  <!-- ail sdd.from: spec-integrity#R548; sdd.decided-by: cyber-sdd#304 {Q37, O91}; sdd.serves: spec-integrity#R341 -->
- **E13** (derived) a test name that holds the statement's ID as a whole token anywhere in it, a `verdicts.md` row, and a realization heading or Untraced line that cite the statement are listed among its citers with the citer's kind, file, and line (R307).
  <!-- ail sdd.from: spec-integrity#R307 -->
- **E14** (derived) a use case's field bullet is named among the citers by `<path>#<UC ID> <Field>`, and an outcome sentence by the path of its spec file, the addresses `update` accepts (R402).
  <!-- ail sdd.from: spec-integrity#R402 -->
