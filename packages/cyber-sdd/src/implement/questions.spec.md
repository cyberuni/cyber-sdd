---
tests:
  - questions.test.ts
metadata:
  ail: "0.1"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.implements.sdd: ../../skills/sdd/sdd.spec.md
  ail.imports.questions: ./questions.ts
---

# Questions: which open questions of a feature a hand edit of the code left

The code spec of the rule `sdd` runs as `scripts/rules.mjs questions`. The answer to a question that a hand edit of the
code left is carried by one agent, not by the controllers, and three of three runs could not tell such an answer from any
other: the request does not say so. So the question says it, and a script reads it. The code is in
`src/implement/questions.ts`, its criteria in its vitest tests.

## Actors

- **A1** (derived) `sdd`, the entry point, which tells an answer to a question a hand edit left from any other request.
  <!-- ail sdd.from: questions -->

## Use cases

### **UC1** — Tell which open questions a hand edit of the code left (A1) (A1)

<!-- ail sdd.from: questions; sdd.serves: project-spec#K38 -->

(derived)

- Trigger (derived) a request is about a feature that has a spec.
  <!-- ail sdd.from: questions -->
- Entry node (derived) `Qu` in the questions flowchart.
  <!-- ail sdd.from: questions -->
- Entry points (derived) `rules.mjs questions <feature>` (primary), run in the project.
  <!-- ail sdd.from: questions -->
- Inputs (derived) the feature, by its folder under `.agents/spec/`.
  <!-- ail sdd.from: questions -->
- Success (derived) each open question with its text, the commit of the hand edit that left it, and what to do next.
  <!-- ail sdd.from: questions -->
- Extensions (derived) none, each case is a line of the decision graph.
  <!-- ail sdd.from: questions -->

## Decision graph

```mermaid
flowchart TD
  Qu([The open questions of a feature])
  Qu -->|E1: it waits for the Council| wq[Listed with its text]
  Qu -->|E2: it begins with the commit of an edit| eq[A hand edit left it: its answer is carried as one, whatever the request says]
  Qu -->|E3: a hand edit leaves it| lq[It names its edit and a statement, or what it lacks is said]
  Qu -->|E4: any call| nq[Printed, and no file is written]
```

- **E1** (derived) each open question of the feature's spec that waits for the Council is listed with its text, one kept open too. One that only asks to confirm an assumed statement is not. A feature with no spec is refused.
  <!-- ail sdd.from: UC1 -->
- **E2** (derived) a question whose text begins with `(edit <commit>)` was left by that hand edit. The output gives the commit, and says to carry the answer as a hand edit, whatever the request says. A commit named anywhere else in the text says nothing.
  <!-- ail sdd.from: UC1, sdd#E144 -->
- **E3** (derived) a question that a hand edit leaves names the edit, as E2 reads it, and in its first item a statement by its ID. What it lacks is said, with how to give it.
  <!-- ail sdd.from: UC1 -->
- **E4** (derived) the command reads the spec, prints, and writes no file.
  <!-- ail sdd.from: UC1 -->
