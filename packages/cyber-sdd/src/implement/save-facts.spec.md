---
implements:
  - ../../.agents/spec/README.md
  - ../../.agents/spec/session/README.md
  - ../../skills/implement/implement.spec.md
tests:
  - save-facts.test.ts
---

# Save facts: what a save and a resume read from the repository

The functional spec of the rule `implement` runs as `scripts/rules.mjs save-facts` (parent R184, R194; implement.spec.md
E76, E77, E81, E85; the session spec's R41, R43, R47, R51). A save records each statement with its state and each change
not committed, so a later session continues without asking again; a resume tells the Council where a branch is checked
out, and lists the feature's known issues (R47). Reading git state and the spec's statements needs no judgment, so it
is its own piece, with its code in `src/implement/save-facts.ts` and its criteria in its vitest tests. It reads git and
files and edits nothing. The next step, each question answered or open, the tracker item, and every offer to the
Council stay with the session.

- A1 (induced, from `save-facts.ts`) `implement`, which reads these facts for `save` before it writes the checkpoint, and for `resume` before it
  continues.

## Use cases

### UC1 — Read the facts of a save or a resume (A1)

- **Trigger:** `/implement save` is about to write its checkpoint, or `/implement resume` has found the saved work.
- **Entry node:** `Sf` in the save-facts flowchart.
- **Entry points:** `rules.mjs save-facts <feature> [--branch <name>]` (primary), run at the project root.
- **Inputs:** the feature, and the branch to look for in other checkouts (default: the checked-out one).
- **Success:** one JSON object: the branch and HEAD, the uncommitted files, the unpushed commits, the other checkouts of
  the branch, the feature's statements by settled or unsettled, and its known issues.
- **serves:** session#R41, session#R43, session#R51
- **Extensions:**
  - UC1.1 (induced, from `save-facts.ts`) The feature has no spec: its statements and known issues are empty, and `spec` is null.
  - UC1.2 (induced, from `save-facts.ts`) HEAD is detached: the branch is null, and nothing is unpushed.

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

- E1 (induced, from the session spec's R41, implement.spec.md E83) the branch checked out and HEAD's commit are given, so
  the checkpoint names the commit the work stood at; a detached HEAD has no branch.
- E2 (induced, from implement.spec.md E76, E77, E81, the session spec's R43) the uncommitted changes are the files `git status`
  lists, tracked or untracked and not ignored, each staged, unstaged, or both, or untracked; with none, the count is 0,
  which is the checkpoint's "nothing is uncommitted".
- E3 (assumed) the commits of the branch that its upstream branch lacks are listed, so a later session on another
  machine knows what is not pushed; a branch with no upstream, or a detached HEAD, reports `upstream: null` and no
  unpushed commits.
- E4 (induced, from implement.spec.md E85, the session spec's R51) the other checkouts that have the named branch checked out
  are listed by path, from the repository's worktrees; the checkout the rule runs in is not one of them, and the
  branch named is the checked-out one unless `--branch` names another, as a resume names the saved work's.
- E5 (induced, from implement.spec.md E87, the session spec's R41, parent K7) each statement of the feature's design spec,
  apart from the retired ones, is listed with its state, as settled when approved or directed and as unsettled when
  tentative, induced, or assumed, as `facts` reads them.
- E6 (induced, from resume.md step 3, update.md step 3, `read.spec.md` E5 to E8) the known issues are those of `known-issues` over the
  verdict records in the feature's spec folder and in the folder of each functional spec its realization cites (the
  Council's reasons included); a folder that does not exist is left out, and the folders read are listed.
- E7 (assumed) a feature with no design spec has `spec: null`, no statements, and no known issues; the git facts are
  still given.
- E8 (assumed) the rule reads git and files and prints; it writes no file.
