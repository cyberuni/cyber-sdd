---
implements:
  - ../../.agents/spec/README.md
  - ../../skills/skills.spec.md
tests:
  - call-shape.test.ts
imports:
  project-spec: ../../.agents/spec/README.md
metadata:
  ail: "1.0"
---

# Call shape: the workflow `implement` is never called as a controller

The functional spec of the script `check:call-shape` runs from its source, `src/call-shape/check-call-shape.ts` (parent
R223, R194; `skills/skills.spec.md` R8). It is the repository's check, and no skill runs it, so no skill ships it (moved
out of the `code-controller` skill's `scripts/` by an agent 2026-12-14 to fix J138; was: `scripts/call-shape.mjs` of
the `code` skill). The name `implement` was the controller's until 9ea62b95 and is the workflow's since
R223; the workflow is called by name only and takes none of a controller's call shapes, Write, Ask, or Reconcile. Whether
a line addresses one of those shapes to `implement` needs no judgment, so it is its own piece, with its code in
`src/call-shape/call-shape.ts` and its entry in `src/call-shape/check-call-shape.ts`, and its criteria in its vitest
tests. It reads files and edits nothing. Whether a line it does not flag still treats the workflow as a controller stays
with the Oracle.

- A1 (assumed) The repository's `verify`, which fails a change that uses `implement` with a
  controller's call shape in the package's skills and specs.
  <!-- ail id: A1; sdd.from: project-spec#R223 -->

## Use cases

### UC1 — List the lines that call `implement` with a controller's call shape (A1)

- **Trigger:** `pnpm check:call-shape`, as part of `verify`.
- **Entry node:** `L` in the call-shape flowchart.
- **Entry points:** `check-call-shape.ts [--json] [<folder>...]` (primary), run by `tsx` at the package root; `findCallShapes(text,
  file)` of `src/call-shape/`.
- **Inputs:** the Markdown files under `skills/`, `.agents/spec/`, and `src/`, or under the folders given, leaving out
  `node_modules`, `dist`, eval fixtures (`files/`), eval records (`accepted/`), and `CHANGELOG.md`.
- **Success:** each finding as `file:line: text`, or as JSON; exit 0 when there is none, 1 otherwise.
- **Extensions:** none.

## Decision graph

```mermaid
flowchart TD
  L([A line of a Markdown file])
  L -->|E1: the possessive of implement, then a call shape| f[Flagged]
  L -->|E2: a call text that starts with a shape and a colon, sent to implement| f
  L -->|E3: a verb of calling, implement, then a call shape| f
  L -->|E4: a call shape, then to or on implement| f
  L -->|E5: the shape in lowercase, as in a write of| ok[Not flagged]
  L -->|E6: a call shape addressed to spec or code| ok
  L -->|E7: inside a retired statement, or a line holding was:| ok
  L -->|E8: inside an exempt statement, parent R223 in the parent README| ok
  S([The script's run])
  S -->|E9: no finding| ex0[Says so, exit 0]
  S -->|E10: a finding| ex1[Lists file, line, and text, exit 1]
  S -->|E11: no folder given| def[Reads skills, .agents/spec, and src, leaving out fixtures, records, and CHANGELOG.md]
```

- E1 (assumed) a line holding the workflow's name, backticked or not, or with the plugin
  prefix `sdd:`, in the possessive and followed by `Write`, `Ask`, or `Reconcile`, is flagged.
  <!-- ail id: E1; sdd.from: project-spec#R223 -->
- E2 (assumed) a
  backticked call text that starts `Write:`, `Ask:`, or `Reconcile:` and is sent to or on `implement` is flagged.
  <!-- ail id: E2; sdd.from: project-spec#R223 -->
- E3 (assumed) a verb of calling (send, call, ask, in any tense) followed by `implement` and a call
  shape, with at most an article or `its` between them, is flagged.
  <!-- ail id: E3; sdd.from: project-spec#R223 -->
- E4 (assumed) a call shape followed by `to` or `on` and the workflow's name is flagged.
  <!-- ail id: E4; sdd.from: project-spec#R223 -->
- E5 (assumed) the shapes are capitalized names; the same words in lowercase are prose, so "a write of `implement`'s
  inputs" is not flagged.
  <!-- ail id: E5 -->
- E6 (assumed) a call shape addressed to a controller, such as "`spec`'s Write" or "Reconcile on `code`", is not
  flagged.
  <!-- ail id: E6 -->
- E7 (assumed) a statement whose state is retired, and a line that
  holds `was:`, record history, in which `implement` was the controller; they are not flagged.
  <!-- ail id: E7 -->
- E8 (assumed) the statement that settles this check, R223 of the parent README, names the shape it flags as its
  example; it is exempt by its ID. No other statement is exempt.
  <!-- ail id: E8 -->
- E9 (assumed) with no finding, one line says so and the exit is 0; the package's own skills and specs pass.
  <!-- ail id: E9 -->
- E10 (assumed) each finding is printed as `file:line: text`, or as JSON with `--json`, and the exit is 1.
  <!-- ail id: E10 -->
- E11 (assumed) with no folder given, the script reads `skills/`, `.agents/spec/`, and `src/` under the working folder,
  and leaves out `node_modules`, `dist`, `files/`, `accepted/`, and `CHANGELOG.md`.
  <!-- ail id: E11 -->
