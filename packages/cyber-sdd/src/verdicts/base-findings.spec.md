---
tests:
  - base-findings.test.ts
metadata:
  ail: "0.1"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.implements.code-controller: ../../skills/code-controller/code-controller.spec.md
---

# Base findings: a piece's findings the change added, and those its base had

The code spec of the rule `code-controller` runs as `scripts/rules.mjs split-findings` (parent R13, R245). A piece
that already failed a check before a change must not block that change, and telling its findings from the change's own
needs no judgment, so it is its own piece, with its code in `src/verdicts/base-findings.ts`. It reads two lists and
decides the piece's verdict; running the check, at the base too, is `code-controller`'s.

## Use cases

None yet.

## Decision graph

```mermaid
flowchart TD
  F([The findings of a piece now, and at the change's base])
  F -->|E1: the base has the finding| nE1[Already there, on whatever line]
  F -->|E2: the base does not have it| nE2[Added, and the piece strained]
  F -->|E3: two findings alike| nE3[Each base finding covers one]
  F -->|E4: no base, or no finding| nE4[All the change's own, or the piece holds]
  F -->|E5: a list that does not read| nE5[A usage error]
```

- **E1** (assumed) a finding the base has, with the same check, file, and subject, is already there, whatever line it is on, and a piece with only such findings is `known-failing`.
  <!-- ail from: code-controller#E164 -->
- **E2** (assumed) a finding the base does not have is added by the change, and a piece with one is `strained`.
  <!-- ail from: code-controller#E164 -->
- **E3** (assumed) one finding at the base covers one finding now, so a second of the same check, file, and subject is added.
  <!-- ail from: code-controller#E164 -->
- **E4** (assumed) with no base every finding is added, and a piece with no finding holds.
  <!-- ail from: code-controller#E164 -->
- **E5** (assumed) a list that is missing, or is no list of findings each with its check and file, is a usage error, never an empty list.
  <!-- ail from: code-controller#E164 -->
