---
implements:
  - ../../.agents/spec/spec-integrity/README.md
tests:
  - reference.test.ts
metadata:
  ail: "1.0"
---

# Reference: which form a reference item takes

The functional spec of the piece that reads one reference item with no file access (spec-integrity R531, R481, R490), with its code in `src/spec/reference.ts` and its criteria in its vitest tests. Reading an item needs no judgment and no file, so the resolver (`resolve.ts`) and the checks that come after it ask this piece which form an item is and what its fragment names, and none spells the order out again.

- A1 (induced) The reference resolver of `spec-controller` (`resolve.ts`), which reads each item of a reference list through this piece.
  <!-- ail id: A1; sdd.from: src/spec/reference.ts, ../../.agents/spec/spec-integrity/README.md#R341 -->

## Use cases

### UC1 — Read an item (A1)

- **Trigger:** the resolver has an item of a list and the keys the citing file declares.
- **Entry node:** `I` in the reference flowchart.
- **Entry points:** `classify(item, ctx, keys)`, `fragmentOf(text)`, `expandRange(first, last)`, and `member(text)` in `src/spec/reference.ts` (primary).
- **Inputs:** the item, the list it is in (`from`, `serves`, or `decided-by`), and the keys declared.
- **Success:** the form the item takes, with its path or key and fragment, or `none`; the members of a fragment; the IDs a range covers.
- **serves:** ../../.agents/spec/spec-integrity/README.md#R341
- **Extensions:** none, every item is read as one form or none.

## Decision graph

```mermaid
flowchart TD
  I([An item of a list])
  I -->|E1: a decided-by source| src[Read as a source]
  I -->|E2: a URL| url[Read as a URL]
  I -->|E3: an ID, a range, or a wildcard| id[Read as an ID, though it holds a dot or a hyphen]
  I -->|E4: a key the file declares| key[Read as a bare key]
  I -->|E5: a commit ID| cm[Read as a commit, in from only]
  I -->|E6: a path| pa[Read as a path]
  I -->|E7: key, hash, and fragment| kk[Read as a keyed item]
  I -->|E8: any other item| no[Read as none]
  G([A fragment or a range])
  G -->|E9: an ID or a braced group| mem[Its members, each an ID or a range]
  G -->|E10: a range| cov[The IDs at its ends level, or why none]
```

- E1 (induced) in a `sdd.decided-by` list an issue or pull request source, `<key>#<number>` through a key `sources:` declares, or `Council <YYYY-MM-DD>`, each with labels, is read first, before any other form.
  <!-- ail id: E1; sdd.from: src/spec/reference.ts, ../../.agents/spec/spec-integrity/README.md#R531, ../../.agents/spec/spec-integrity/README.md#R501 -->
- E2 (induced) a URL, a scheme and `://` and no space, is read in every list before an ID, a key, or a path.
  <!-- ail id: E2; sdd.from: src/spec/reference.ts, ../../.agents/spec/spec-integrity/README.md#R531, ../../.agents/spec/spec-integrity/README.md#R510 -->
- E3 (induced) a statement ID, a range written `..` or `-` between ends, or a wildcard is read before a key or a path, though it holds a `.` or a `-`: `UC24.24` is an ID, not a path.
  <!-- ail id: E3; sdd.from: src/spec/reference.ts, ../../.agents/spec/spec-integrity/README.md#R531, ../../.agents/spec/spec-integrity/README.md#R490, ../../.agents/spec/spec-integrity/README.md#R530 -->
- E4 (induced) in a `from` or `serves` list an item that is a key `implements:` or `imports:` declares is read as a bare key; a key of `sources:` alone is no bare key, and in a `decided-by` list a bare key is no form.
  <!-- ail id: E4; sdd.from: src/spec/reference.ts, ../../.agents/spec/spec-integrity/README.md#R531, ../../.agents/spec/spec-integrity/README.md#R528 -->
- E5 (induced) in a `from` list a commit ID, 7 to 40 lowercase hexadecimal digits with at least one letter, is read after a declared key of its shape, and in no other list.
  <!-- ail id: E5; sdd.from: src/spec/reference.ts, ../../.agents/spec/spec-integrity/README.md#R531, ../../.agents/spec/spec-integrity/README.md#R510 -->
- E6 (induced) a path, an item whose part before `#`, or whole, holds a `/` or a `.`, or starts `~/`, is read with the fragment after its `#`; an item with a space in the path part is none.
  <!-- ail id: E6; sdd.from: src/spec/reference.ts, ../../.agents/spec/spec-integrity/README.md#R531, ../../.agents/spec/spec-integrity/README.md#R499, ../../.agents/spec/spec-integrity/README.md#R500 -->
- E7 (induced) an item `<key>#<fragment>` whose key holds no `/`, `.`, or `~` is read last as keyed, whether or not the key is declared, with the fragment after `#`; a fragment of digits only, or one with a space outside braces, is none.
  <!-- ail id: E7; sdd.from: src/spec/reference.ts, ../../.agents/spec/spec-integrity/README.md#R531, ../../.agents/spec/spec-integrity/README.md#R445 -->
- E8 (induced) an item no form takes, the old space-qualified items among them, is none.
  <!-- ail id: E8; sdd.from: src/spec/reference.ts, ../../.agents/spec/spec-integrity/README.md#R531 -->
- E9 (induced) a fragment is one ID or a braced group of IDs and ranges, split at each comma; an empty group, an empty member, a range outside braces, and a hyphen between ends of two prefixes name nothing, each with its reason.
  <!-- ail id: E9; sdd.from: src/spec/reference.ts, ../../.agents/spec/spec-integrity/README.md#R481 -->
- E10 (induced) a range covers the IDs at its ends level only, in the same item: `UC20..UC22` holds no `UC21.1`; ends written with a leading zero name IDs of that width, as `E01..E03` names `E01`, `E02`, `E03` (digits compare as written, R490); a reversed, mixed-prefix, mixed-level, or different-item range covers none, with its reason.
  <!-- ail id: E10; sdd.from: src/spec/reference.ts, ../../.agents/spec/spec-integrity/README.md#R490 -->
