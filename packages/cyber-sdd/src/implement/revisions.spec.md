---
implements:
  - ../../.agents/spec/README.md
  - ../../skills/implement-workflow/implement-workflow.spec.md
tests:
  - revisions.test.ts
imports:
  revisions: ./revisions.ts
  implement-workflow: ../../skills/implement-workflow/implement-workflow.spec.md
  project-spec: ../../.agents/spec/README.md
metadata:
  ail: "1.0"
---

# Revisions: how many times a failure was already revised

The functional spec of the rule `implement-workflow` runs as `scripts/rules.mjs revisions` (parent R184, R194; implement-workflow.spec.md E29,
E30; parent R54, R78). The workflow revises a failed gate while fewer than two revisions have left
the same failure, and each revision is committed with the criterion ID, the failing check, and its number in the
message, so a later session counts the revisions already made from the history (E29). Counting commits needs no
judgment, so it is its own piece, with its code in `src/implement/revisions.ts` and its criteria in its vitest tests. It
reads git and edits nothing. Whether a failure is the same failure, and what revising again means, stay with the
workflow.

- A1 (induced) `implement-workflow`, which counts the revisions of a failure before it revises again or stops.
  <!-- ail id: A1; sdd.from: revisions -->

## Use cases

### UC1 — Count the revisions of a failure (A1)

- **Trigger:** a gate failed again after a revision ran, or a session resumed with a failure in hand.
- **Entry node:** `Rv` in the revisions flowchart.
- **Entry points:** `rules.mjs revisions --criterion <ID> --check "<failing check>" [--feature <name>] [--kind test|judge]` (primary), run at
  the repository root.
- **Inputs:** the criterion ID, the failing check as the revision commits name it, and optionally the feature whose
  commit scope they carry.
- **Success:** the count of revisions of that failure in the history of the checked-out commit, each with its hash,
  subject, and number, and whether the limit is reached: two for a test failure, three for a judge finding (E5).
- **serves:** parent#R54, parent#R78, parent#R258
- **Extensions:**
  - UC1.1 (induced) The history has no revision of that failure: the count is 0 and the workflow revises.
    <!-- ail id: UC1.1; sdd.from: revisions -->

## Decision graph

```mermaid
flowchart TD
  Rv([A failure: a criterion ID and a failing check])
  Rv -->|E1: a commit in the history names the criterion, the check, and a number| c[It is one revision of that failure]
  Rv -->|E2: a commit names another criterion, another check, or another feature's scope| o[It is not counted]
  c --> n{How many?}
  n -->|E3: fewer than two| again[stop is false, and the workflow revises again]
  n -->|E3: two or more| stop[stop is true, and the Council gets the failure]
  Rv -->|E5: a judge finding, counted by the piece's spec and the finding's check ID| j{How many?}
  j -->|E5: fewer than three| again
  j -->|E5: three or more| stop
  Rv -->|E4: any call| pure[No file is written]
```

- E1 (induced) a revision of a failure is a commit in the
  history whose message holds the criterion ID, the failing check, and its number; the rule counts them all and lists
  each with its hash, subject, and number.
  <!-- ail id: E1; sdd.from: implement-workflow#E29, project-spec#R54 -->
- E2 (assumed) a commit counts when its subject holds `revise <criterion>` as a whole word, the failing check in double
  quotes, and `(revision <n>)`, as in `fix(stale): revise R1 for "lists the oldest first" (revision 1)`; a commit that
  has the first two and no number counts, with the number `null`. With `--feature`, the commit's Conventional Commit
  scope must be that feature, so another feature's `R1` is not counted. The history is that of the checked-out commit.
  <!-- ail id: E2 -->
- E3 (induced) `stop` is true when two or more revisions are
  counted, and false when fewer: revising stops after two revisions leave the same failure.
  <!-- ail id: E3; sdd.from: implement-workflow#E30, project-spec#R78 -->
- E5 (induced) with `--kind judge`, the
  failure is a finding of the judge that grades a changed piece: the criterion is the piece's spec file, the check is
  the finding's check ID, and `stop` is true when three or more revisions are counted. With no `--kind`, or `--kind
  test`, the limit stays two (E3). The output names the `kind` and the `limit`; any other kind is a usage error.
  <!-- ail id: E5; sdd.from: project-spec#{R251, R258}; sdd.decided-by: Council 2026-12-13 {Q12, O25, J32} -->
- E4 (assumed) the rule reads git and prints; it writes no file and no commit.
  <!-- ail id: E4 -->
