---
tests:
  - serves.test.ts
metadata:
  ail: "0.1"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.implements.code-controller: ../../skills/code-controller/code-controller.spec.md
  ail.imports.serves: ./serves.ts
  ail.imports.select: ./select.spec.md
  ail.imports.implement: ../../.agents/spec/implement/README.md
---

# Serves: the project criteria a piece or a test serves

The code spec of the script `code-controller` runs as `scripts/select.mjs --serves` (parent R190, R192, R194;
code-controller.spec.md E77). `select` goes from a project criterion to the pieces and tests that carry it out; this is its
reverse. When `code-controller` returns what it changed, it names the project criteria each changed piece and test serves; that
is read off the realization's edges, so it needs no judgment, and is its own piece, with its code in
`src/realization/serves.ts` and its criteria in its vitest tests (parent R194). It reads the realizations and edits
nothing. A change that began in a file, not a named piece or test, is `select.mjs --touches` (`select.spec.md` UC2).

- **A1** (derived) `code-controller`, which names the criteria each piece or test it changed serves.
  <!-- ail sdd.from: serves -->
- **A2** (derived) The Council, which runs it by hand to see what a piece or a test is for.
  <!-- ail sdd.from: serves -->

## Use cases

### **UC1** — Name the project criteria a piece or a test serves (A1, A2)

<!-- ail sdd.from: serves; sdd.serves: implement#R102 -->

(derived)

- **Trigger:** `code-controller` returns what its Write changed, or the Council asks what a piece or a test is for.
- **Entry node:** `Q` in the serves flowchart.
- **Entry points:** `select.mjs --serves <piece or test>... [--root <dir>] [--verbose]` (primary).
- **Inputs:** pieces and tests, and every realization under the root.
- **Success:** for each name given, in order, the project criteria it serves, each with its edges and how the name
  matched, as JSON on stdout; a name that serves none has an empty list.
- **Extensions:**
  - **UC1.1** (derived) A realization holds a malformed line: exit non-zero naming the file and line (E5).
    <!-- ail sdd.from: serves -->
  - **UC1.2** (derived) No name is given: a usage error (E6).
    <!-- ail sdd.from: serves -->

## Decision graph

```mermaid
flowchart TD
  Q([A piece or a test])
  Q -->|E1: it is named as an edge's callee| hit[The criterion of that edge, and the edge]
  Q -->|E2: it is the spec file an edge cites| hit
  Q -->|E3: it is a test an edge carries, by ID, by file, or as skill:case| hit
  hit -->|E4: several edges of one criterion| once[The criterion once, with each edge]
  Q -->|E7: no edge| none[An empty list, and exit 0]
  Q -->|E5: a malformed realization line| err[An error naming the file and line]
  Q -->|E6: no name| use[A usage error]
  Q -->|E8: an edge of the spec root realization, keyed project-spec| oE8[It cites a file resolved from .agents/spec/]
```

- **E1** (derived) a piece serves the project criteria whose edges call it,
  as `select.mjs --touches --piece` finds them.
  <!-- ail sdd.from: select#E10, code-controller#E77 -->
- **E2** (assumed) a piece named by its spec file serves the project criteria whose edges cite that file; no spec
  statement names a piece by its file, and the edge's cite is how the realization joins an edge to a piece's spec.
  <!-- ail -->
- **E3** (assumed) a test serves the criteria whose edges carry it: named by its ID as the realization writes it
  (`src/a.test.ts#E1`, `src/a.test.ts#<title>`), by its file for a vitest or integration test (every test of the file),
  or as `<skill>:<case>` for an eval case, since a bare case ID is the same in two skills.
  <!-- ail -->
- **E4** (derived) a criterion several edges reach is listed once, with each edge and how it
  matched.
  <!-- ail sdd.from: select#E4 -->
- **E5** (derived) a realization line the grammar does not accept stops the lookup with the file
  and line; the lookup never skips it.
  <!-- ail sdd.from: select#E13 -->
- **E6** (assumed) asking with no name is a usage error (exit 2).
  <!-- ail -->
- **E7** (derived) a name no edge stands on is listed with no criteria and the command exits 0, so
  the caller sees what the realization does not cover and can ask the Architect whether an edge is missing.
  <!-- ail sdd.from: select#E11 -->
- **E8** (assumed) an edge of the spec root's realization, keyed `project-spec`, cites a file resolved from `.agents/spec/`.
  <!-- ail sdd.decided-by: Council 2026-12-09 {Q226, O346} -->
