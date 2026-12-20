---
implements:
  - ../../.agents/spec/spec-integrity/README.md
tests:
  - entries.test.ts
metadata:
  ail: "1.0"
---

# Entries: the keyed records of a front matter

The functional spec of the piece that reads the three keyed records, `implements:`, `imports:`, and `sources:`, of a spec file's front matter (spec-integrity R446), with its code in `src/spec/entries.ts` and its criteria in its vitest tests. It reads and reports what is wrong; the check and the commands that refuse a write say it.

- A1 (induced) The reference resolver of `spec-controller` (`resolve.ts`), which reads each item of a reference list through this piece.
  <!-- ail id: A1; sdd.from: src/spec/entries.ts, ../../.agents/spec/spec-integrity/README.md#R341 -->

## Use cases

### UC1 — Read the records (A1)

- **Trigger:** the resolver needs the keys a citing file declares, or a check needs the problems in its records.
- **Entry node:** `I` in the entries flowchart.
- **Entry points:** `readEntries(front)` and `isKey(key)` in `src/spec/entries.ts` (primary).
- **Inputs:** the text of a front matter, or none.
- **Success:** three maps from a key to its reference, and the problems found.
- **serves:** ../../.agents/spec/spec-integrity/README.md#R341
- **Extensions:** none, a front matter that is absent or does not parse holds no key.

## Decision graph

```mermaid
flowchart TD
  I([A front matter])
  I -->|E1: implements, imports, sources| mp[Three maps from a key to a reference]
  I -->|E2: a key| kr[Valid by the key rule or a problem]
  I -->|E3: a key twice or a file twice| tw[A problem]
  I -->|E4: an entry that is no string| be[A problem]
  I -->|E5: a list, none, or a broken front matter| ls[No key]
```

- E1 (induced) `implements:`, `imports:`, and `sources:` of a front matter are read as maps from a key to its reference, the reference a path or a URL.
  <!-- ail id: E1; sdd.from: src/spec/entries.ts, ../../.agents/spec/spec-integrity/README.md#R446 -->
- E2 (induced) a key is 1 to 64 lowercase letters, digits, and hyphens, not beginning or ending in `-`, with no `--`; any other key is a problem and is no key.
  <!-- ail id: E2; sdd.from: src/spec/entries.ts, ../../.agents/spec/spec-integrity/README.md#R446 -->
- E3 (induced) a key declared in two records of one file, and a file declared under two keys of `implements:` and `imports:` (`sources:` is not counted), are each a problem the reader returns; the reader reports nothing itself.
  <!-- ail id: E3; sdd.from: src/spec/entries.ts, ../../.agents/spec/spec-integrity/README.md#R446 -->
- E4 (induced) an entry whose value is no string, or is empty, is a problem and declares no key.
  <!-- ail id: E4; sdd.from: src/spec/entries.ts, ../../.agents/spec/spec-integrity/README.md#R446 -->
- E5 (induced) a record written as a list, the form before the keyed one, an absent front matter, and one that does not parse hold no key and no problem.
  <!-- ail id: E5; sdd.from: src/spec/entries.ts, ../../.agents/spec/spec-integrity/README.md#R446 -->
