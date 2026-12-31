---
tests:
  - compare.test.ts
metadata:
  ail: "0.1"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.implements.implement-workflow: ../../skills/implement-workflow/implement-workflow.spec.md
  ail.imports.compare: ./compare.ts
---

# Compare: the verdicts of a record before and after

The code spec of the rule `implement-workflow` runs as `scripts/rules.mjs compare` (parent R184, R194; implement feature spec
R30). Some steps put a verdict beside the one it had before: a deprecation leaves every criterion's verdict as it was
(`implement-workflow.spec.md` E64, E65). Which criteria changed needs no judgment, so it is its own piece, with its code in
`src/verdicts/compare.ts` and its criteria in its vitest tests. It is a pure decision over two records: it edits
nothing and runs no check.

- **A1** (derived) `implement-workflow`, which reports each criterion's verdict beside the one before, and treats a changed one as a failure.
  <!-- ail sdd.from: compare -->

## Use cases

### **UC1** — Compare a record with the record before (A1)

<!-- ail sdd.from: compare; sdd.serves: project-spec#R30 -->

(derived)

- **Trigger:** `code-controller` has run the feature's criteria after a change that must leave their verdicts as they were,
  such as a deprecation.
- **Entry node:** `P` in the compare flowchart.
- **Entry points:** `rules.mjs compare <record before> <record after>`, or `rules.mjs compare <record> --before <rev>`
  for the record as it was at a revision (primary).
- **Inputs:** the verdict record before and after; a verdict row is keyed by its criterion.
- **Success:** each criterion's verdict before and after, which are unchanged, which changed (and whether it is newly
  failing or newly holding), which were added, which were removed, and whether the two are the same.
- **Extensions:**
  - **UC1.1** (derived) A file does not exist, has no version at the revision, or holds a verdict word the format does not name: an
    error, and nothing is compared (E5).
    <!-- ail sdd.from: compare -->

## Decision graph

```mermaid
flowchart TD
  P([A record before and after])
  P -->|E1: the same verdict| un[unchanged]
  P -->|E2: another verdict| ch[changed]
  ch -->|E3: it passed the gate and no longer does| nf[newly-failing]
  ch -->|E3: it now holds, and did not| nh[newly-holding]
  ch -->|E3: otherwise| ot[other]
  P -->|E4: a criterion only after, or only before| ar[added, or removed]
  P -->|E6: none changed, added, or removed| sm[same]
  P -->|E7: a criterion named with the path of its spec| bi[Read as its bare ID]
  P -->|E5: the file was not there or the record has no version at the revision| oE5[An error is named, and nothing is compared against a guess]
```

- **E1** (derived) a criterion whose verdict is the same
  after as before is unchanged, and is reported beside the verdict before.
  <!-- ail sdd.from: implement-workflow#E64, project-spec#R30 -->
- **E2** (derived) a criterion whose verdict is another word after than before has changed, which
  is a failure for a change that must leave verdicts as they were.
  <!-- ail sdd.from: implement-workflow#E65 -->
- **E3** (assumed) a changed verdict is `newly-failing` when it passed the gate before (parent K9) and does not now,
  `newly-holding` when it holds now and did not before, and `other` otherwise, so the report can say which way it
  moved; no spec statement names these words.
  <!-- ail -->
- **E4** (assumed) a criterion with a row after and none before is `added`, one with a row before and none after is
  `removed`; parent R30 keeps criteria with the verdicts they had, so a missing one is not the
  same.
  <!-- ail -->
- **E5** (assumed) a file that is not there, a record with no version at the revision, and a verdict word the format does
  not name are errors, so nothing is compared against a guess.
  <!-- ail -->
- **E6** (derived) the two records are the same only when no criterion changed, was added, or
  was removed.
  <!-- ail sdd.from: implement-workflow#{E64, E65} -->
- **E7** (derived) a criterion named with the path of the spec beside the record after is read as its bare ID (`record.spec.md` E38) in both records, so a row rewritten under its ID is not one removed and one added.
  <!-- ail sdd.from: E4 -->
