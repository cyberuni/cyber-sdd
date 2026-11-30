# open-ontologies for sdd2 (November 2026)

## Question

Which ideas, terms, and approaches in fabio-rovai/open-ontologies could be useful to sdd2?

## Scope

In scope: its vocabulary, its ADR principles, and its change lifecycle and verification workflow, mapped onto sdd2's GLOSSARY and the feature spec. Out of scope: rerunning its benchmarks, executing its code, and evaluating it as an ontology tool.

## Source angles

- Primary docs: README, docs/lifecycle.md, docs/decisions (ADRs 0001–0019), SKILL.md, CLAUDE.md
- Code: module headers in src/ (verdict, induce, support, repair, justify, provenance)
- Practice: the issue stream, the tests/ corpus, and the ADR records of caught defects
- Target: sdd2's GLOSSARY.md and .agents/spec/feature/README.md

## Findings

See conclusion.md F1–F7. The ideas that transfer are the assurance discipline: verdicts carry their assumptions (E03), reports say what ran (E04), a change is charged only with its own defects (E05), conservativity (E06), and minimal justifications and cheapest repairs (E07). Smaller ones are keeping inference apart from assertion (E02) and induction as a hypothesis that names its source, with LLM verdicts recorded rather than embedded (E08).

## Contradictions

- F3 against strain-kind-discriminator's withdrawal of provenance as a kind discriminator (E14). Resolved here by keeping F3 out of kind; not resolved upstream.

- The docs and code disagree: the tool count and version differ (E10). The lifecycle's `apply` ignores its own risk score (E11).

## Follow-up (same day)

The user leaned toward Q1 as a rule on verdicts and Q2 as needing tooling. Deeper reading: src/verdict.rs shows a convention leaking, then being enforced by type (E12). lifecycle.md gives the baseline-diff shape with a lazy before-check (E13). This repo's C11, C22, and C26 locate where each fits (E15). strain-kind-discriminator conflicts with any reading of F3 as a strain kind (E14).

## Open questions

- Q1: settled. The user chose O1, a qualifier on holds.
- Q2: O3 (attribution by delta-touch) or O4 (plus base runs)? O3 is recommended first. Whether O4's history input is acceptable belongs in strain-kind-discriminator.

## Sources consulted

- https://github.com/fabio-rovai/open-ontologies (cloned 2026-11-29, last push 2026-11-24, v2.1.0)
