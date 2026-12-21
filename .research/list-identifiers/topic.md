# List Identifiers (December 2026)

## Question

What is a list identifier: the label (`E07`, `D8`, `UC3.2`, `Q454`) that a reference such as `evidence#E07` points at in a file that is not a spec? Which places in a Markdown file declare one, what text does it name, and how far does its scope reach? And how does the definition map onto AIL, the statement language that most of SDD's syntax will move into?

The question answers cyber-sdd#304 Q5 (from finding F21: "an item of a non-spec file" is never defined). The Council's reply on Q5: the letters `E` and `D` are not fixed; the `<ID>` are the "list identifiers" already defined; they span headings, lists, and so on; formalize them; move most of the syntax to AIL; use the older SDD repositories as references.

## Scope

**In scope:**
- Every place a label appears in this repository's project specs, implementation specs, research dossiers, and ADRs: the prefix letters, number forms, position in the line, and the text that follows
- How the four older repositories (cyber-agentkit, universal-plugin, repobuddy, buddy-agent-harness) wrote and cited IDs, and which forms they dropped
- How AIL defines a section id, an entry id, and a criterion id today
- The scope and the qualification of a label (per file, per thread)

**Out of scope:**
- Editing any spec, skill, or code. The conclusion is a proposal for the Council.
- Choosing the check's implementation
- The `sdd.decided-by` field's own grammar (R501), except where it shares the label

## Source angles

- `packages/cyber-sdd/src/spec/markdown.ts`, `ids.spec.md`, `statement.spec.md`
- `packages/cyber-sdd/.agents/spec/spec-integrity/README.md` (UC24.10, UC24.12, UC24.24, R435, R445, R501)
- `.research/*/evidence.md` and `conclusion.md`, `docs/adr/`
- `cyber-agentkit/docs/agent-instruction-language.md`
- The spec folders of the four older repositories (read only)

## Method and limits

Read and searched on 2026-12-19 with grep over the files named above. The counts are from the tree as it stands on branch `fix/sdd-update-checkpoint-failures`. The AIL parser source in `cyber-agentkit/packages/cyber-agentkit/src/instruction-language/` was not read; AIL's rules are taken from its design document. The older repositories' commit history was not searched, so a dropped form is reported only where a file says so. Nothing was run.
