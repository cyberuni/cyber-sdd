---
tests:
  - save-facts.test.ts
metadata:
  ail: "1.0"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.implements.session: ../../.agents/spec/session/README.md
  ail.implements.sdd: ../../skills/sdd/sdd.spec.md
  ail.imports.save-facts: ./save-facts.ts
  ail.imports.read: ../verdicts/read.spec.md
  ail.imports.resume: ../../skills/sdd/references/resume.md
---

# Save facts: what a save and a resume read from the repository

The code spec of the rule `sdd` runs as `scripts/rules.mjs save-facts` (parent R184, R194; sdd.spec.md
E76, E77, E81, E85; the session spec's R41, R43, R47, R51). A save records each statement with its state and each change
not committed, so a later session continues without asking again; a resume tells the Council where a branch is checked
out, and lists the feature's known issues (R47). Reading git state and the spec's statements needs no judgment, so it
is its own piece, with its code in `src/sdd/save-facts.ts` and its criteria in its vitest tests. It reads git and
files and edits nothing. The next step, each question answered or open, the tracker item, and every offer to the
Council stay with the session.

- **A1** (derived) `sdd`, the entry point, which reads these facts for `save` before it writes the checkpoint, and for `resume` before it
  continues.
  <!-- ail sdd.from: save-facts -->

## Use cases

### **UC1** (derived) — Read the facts of a save or a resume (A1)

<!-- ail sdd.from: save-facts; sdd.serves: session#{R41, R43, R51} -->

- **Trigger:** `/sdd:sdd save` is about to write its checkpoint, or `/sdd:sdd resume` has found the saved work.
- **Entry node:** `Sf` in the save-facts flowchart.
- **Entry points:** `rules.mjs save-facts <feature> [--branch <name>]` (primary), run at the project root.
- **Inputs:** the feature, and the branch to look for in other checkouts (default: the checked-out one).
- **Success:** one JSON object: the branch and HEAD, the uncommitted files, the unpushed commits, the other checkouts of
  the branch, the feature's statements by settled or unsettled, and its known issues.
- **Extensions:**
  - **UC1.1** (derived) The feature has no spec: its statements and known issues are empty, and `spec-controller` is null.
    <!-- ail sdd.from: save-facts -->
  - **UC1.2** (derived) HEAD is detached: the branch is null, and nothing is unpushed.
    <!-- ail sdd.from: save-facts -->

## Decision graph

```mermaid
flowchart TD
  Sf([A feature, and optionally a branch])
  Sf -->|E1: the checkout| co[Branch, or null when detached, and HEAD's hash and subject]
  Sf -->|E2: git status| un[Each uncommitted file: staged, unstaged, or untracked; none is a count of 0]
  Sf -->|E3: the branch's upstream| up[The commits the upstream lacks; no upstream is null and none]
  Sf -->|E4: the worktrees| wt[The other checkouts that have the branch checked out]
  Sf -->|E5: the project spec's statements| st[Settled ones and unsettled ones, with their states]
  Sf -->|E6: the project spec's folder and its code specs' folders| ki[The known issues of the verdict records there]
  Sf -->|E7: no project spec| ns[spec is null, and statements and known issues are empty]
  Sf -->|E8: any call| pure[No file is written]
  Sf -->|E9: rules.mjs stale --ready reads the spec| rk[The same known issues are given with the readiness answer]
  rk -->|E10: the realization or a record does not parse| ru[The readiness answer stands, and says the known issues were not read, and why]
```

- **E1** (derived) the branch checked out and HEAD's commit are given, so
  the checkpoint names the commit the work stood at; a detached HEAD has no branch.
  <!-- ail sdd.from: sdd#E83, session#R41 -->
- **E2** (derived) the uncommitted changes are the files `git status`
  lists, tracked or untracked and not ignored, each staged, unstaged, or both, or untracked; with none, the count is 0,
  which is the checkpoint's "nothing is uncommitted".
  <!-- ail sdd.from: sdd#{E76, E77, E81}, session#R43 -->
- **E3** (assumed) the commits of the branch that its upstream branch lacks are listed, so a later session on another
  machine knows what is not pushed; a branch with no upstream, or a detached HEAD, reports `upstream: null` and no
  unpushed commits.
  <!-- ail -->
- **E4** (derived) the other checkouts that have the named branch checked out
  are listed by path, from the repository's worktrees; the checkout the rule runs in is not one of them, and the
  branch named is the checked-out one unless `--branch` names another, as a resume names the saved work's.
  <!-- ail sdd.from: sdd#E85, session#R51 -->
- **E5** (derived) each statement of the feature's project spec, each use-case heading and use-case field bullet that carries a state among them, is listed with its state, as settled when approved, decided, or accepted and as unsettled when tentative, derived, borrowed, or assumed; a field bullet is listed as `UC<n> <Field>`.
  <!-- ail sdd.from: sdd#E87, project-spec#K7, session#R41 -->
- **E6** (derived) the known issues are those of `known-issues` over the
  verdict records in the feature's spec folder and in the folder of each code spec its realization cites (the
  Council's reasons included); a folder that does not exist is left out, and the folders read are listed.
  <!-- ail sdd.from: read#{E5..E8}, resume -->
- **E7** (assumed) a feature with no project spec has `spec: null`, no statements, and no known issues; the git facts are
  still given.
  <!-- ail -->
- **E8** (assumed) the rule reads git and files and prints; it writes no file.
  <!-- ail -->
- **E9** (derived) `rules.mjs stale --ready` gives, with its answer, the known issues E6 finds for the feature whose spec it reads, as an empty list when there are none. When there is one, its `next` says to list each with its reason in the reply, so a change to a feature needs no second call to list them.
  <!-- ail sdd.from: E6, sdd#{E98, E99} -->
- **E10** (derived) when the realization or a verdict record does not parse, `rules.mjs stale --ready` still gives its readiness answer, and says the known issues were not read, and why, instead of giving an empty list.
  <!-- ail sdd.from: E9 -->
