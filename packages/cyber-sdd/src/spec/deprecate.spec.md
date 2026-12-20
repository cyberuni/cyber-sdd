---
implements:
  - ../../.agents/spec/README.md
  - ../../skills/spec-controller/spec-controller.spec.md
tests:
  - deprecate.test.ts
sources:
  cyber-sdd: https://github.com/cyberuni/cyber-sdd
imports:
  deprecate: ./deprecate.ts
  spec-controller: ../../skills/spec-controller/spec-controller.spec.md
  project-spec: ../../.agents/spec/README.md
metadata:
  ail: "1.0"
---

# Deprecate: the front matter that marks a feature deprecated

The functional spec of the rule `spec-controller` runs as `scripts/rules.mjs deprecate` (parent R184, R194; `spec-controller.spec.md` E34 to
E37). A Write with a deprecation sets `deprecated: true`, and `replaced-by` when a replacement is named, in the front
matter of the feature's design spec. That edit needs no judgment, so it is its own piece, with its code in
`src/spec/deprecate.ts` and its criteria in its vitest tests. Whether to deprecate, and the replacement, are the
Council's and arrive with the call.

- A1 (induced) `spec-controller`, which writes the deprecation the workflow sends.
  <!-- ail id: A1; sdd.from: deprecate -->

## Use cases

### UC1 — Mark a feature's design spec deprecated (A1)

- **Trigger:** a Write carries a deprecation, with a replacement or none.
- **Entry node:** `D` in the deprecate flowchart.
- **Entry points:** `rules.mjs deprecate <spec path> [--replaced-by <feature>]` (primary).
- **Inputs:** the design spec, and the replacement the call named, if any.
- **Success:** the front matter holds `deprecated: true` and the named `replaced-by`, or is unchanged, and the result says
  which, and what `replaced-by` was before when it changed.
- **serves:** parent#R29
- **Extensions:** none, every state of the front matter has an outcome.

## Decision graph

```mermaid
flowchart TD
  D([A deprecation for a design spec])
  D -->|E1: not marked, a replacement named| both[deprecated: true and replaced-by]
  D -->|E2: not marked, none named| bare[deprecated: true alone]
  D -->|E3: marked, a different replacement named| chg[replaced-by changed, the previous one reported]
  D -->|E4: marked, the same or none named| same[Nothing changes, and the result says so]
  D -->|E5: any outcome| only[Only the front matter changes]
  D -->|E6: no front matter| mk[The front matter is created, and a file opted in by the comment takes the key]
  D -->|E7: deprecated is false| nm[Read as not marked]
  D -->|E8: marked with no replacement, one named| chg
  D -->|E9: a name that is not a feature name, or no file| rej[Refused]
  D -->|E10: the write| wr[Through the write step, with the registry, or refused and nothing written]
```

- E1 (induced) a design spec not yet marked gets `deprecated: true` and
  `replaced-by: <feature>` in its front matter.
  <!-- ail id: E1; sdd.from: spec-controller#E34, project-spec#R184 -->
- E2 (induced) with no replacement named, it gets `deprecated: true` alone.
  <!-- ail id: E2; sdd.from: spec-controller#E35 -->
- E3 (induced) a feature already marked whose named replacement differs gets `replaced-by`
  changed; the result reports the previous value, so the change is recorded by the caller.
  <!-- ail id: E3; sdd.from: spec-controller#E36 -->
- E4 (induced) a feature already marked, naming the same replacement or none, changes nothing,
  and the result says it is unchanged.
  <!-- ail id: E4; sdd.from: spec-controller#E37 -->
- E5 (induced) only the front matter of the file given changes; every other byte stays, but for the opt-in comment E6 moves into the front matter.
  <!-- ail id: E5; sdd.from: spec-controller; sdd.why: no functional spec is marked and no criterion changes, `references/controller.md` Write with a deprecation -->
- E6 (assumed) a design spec with no front matter gets a front matter holding the keys, above its text; when it is opted in by `<!-- ail 1.0 -->` (parent R284), the new front matter also holds `metadata.ail: "1.0"` and the comment is removed, since a comment in a file with front matter does not opt it in (parent R301).
  <!-- ail id: E6; sdd.from: project-spec#R301; sdd.decided-by: cyber-sdd#289 {Q133, O334} -->
- E7 (assumed) `deprecated: false` is read as not marked, and is set to `true` in its place.
  <!-- ail id: E7 -->
- E8 (assumed) a feature marked with no `replaced-by` that is now given a replacement counts as a differing replacement
  (E3), and the previous value reported is empty.
  <!-- ail id: E8 -->
- E9 (assumed) a replacement with whitespace, a colon, or a hash in it, and a path with no file, are refused.
  <!-- ail id: E9 -->
- E10 (induced) the front matter is written through the write step (`write.spec.md`, spec-integrity R345): a registry that cannot be read refuses the deprecation (spec-integrity R397), naming the registry, and the file is not written; in a project with a spec folder the registry is brought up to date in the same run.
  <!-- ail id: E10; sdd.from: ../../.agents/spec/spec-integrity/README.md#{R345, R397}, deprecate -->
