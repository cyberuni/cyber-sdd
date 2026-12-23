---
metadata:
  ail: "1.0"
  ail.imports.project-spec: ../README.md
---

# Stale

(approved) People find the branches nobody works on.
  <!-- ail -->

The terms of the parent project spec, [Branch tools](../README.md), hold here.

## Use cases

### **UC1** (induced) — List the stale branches (A1)
<!-- ail sdd.from: project-spec#G1 -->

- Trigger (induced) a person asks for the stale branches.
  <!-- ail sdd.from: project-spec#G1 -->
- Entry points (induced) `stale(branches, now, days)` (primary).
  <!-- ail sdd.from: project-spec#G1 -->
- Inputs (induced) the branches, the time now, and the number of days.
  <!-- ail sdd.from: project-spec#G1 -->
- Success (induced) the names of the stale branches.
  <!-- ail sdd.from: project-spec#G1 -->
- Extensions (induced) none, listing changes nothing.
  <!-- ail sdd.from: project-spec#G1 -->

## Criteria

### UC1

- **R1** (induced) an unmerged branch with no commit in more than 90 days is listed.
  <!-- ail sdd.from: UC1 -->
- **R2** (induced) a merged branch is never listed.
  <!-- ail sdd.from: UC1 -->
- **R3** (directed) an unmerged branch whose last commit is exactly 90 days old is listed.
  <!-- ail sdd.from: UC1 -->

## Open questions

None yet.
