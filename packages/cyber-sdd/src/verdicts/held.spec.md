---
tests:
  - held.test.ts
metadata:
  ail: "1.0"
  ail.implements.project-spec: ../../.agents/spec/README.md
---

# Held: statements a review moved out of a project spec

The code spec of `rules.mjs hold`, which `spec-controller` runs, `rules.mjs release`, which `code-controller` runs,
and `rules.mjs held` and `gate --spec`, which `implement-workflow` and `sdd` run (parent R334, R336). A statement that moves to a code spec may move before any code spec is there to take it, so it
waits in `for-code.md` beside its project spec. Both moves are scripted so that none is lost and no settled one moves
unasked. Which statements are mechanics stays with the skill. The code is `src/verdicts/held.ts`.

## Use cases

- **A1** (derived) `spec-controller`, which moves statements after a rethink.
  <!-- ail sdd.from: project-spec#R336 -->
- **A2** (derived) `code-controller`, which writes code specs.
  <!-- ail sdd.from: project-spec#R336 -->
- **A3** (derived) `implement-workflow` and `sdd`, which carry a change to its hand-off.
  <!-- ail sdd.from: project-spec#R336 -->

### **UC1** — Move a statement out of a project spec (A1)

<!-- ail sdd.from: project-spec#R336 -->

(derived)

- Trigger (derived) a statement is to move to a code spec.
  <!-- ail sdd.from: project-spec#R336 -->
- Entry node (derived) `H` in the flowchart.
  <!-- ail sdd.from: project-spec#R336 -->
- Entry points (derived) `rules.mjs hold <statement> [--approved-by <where>]` (primary).
  <!-- ail sdd.from: project-spec#R336 -->
- Inputs (derived) the statement, and where the Council approved the move when it is settled.
  <!-- ail sdd.from: project-spec#R336 -->
- Success (derived) the statement is gone from the spec and listed in `for-code.md` beside it.
  <!-- ail sdd.from: project-spec#R336 -->
- Extensions (derived) none, since a refusal is an outcome.
  <!-- ail sdd.from: project-spec#R336 -->

### **UC2** — Drop a held statement that a code spec now holds (A2)

<!-- ail sdd.from: project-spec#R336 -->

(derived)

- Trigger (derived) a code spec statement says what a held one did.
  <!-- ail sdd.from: project-spec#R336 -->
- Entry node (derived) `D` in the flowchart.
  <!-- ail sdd.from: project-spec#R336 -->
- Entry points (derived) `rules.mjs release <project spec>#<ID> --to <statement>` (primary).
  <!-- ail sdd.from: project-spec#R336 -->
- Inputs (derived) the held statement and the statement that now says it.
  <!-- ail sdd.from: project-spec#R336 -->
- Success (derived) the line is gone from `for-code.md`.
  <!-- ail sdd.from: project-spec#R336 -->
- Extensions (derived) none, since a refusal is an outcome.
  <!-- ail sdd.from: project-spec#R336 -->

### **UC3** — Report what still waits for a code spec (A3)

<!-- ail sdd.from: project-spec#R336 -->

(derived)

- Trigger (derived) a change nears its hand-off.
  <!-- ail sdd.from: project-spec#R336 -->
- Entry node (derived) `C` in the flowchart.
  <!-- ail sdd.from: project-spec#R336 -->
- Entry points (derived) `rules.mjs held <project spec folder>...` (primary), and `rules.mjs gate --spec <project spec folder>...`.
  <!-- ail sdd.from: project-spec#R336 -->
- Inputs (derived) the project spec folders of the features the change touched.
  <!-- ail sdd.from: project-spec#R336 -->
- Success (derived) each held statement is named, and no gate passes over one.
  <!-- ail sdd.from: project-spec#R336 -->
- Extensions (derived) none, since a waiting statement is an outcome.
  <!-- ail sdd.from: project-spec#R336 -->

## Decision graph

```mermaid
flowchart TD
  H([Move a statement]) -->|E1: an unsettled statement| k[Gone from the spec, listed beside it]
  H -->|E2: a settled statement| a[Moved only with the Council's approval]
  H -->|E3: the statement cannot be removed| r[Refused, nothing held]
  H -->|E4: no statement of a project spec| r
  D([Drop a held statement]) -->|E5: the destination is named| g[The line is gone, and the file with the last one]
  H -->|E6: the skill scripts| s[A refusal fails the command]
  D -->|E7: the held statement is dropped| t[The old ID points at the new one, whose record keeps what was held]
  C([Report what waits]) -->|E8: held| w[Named, and the command fails]
  C -->|E9: gate| nb[Not passing, the statements listed]
  C -->|E10: gate naming no spec| nr[Refused]
  C -->|E11: deprecated feature| dp[Listed, blocking nothing]
  C -->|E12: the spec is removed| rm[What it held goes with it]
```

- **E1** (derived) an unsettled statement is removed from its project spec and listed in `for-code.md` with its ID, state, text, and sources, with the whole statement and its record entry kept under that line.
  <!-- ail sdd.from: project-spec#R336 -->
- **E2** (derived) an `approved`, `decided`, or `accepted` statement is refused with nothing written unless `--approved-by` says where the Council approved the move, which the listed line then names.
  <!-- ail sdd.from: project-spec#R334 -->
- **E3** (derived) when the removal is refused, as for a statement that is still cited, `for-code.md` is left as it was.
  <!-- ail sdd.from: project-spec#R336 -->
- **E4** (derived) a name that is no statement of a project spec is refused with nothing written.
  <!-- ail sdd.from: project-spec#R336 -->
- **E5** (derived) the line is dropped only when the ID is held and `--to` names a statement of a code spec, or one of the same project spec that was not in it when the held one left, as an outcome moved out by mistake and created again is; any other is refused with nothing written, and the file goes with its last line.
  <!-- ail sdd.from: project-spec#R336 -->
- **E6** (derived) `rules.mjs hold` of `spec-controller` and `rules.mjs release` of `code-controller` print the result, and fail on a refusal.
  <!-- ail sdd.from: project-spec#R336 -->
- **E7** (derived) a release writes what was held, with its Council sources, approval, and record entry, into the record of the statement named, and under the held ID in the project spec's record a pointer to that statement.
  <!-- ail sdd.from: project-spec#R336 -->
- **E8** (derived) `held` names each held statement of each folder and fails while one waits; a folder that is not there is refused.
  <!-- ail sdd.from: project-spec#R336 -->
- **E9** (derived) `gate --spec` does not pass while a named spec holds a statement, whatever the verdicts, and lists what it holds.
  <!-- ail sdd.from: project-spec#R336 -->
- **E10** (derived) the `gate` of `implement-workflow` is refused without `--spec`.
  <!-- ail sdd.from: project-spec#R336 -->
- **E11** (derived) what a deprecated feature holds is listed and blocks neither `held` nor a gate, since a deprecation sends `code-controller` no Write.
  <!-- ail sdd.from: project-spec#R336 -->
- **E12** (derived) removing a project spec removes its `for-code.md`, since nothing could release what it held.
  <!-- ail sdd.from: project-spec#R336 -->
