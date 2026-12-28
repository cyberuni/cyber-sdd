---
tests:
  - edits.test.ts
metadata:
  ail: "1.0"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.implements.implement-workflow: ../../skills/implement-workflow/implement-workflow.spec.md
  ail.imports.edits: ./edits.ts
---

# Edits: the commits of a feature's code that its spec does not say yet

The code spec of the rule `implement-workflow` runs as `scripts/rules.mjs edits` (parent R184, R194;
implement-workflow.spec.md E168). A hand edit of the code is every change the spec does not say yet, the older ones too.
Finding those commits, and the specs to compare them with, needs no judgment, and an agent that did it by hand looked at
the named file alone, or left a spec unread. So it is its own piece, with its code in `src/implement/edits.ts` and its
criteria in its vitest tests. It reads git and files and writes only the mark. What a change does, and whether the spec says it
already, stays with the agent that carries the edit.

## Actors

- **A1** (derived) `implement-workflow`, whose one agent finds what a hand edit of the code holds before it compares it with the spec.
  <!-- ail sdd.from: edits -->

## Use cases

### **UC1** — List the changes of the code that the spec does not say (A1)

<!-- ail sdd.from: edits; sdd.serves: project-spec#K38 -->

(derived)

- Trigger (derived) an agent carries a hand edit of the code of a feature that has a spec.
  <!-- ail sdd.from: edits -->
- Entry node (derived) `Ed` in the edits flowchart.
  <!-- ail sdd.from: edits -->
- Entry points (derived) `rules.mjs edits <feature> [--file <path>]...` (primary), run in the project.
  <!-- ail sdd.from: edits -->
- Inputs (derived) the feature, by its folder under `.agents/spec/`, and code files its specs do not name.
  <!-- ail sdd.from: edits -->
- Success (derived) the commits that no spec says, the oldest first, the code files with a change that is not committed, the specs to compare them with, and what to do next.
  <!-- ail sdd.from: edits -->
- Extensions (derived) none, each case is a line of the decision graph.
  <!-- ail sdd.from: edits -->

## Decision graph

```mermaid
flowchart TD
  Ed([A feature, and the files its specs do not name])
  Ed -->|E1: its code|o1[What the front matter of its specs names, and what those files import]
  Ed -->|E2: no such feature or file, or no code named|o2[Refused, and it says what to give]
  Ed -->|E3: a commit of that code after the mark, or after the spec was added|o3[Listed, the oldest first, with its files]
  Ed -->|E4: the commit changed a spec too, or a record of the feature or the project names it|o4[Not listed]
  Ed -->|E5: a change that is not committed|o5[Named, to commit as it is and run again]
  Ed -->|E6: what to compare with|o6[Its spec, the project spec, the architecture spec, its code specs of an edited file, and the other features it serves]
  Ed -->|E7: a named file in a language whose imports it does not read|o7[Said, to run again with those files]
  Ed -->|E8: any call|o8[No file is written but the mark]
  Ed -->|E9: --compared| mk[The mark: how far the code was compared, in the record of the feature]
  mk -->|E10: the next run| mn[Only the commits after it are listed]
  Ed -->|E11: only the version of a JSON file changed| vn[Not listed]
  Ed -->|E12: the edit in hand| eh[What is not committed, the commits given with --edit, or else the last one listed; only it gives the other features]
  Ed -->|E13: --compared, and a question of this edit lacks its commit or a statement| lk[Refused, with what it lacks]
```

- **E1** (derived) the feature's code is each file that the front matter of its specs names, a spec and a record aside, each file of the project that one of those imports by a relative path, and each file given with `--file`. Its specs are its own, each code spec under it, and the code spec beside a file they name.
  <!-- ail sdd.from: implement-workflow#E168 -->
- **E2** (derived) a feature with no spec, a `--file` that is not there, and a feature whose specs name no code are each refused, saying what to give.
  <!-- ail sdd.from: UC1 -->
- **E3** (derived) each commit that changed a file of the feature's code, after the one the mark stands for (E10) or, with no mark, after the one that added the feature's spec, is an edit, listed with its subject and those files, the oldest first, with no limit on how many. A merge is none.
  <!-- ail sdd.from: implement-workflow#E168; sdd.decided-by: Council 2026-12-27 Q194 -->
- **E4** (derived) a commit that changed a spec too, or that a record file of the feature's specs or of the project's names by the first seven or more digits of its hash, is not listed, since a spec says it. The record of another feature says only what the commit did to that feature.
  <!-- ail sdd.from: implement-workflow#E168 -->
- **E5** (derived) the code files with a change that is not committed, a new file included, are named, and the next step is to commit them as they are and to run the command again.
  <!-- ail sdd.from: implement-workflow#E168 -->
- **E6** (derived) the specs to compare with are the feature's, the project's, the architecture spec, and each code spec of the feature whose code was edited. The other features the edit in hand touches (E12) are listed apart: each feature whose code, or the code of a code spec of its own, a file of that edit is, or is imported by, with those files, its feature spec, and each of those code specs. A realization, and a code spec of no feature, is none.
  <!-- ail sdd.from: implement-workflow#{E170, E168} -->
- **E7** (derived) a named code file whose imports it cannot read, as one in Python, is named, and the next step is to run it again with `--file` for each file that one imports.
  <!-- ail sdd.from: UC1 -->
- **E8** (derived) the command reads git and files and prints. It writes no file but the mark (E9), and no commit.
  <!-- ail sdd.from: UC1 -->
- **E9** (derived) `--compared` writes the mark, one line above the entries of the feature's `changes.md` that names the commit checked out as the one up to which the code was compared with the spec. It replaces an earlier mark, and a feature with no record file gets one.
  <!-- ail sdd.from: implement-workflow#E168; sdd.decided-by: Council 2026-12-27 Q194 -->
- **E10** (derived) the mark stands for the commit it names while that one is in the history of what is checked out. When a rebase or a squash replaced it, it stands for the commit that wrote the mark, so what was compared does not come back.
  <!-- ail sdd.from: implement-workflow#E168; sdd.decided-by: Council 2026-12-27 Q194 -->
- **E11** (derived) a file whose only change in a commit is the top-level `version` of its JSON is left out, and so is a commit with no other file of the code, since that cannot change what the code does. Any other change is listed: whether it matters takes judgment.
  <!-- ail sdd.from: implement-workflow#E168; sdd.decided-by: Council 2026-12-27 Q194 -->
- **E12** (derived) the edit in hand is what is not committed, or the commits given with `--edit`, or else the last commit listed, and the output names it under `edit`. The other features are only those that it touches: an older commit is listed for another feature when that feature is the one edited, so one edit of a shared file does not bring back the history of every feature that shares it.
  <!-- ail sdd.from: implement-workflow#E168 -->
- **E13** (derived) `--compared` is refused while the feature's spec has an open question, not in the commit checked out, that does not name its edit and a statement (`questions.spec.md` E3), and says what it lacks. A question asked before is let be.
  <!-- ail sdd.from: implement-workflow#E168 -->
