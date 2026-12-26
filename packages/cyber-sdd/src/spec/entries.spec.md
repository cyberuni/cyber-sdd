---
tests:
  - entries.test.ts
metadata:
  ail: "1.0"
  ail.implements.spec-integrity: ../../.agents/spec/spec-integrity/README.md
  ail.imports.entries: ./entries.ts
---

# Entries: the keyed records of a front matter

The code spec of the piece that reads the two keyed records, `implements:` and `imports:`, of a spec file's front matter (spec-integrity R446), with its code in `src/spec/entries.ts` and its criteria in its vitest tests. It reads and reports what is wrong; the check and the commands that refuse a write say it.

- **A1** (derived) The reference resolver of `spec-controller` (`resolve.ts`), which reads each item of a reference list through this piece.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R341, entries -->

## Use cases

### **UC1** — Read the records (A1)

<!-- ail sdd.from: entries; sdd.serves: spec-integrity#R341 -->

(derived)

- **Trigger:** the resolver needs the keys a citing file declares, or a check needs the problems in its records.
- **Entry node:** `I` in the entries flowchart.
- **Entry points:** `readEntries(front)`, `isKey(key)`, and `entryLine(lines, key)` in `src/spec/entries.ts` (primary).
- **Inputs:** the text of a front matter, or none.
- **Success:** two maps from a key to its reference, and the problems found.
- **Extensions:** none, a front matter that is absent or does not parse holds no key.

## Decision graph

```mermaid
flowchart TD
  I([A front matter])
  I -->|E1: the entries under metadata| mp[Two maps from a key to a reference]
  I -->|E2: a key| kr[Valid by the key rule or a problem]
  I -->|E3: a key twice or a file twice| tw[A problem]
  I -->|E4: an entry that is no string| be[A problem]
  I -->|E5: none or a broken front matter| ls[No key]
  I -->|E6: a record at the top level| of6[A problem of the old form, and no key]
  I -->|E7: a key twice in one record| tw7[A problem, the other entries still read]
```

- **E1** (derived) each `ail.implements.<key>` and `ail.imports.<key>` line under `metadata` of a front matter is read as an entry of `implements:` or `imports:`, a key to its reference, the reference a path or a URL.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R446, entries -->
- **E2** (derived) a key is 1 to 64 lowercase letters, digits, and hyphens, beginning with a letter, not ending in `-`, with no `--`; any other key is a problem and is no key.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R446, entries -->
- **E3** (derived) a key declared in both records of one file, and a file or a repository declared under two keys across them, are each a problem the reader returns; the reader reports nothing itself.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R446, entries -->
- **E4** (derived) an entry whose value is no string, or is empty, is a problem and declares no key.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R446, entries -->
- **E5** (derived) an absent front matter, and one that does not parse hold no key and no problem.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R446, entries -->
- **E6** (derived) an `implements:`, `imports:`, or `sources:` record at the top level of the front matter, the form before the present one, is a problem and holds no key and no entry.
  <!-- ail sdd.from: spec-integrity#R446, entries -->
- **E7** (derived) a key declared twice in one record keeps its first entry and is a problem, and its error in the YAML hides no other entry; `entryLine` gives its last line, and any other key written twice leaves the front matter unread.
  <!-- ail sdd.from: spec-integrity#{R446, R503}, entries -->
