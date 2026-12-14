---
implements:
  - ../../.agents/spec/README.md
tests:
  - trace.test.ts
---

# Trace: each criterion in force is graphed or listed untraced

The functional spec of the script `check:trace` runs as `scripts/select.mjs --trace <feature>` (parent R254, R190,
R195). A design spec's realization holds a collaboration graph for some of its criteria; R254 makes the rest visible:
each criterion in force either has a graph or is named in the realization's list of untraced criteria, and no graph or
entry names a criterion that is not in force. Which criteria are in force, which have a graph, and which are listed is
read off two files without judgment, so it is its own piece (parent R194), with its code in
`src/realization/trace.ts` beside the realization's parse, and its criteria in its vitest tests. It reads the files and
edits nothing. Whether a graph is the right one stays with the Architect, and whether `select.mjs --check` accepts its
edges stays with that check (`check.spec.md`).

- A1 (induced, from `trace.ts`) The repository's `verify`, which runs `check:trace` over the spec root, so a change that
  leaves a criterion in force untraced and unlisted fails.
- A2 (induced, from `trace.ts`) The Council, which runs it by hand over a design spec and its realization.

## Use cases

### UC1 — Check that each criterion in force is graphed or listed untraced (A1, A2)

- **Trigger:** `pnpm check:trace`, as part of `verify`, or the Council or a Builder checking a realization.
- **Entry node:** `T` in the trace flowchart.
- **Entry points:** `select.mjs --trace <feature> [--root <dir>] [--verbose]` (primary).
- **Inputs:** the feature's key, and the root holding `.agents/spec/`; the key `parent` is the spec root, as
  `check.spec.md` E10 says.
- **Success:** exit 0 and `ok`, with the criteria in force, the graphed ones, and the untraced ones, when each
  criterion in force is in exactly one of the two and nothing else is named; otherwise exit 1 and every problem, each
  with its kind, the criterion, and the file and line.
- **serves:** parent#R254
- **Extensions:**
  - UC1.1 (induced, from `trace.ts`) The design spec or the realization does not exist, or the realization holds a
    line its form does not accept: one problem naming the file and the first malformed line, and nothing else is
    checked (E5).
  - UC1.2 (induced, from `select.ts`) The key is not a feature key such as `parent`: a usage error, and nothing is
    printed (E9).

## Decision graph

```mermaid
flowchart TD
  T([A feature key])
  T -->|E1: the statements under the spec's Criteria whose state is not retired| inforce[The criteria in force]
  T -->|E2: each section with at least one edge| graphed[The graphed criteria]
  T -->|E3: each entry line under Untraced| listed[The listed criteria]
  T -->|E5: no spec, no realization, or a line the form rejects| mal[One problem, and nothing else is checked]
  T -->|E9: not a feature key| use[A usage error, and nothing is printed]
  inforce --> cmp{Compare}
  graphed --> cmp
  listed --> cmp
  cmp -->|E4: a criterion in force neither graphed nor listed| p1[A problem: unlisted]
  cmp -->|E6: a section or entry naming no criterion in force| p2[A problem: not in force]
  cmp -->|E7: a criterion both graphed and listed| p3[A problem: graphed and listed]
  cmp -->|E8: every problem is listed, and any fails the command| out[Exit 1 with the problems, or exit 0 and ok]
```

- E1 (induced, from parent R254): the criteria in force are the statements of the feature's design spec,
  `README.md` in the folder `check.spec.md` E10 names, whose ID is `R<n>`, that sit under its level-2 heading
  `## Criteria`, down to the next level-2 heading, at any depth of its subsections, and whose state is not `retired`.
  On the spec root that holds both `### UC*`, retired ones under `#### Retired` included, and
  `### The plugin's use cases`. A statement whose state cannot be read is in force, since nothing shows it retired.
- E2 (induced, from parent R254, R195): a criterion is graphed when the realization has a section `## <feature>#R<n>`,
  as `select.spec.md` E12 to E15 read it, holding at least one edge; a section with no edge is no graph, as
  `check.spec.md` E1 says.
- E3 (directed, from parent R254: "a list of criterion IDs the check reads, not prose"): the list of untraced criteria is
  the section `## Untraced` of the realization, down to the next level-2 heading or the end of the file. It holds blank
  lines and entry lines only, each entry `- <feature>#R<n>` naming one criterion by its citation ID (parent R195), with
  nothing after it. Any other line in it, an entry for another feature's key, or an entry that appears twice is a line
  the form rejects (E5). A realization with no `## Untraced` section lists no criterion. Prose about the list goes in
  the file's opening prose, before the first section. `select.mjs` reads no line of it (`select.spec.md` E16).
- E4 (directed, from parent R254): a criterion in force that is neither graphed nor listed is a problem naming the
  criterion.
- E5 (assumed, modeled on `check.spec.md` E2): a design spec or a realization that does not exist, or a realization
  holding a line that `select.spec.md`'s grammar or E3 rejects, is one problem naming the file and the first malformed
  line, and nothing else is checked against files that cannot be read.
- E6 (directed, from parent R254): a section or an entry that names a criterion that is not in force, one the spec
  does not hold or one that is retired, is a problem naming the line.
- E7 (assumed): a criterion both graphed and listed is a problem naming the entry's line, since the list claims it has
  no graph; the entry is removed when its graph is written.
- E8 (assumed, modeled on `check.spec.md` E8): the check lists every problem it finds, not the first, and exits 1
  when it finds any, so one pass fixes them all; a clean check exits 0 and reports the criteria in force, the graphed
  ones, and the listed ones.
- E9 (assumed, modeled on `check.spec.md` E9): a key that is not a feature key, lowercase letters, digits, and
  hyphens such as `parent`, is a usage error (exit 2) that prints nothing.
