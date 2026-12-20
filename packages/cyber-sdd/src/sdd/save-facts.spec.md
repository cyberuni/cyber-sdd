---
implements:
  - ../../.agents/spec/README.md
  - ../../.agents/spec/session/README.md
  - ../../skills/sdd/sdd.spec.md
tests:
  - save-facts.test.ts
imports:
  save-facts: ./save-facts.ts
  sdd: ../../skills/sdd/sdd.spec.md
  session: ../../.agents/spec/session/README.md
  project-spec: ../../.agents/spec/README.md
  read: ../verdicts/read.spec.md
  resume: ../../skills/sdd/references/resume.md
metadata:
  ail: "1.0"
---

# Save facts: what a save and a resume read from the repository

The functional spec of the rule `sdd` runs as `scripts/rules.mjs save-facts` (parent R184, R194; sdd.spec.md
E76, E77, E81, E85; the session spec's R41, R43, R47, R51). A save records each statement with its state and each change
not committed, so a later session continues without asking again; a resume tells the Council where a branch is checked
out, and lists the feature's known issues (R47). Reading git state and the spec's statements needs no judgment, so it
is its own piece, with its code in `src/sdd/save-facts.ts` and its criteria in its vitest tests. It reads git and
files and edits nothing. The next step, each question answered or open, the tracker item, and every offer to the
Council stay with the session.

- A1 (induced) `sdd`, the entry point, which reads these facts for `save` before it writes the checkpoint, and for `resume` before it
  continues.
  <!-- ail id: A1; sdd.from: save-facts -->

## Use cases

### UC1 — Read the facts of a save or a resume (A1)

- **Trigger:** `/sdd:sdd save` is about to write its checkpoint, or `/sdd:sdd resume` has found the saved work.
- **Entry node:** `Sf` in the save-facts flowchart.
- **Entry points:** `rules.mjs save-facts <feature> [--branch <name>]` (primary), run at the project root.
- **Inputs:** the feature, and the branch to look for in other checkouts (default: the checked-out one).
- **Success:** one JSON object: the branch and HEAD, the uncommitted files, the unpushed commits, the other checkouts of
  the branch, the feature's statements by settled or unsettled, and its known issues.
- **serves:** session#R41, session#R43, session#R51
- **Extensions:**
  - UC1.1 (induced) The feature has no spec: its statements and known issues are empty, and `spec-controller` is null.
    <!-- ail id: UC1.1; sdd.from: save-facts -->
  - UC1.2 (induced) HEAD is detached: the branch is null, and nothing is unpushed.
    <!-- ail id: UC1.2; sdd.from: save-facts -->

## Decision graph

```mermaid
flowchart TD
  Sf([A feature, and optionally a branch])
  Sf -->|E1: the checkout| co[Branch, or null when detached, and HEAD's hash and subject]
  Sf -->|E2: git status| un[Each uncommitted file: staged, unstaged, or untracked; none is a count of 0]
  Sf -->|E3: the branch's upstream| up[The commits the upstream lacks; no upstream is null and none]
  Sf -->|E4: the worktrees| wt[The other checkouts that have the branch checked out]
  Sf -->|E5: the design spec's statements| st[Settled ones and unsettled ones, with their states]
  Sf -->|E6: the design spec's folder and its functional specs' folders| ki[The known issues of the verdict records there]
  Sf -->|E7: no design spec| ns[spec is null, and statements and known issues are empty]
  Sf -->|E8: any call| pure[No file is written]
```

- E1 (induced) the branch checked out and HEAD's commit are given, so
  the checkpoint names the commit the work stood at; a detached HEAD has no branch.
  <!-- ail id: E1; sdd.from: sdd#E83, session#R41 -->
- E2 (induced) the uncommitted changes are the files `git status`
  lists, tracked or untracked and not ignored, each staged, unstaged, or both, or untracked; with none, the count is 0,
  which is the checkpoint's "nothing is uncommitted".
  <!-- ail id: E2; sdd.from: sdd#{E76, E77, E81}, session#R43 -->
- E3 (assumed) the commits of the branch that its upstream branch lacks are listed, so a later session on another
  machine knows what is not pushed; a branch with no upstream, or a detached HEAD, reports `upstream: null` and no
  unpushed commits.
  <!-- ail id: E3 -->
- E4 (induced) the other checkouts that have the named branch checked out
  are listed by path, from the repository's worktrees; the checkout the rule runs in is not one of them, and the
  branch named is the checked-out one unless `--branch` names another, as a resume names the saved work's.
  <!-- ail id: E4; sdd.from: sdd#E85, session#R51 -->
- E5 (induced) each statement of the feature's design spec is listed with its state, as settled when approved or directed and as unsettled when
  tentative, induced, or assumed, as `facts` reads them.
  <!-- ail id: E5; sdd.from: sdd#E87, project-spec#K7, session#R41 -->
- E6 (induced) the known issues are those of `known-issues` over the
  verdict records in the feature's spec folder and in the folder of each functional spec its realization cites (the
  Council's reasons included); a folder that does not exist is left out, and the folders read are listed.
  <!-- ail id: E6; sdd.from: read#{E5..E8}, resume -->
- E7 (assumed) a feature with no design spec has `spec: null`, no statements, and no known issues; the git facts are
  still given.
  <!-- ail id: E7 -->
- E8 (assumed) the rule reads git and files and prints; it writes no file.
  <!-- ail id: E8 -->
