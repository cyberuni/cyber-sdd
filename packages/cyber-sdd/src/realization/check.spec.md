---
tests:
  - check.test.ts
metadata:
  ail: "0.1"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.implements.code-controller: ../../skills/code-controller/code-controller.spec.md
  ail.imports.check: ./check.ts
  ail.imports.select: ./select.spec.md
  ail.imports.citations-test: ./citations.test.ts
  ail.imports.code-controller-skill: ../../skills/code-controller/SKILL.md
---

# Check: the realization an `code-controller` Write produced

The code spec of the script `code-controller` runs as `scripts/select.mjs --check` (parent R190, R194; code-controller.spec.md
E15). After `code-controller`'s Write has written a feature's `realization.md`, whether the file reads in its strict form,
whether each project criterion the Write was given has a collaboration graph, and whether each piece spec and test an
edge names exists need no judgment, so it is its own piece, with its code in `src/realization/check.ts` and its criteria
in its vitest tests (parent R194). It reads the files and edits nothing. Whether the edges are the right ones, and
whether the tests carry the criterion, stay with the Architect and the Oracle.

- **A1** (derived) `code-controller`, which runs the check at the end of its Write, before it returns.
  <!-- ail sdd.from: check -->
- **A2** (derived) The Council, which runs it by hand over a realization.
  <!-- ail sdd.from: check -->

## Use cases

### **UC1** — Check a realization after it was written (A1, A2)

<!-- ail sdd.from: check; sdd.serves: project-spec#R7 -->

(derived)

- **Trigger:** `code-controller`'s Write has written or updated a feature's realization for project criteria.
- **Entry node:** `R` in the check flowchart.
- **Entry points:** `select.mjs --check <feature> --criteria R1,R2 [--root <dir>]` (primary).
- **Inputs:** the feature, the project criteria the Write was given, and the root holding `.agents/spec/`.
- **Success:** exit 0 and `ok`, when the file parses and every named criterion is realized by edges whose cited specs
  and tests exist; otherwise exit 1 and every problem, each with its kind, the criterion and edge, and the file and
  line.
- **Extensions:**
  - **UC1.1** (derived) The file does not exist, or holds a line the grammar does not accept: one problem, naming the file and the
    first malformed line, and nothing else is checked (E2).
    <!-- ail sdd.from: check -->
  - **UC1.2** (derived) A criterion is not a project-criterion ID such as `R7`: a usage error, and nothing is printed (E9).
    <!-- ail sdd.from: check -->

## Decision graph

```mermaid
flowchart TD
  R([A feature and the project criteria its Write was given])
  R -->|E2: no file, or a line the grammar rejects| mal[One problem, and nothing else is checked]
  R -->|E7: the file is untracked or new| rd[Read from disk like any other]
  R --> sec{Does each named criterion have a section with an edge?}
  sec -->|E1: no section, or no edge| un[A problem: the criterion is unrealized]
  sec --> cite{Does each edge's cite reach a file and heading?}
  cite -->|E3: no file, or no heading| pf[A problem for the edge]
  cite --> tst{Does each test an edge names exist?}
  tst -->|E4: a vitest or integration test with no file or no title| pt[A problem for the edge]
  tst -->|E5: an eval case with no id in the owner's evals| pt
  tst -->|E6: a runner or link outside this repository| sk[Not judged]
  sec --> all{All checked}
  all -->|E8: every problem is listed, and any fails the command| out[Exit 1 with the problems, or exit 0]
  R -->|E9: a criterion that is not an ID| oE9[A usage error, exit 2]
  R -->|E10: the key project-spec| oE10[The spec root own criteria, realization in .agents/spec]
```

- **E1** (derived) every project criterion the Write was given has a section
  in the realization with at least one edge; one with no section, or a section with no edge, is left unrealized and is a
  problem.
  <!-- ail sdd.from: code-controller#E15, project-spec#{R190, R189} -->
- **E2** (derived) a realization that does not exist, or that holds a line the
  grammar does not accept, is one problem naming the file and the first malformed line, and nothing else is checked
  against a file that cannot be read.
  <!-- ail sdd.from: select#{E13..E15}, project-spec#{R199, R285} -->
- **E3** (derived) an edge's cite of a repository file reaches an existing file and,
  for a Markdown file with an anchor, a heading with that anchor; a cite to a URL or to a `plugin:skill` is not judged.
  <!-- ail sdd.from: project-spec#R194, citations-test -->
- **E4** (derived) a `vitest tests` or integration test an edge names, as `<file>#<title>`, split at its first `#` since a title may hold one, exists: the file is there and holds an `it`, `test`, or `describe` call, plain or through `each`, `for`, `skipIf`, `runIf`, a tagged table, or a modifier such as `only`, whose title as written in the file starts with the title and is ended there or by `:`.
  <!-- ail sdd.from: project-spec#R194, citations-test -->
- **E5** (assumed) an eval case an edge names, `<skill> cases` `<id>`, exists when `skills/<skill>/evals/` holds a
  `- id: <id>` line in an `evals.yaml`; no spec statement says how an eval case is found.
  <!-- ail -->
- **E6** (assumed) a test of an owner this check does not know, and an owner with no `skills/<owner>/evals/` folder, is
  not judged: the check never reports a problem it cannot establish.
  <!-- ail -->
- **E7** (derived) the file is read from disk, so a new, untracked
  `realization.md` is checked as any other is; `git diff` reports nothing for it, so the check never asks git.
  <!-- ail sdd.from: code-controller-skill -->
- **E8** (assumed) the check lists every problem it finds, not the first, and exits non-zero when it finds any, so the
  Write fixes them in one pass; a clean check exits 0.
  <!-- ail -->
- **E9** (assumed) a criterion that is not an ID such as `R7` is a usage error (exit 2), not a missing criterion.
  <!-- ail -->
- **E10** (assumed) the key `project-spec` names the spec root's own criteria, so its realization is `.agents/spec/realization.md`, and its cites resolve from that folder.
  <!-- ail sdd.decided-by: Council 2026-12-09 {Q226, O346} -->
