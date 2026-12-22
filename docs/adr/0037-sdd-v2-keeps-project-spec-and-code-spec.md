# ADR-0037: SDD v2 names its specs "project spec" and "code spec"

## Status

Accepted

**SDD version:** v2 (`packages/cyber-sdd`, `sdd2`).

## Context

SDD v2 splits a capability's specification into two rungs: a high-level **project spec** (the specs
under `.agents/spec/`, taken as a whole) and a lower-level **code spec** (a colocated
`<name>.spec.md`). The executable suite goes with the code spec, colocated with the
implementation, the way a test sits beside its code. The `spec` skill writes the project spec only.

The first names for these borrowed two engineering terms. To anyone who knows waterfall, those two terms name
documents kept outside the repository, such as in
Confluence. SDD's specs live in the repository beside the code, so the borrowed names mislead. The
Council renamed them on 2026-12-20 (cyber-sdd#305), with no backward compatibility. Words quoted from before
that date in the specs' record files were updated to the new names too, at the Council's direction; git keeps the
original wording.

The v2 glossary defines both names
([`packages/cyber-sdd/GLOSSARY.md`](../../packages/cyber-sdd/GLOSSARY.md), entries **rung**,
**code spec**, and **split**). The project-spec research uses them throughout, and its D11
keeps the project spec notation-free
([`.research/project-spec-criteria/conclusion.md`](../../.research/project-spec-criteria/conclusion.md)).

SDD v2 is the two-set instance of the [truss](https://github.com/cyberuni/cyber-truss) model, and
truss does not commit to these names. Its 2026-11-04 P10 ruling folds in the split between a
higher spec, a lower spec, and code and test, with "engineering names used as examples"
(cyber-truss `.research/monotone-co-design/changes.md`). Its Specification page says there are
usually three such rungs, and of the engineering names it gives them, "Those names are an example"
([Specification](https://cyberuni.github.io/cyber-truss/model/specification/)).

So the question is whether v2 uses names of its own or waits for truss to name its rungs.

## Decision Drivers

- The names must not suggest documents kept outside the repository.
- The skill, the glossary, and the research all use one set of terms.
- The truss glossary must not drift from truss, and truss names no rungs.

## Considered Options

### Option 1: Use "project spec" and "code spec" in SDD v2 (chosen)

- **Pros**: says where each spec lives and what it covers; one set of terms in v2.
- **Cons**: if truss later names its rungs, v2 holds a local name beside the upstream one.

### Option 2: Keep the first names

- **Pros**: familiar to engineers.
- **Cons**: reads as waterfall documents kept outside the repository.

### Option 3: Use neutral rung names, such as "upper rung" and "lower rung"

- **Pros**: cannot conflict with any future truss naming.
- **Cons**: says nothing about what each rung holds.

## Decision

Option 1. SDD v2 uses the names **project spec** and **code spec** for its two specification
rungs, as `packages/cyber-sdd/GLOSSARY.md` defines them.

The relationship to truss is one-way:

- **SDD v2 uses the names.** They are SDD 2 vocabulary.
- **Truss keeps them as examples only.** Truss commits to no names for its rungs, and this decision
  asks it to commit to none.

D11's "do not write a feature file" means no `.feature` suite beside the **project spec**. It does
not forbid an executable suite: that suite belongs to the code spec, beside the
implementation.

## Consequences

### Positive

- The v2 glossary marks **code spec**
  *(SDD 2)*, since truss commits to no such name.
- A reader of v2 knows which rung a document is from its name.

### Negative

- If truss adopts other names for its rungs, the v2 glossary must state the mapping.

## Related Decisions

- [ADR-0033](0033-name-the-three-spec-levels.md): SDD v1's spec levels (corpus, project spec,
  node). Those levels name where a spec sits in a project tree, not a rung, and do not apply to v2.
- [ADR-0034](0034-colocate-the-node-spec-keep-the-frozen-suite.md): SDD v1's frozen `.feature`
  suite. In v2 the executable suite belongs to the code spec.
