---
tests:
  - reference.test.ts
metadata:
  ail: "1.0"
  ail.implements.spec-integrity: ../../.agents/spec/spec-integrity/README.md
  ail.imports.reference: ./reference.ts
---

# Reference: which form a reference item takes

The code spec of the piece that reads one reference item with no file access (spec-integrity R531, R481, R490), with its code in `src/spec/reference.ts` and its criteria in its vitest tests. Reading an item needs no judgment and no file, so the resolver (`resolve.ts`) and the checks that come after it ask this piece which form an item is and what its fragment names, and none spells the order out again.

- **A1** (derived) The reference resolver of `spec-controller` (`resolve.ts`), which reads each item of a reference list through this piece.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R341, reference -->

## Use cases

### **UC1** — Read an item (A1)

<!-- ail sdd.from: reference; sdd.serves: spec-integrity#R341 -->

(derived)

- **Trigger:** the resolver has an item of a list and the keys the citing file declares.
- **Entry node:** `I` in the reference flowchart.
- **Entry points:** `classify(item, ctx, keys)`, `fragmentOf(text)`, `expandRange(first, last)`, and `member(text)` in `src/spec/reference.ts` (primary).
- **Inputs:** the item, the list it is in (`from`, `serves`, or `decided-by`), and the keys declared.
- **Success:** the form the item takes, with its path or key and fragment, or `none`; the members of a fragment; the IDs a range covers.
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

- **E1** (derived) an issue source, `<key>#<number>`, or a merge request source, `<key>!<number>`, through a declared key is read first, before any other form, with labels in a `sdd.decided-by` list and with none in a `from` or `serves` list; `Council <YYYY-MM-DD>` and `Council` with no date, each with labels, are read so in a `sdd.decided-by` list only.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R531, R501}, reference -->
- **E2** (derived) a URL, a scheme and `://` and no space, is read in every list before an ID, a key, or a path.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R531, R510}, reference -->
- **E3** (derived) a statement ID, a range written `..` or `-` between ends, or a wildcard is read before a key or a path, though it holds a `.` or a `-`: `UC24.24` is an ID, not a path.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R531, R490, R530}, reference -->
- **E4** (derived) in a `from` or `serves` list an item that is a key `implements:` or `imports:` declares is read as a bare key; in a `decided-by` list a bare key is no form.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R531, R528}, reference -->
- **E5** (derived) in a `from` list a commit ID, 7 to 40 lowercase hexadecimal digits with at least one letter, is read after a declared key of its shape, and in no other list.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R531, R510}, reference -->
- **E6** (derived) a path, an item whose part before `#`, or whole, holds a `/` or a `.`, or starts `~/`, is read with the fragment after its `#`; an item with a space in the path part is none.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R531, R499, R500}, reference -->
- **E7** (derived) an item `<key>#<fragment>` whose key holds no `/`, `.`, or `~` is read last as keyed, whether or not the key is declared, with the fragment after `#`; a fragment of digits only, or one with a space outside braces, is none.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R531, R445}, reference -->
- **E8** (derived) an item no form takes, the old space-qualified items among them, is none.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R531, reference -->
- **E9** (derived) a fragment is one ID or a braced group of IDs and ranges, split at each comma; an empty group, an empty member, a range outside braces, and a hyphen between ends of two prefixes name nothing, each with its reason.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R481, reference -->
- **E10** (derived) a range covers the IDs at its ends level only, in the same item: `UC20..UC22` holds no `UC21.1`; ends written with a leading zero name IDs of that width, as `E01..E03` names `E01`, `E02`, `E03` (digits compare as written, R490); a reversed, mixed-prefix, mixed-level, or different-item range covers none, with its reason.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R490, reference -->
