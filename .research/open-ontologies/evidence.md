# Evidence

## E01
- claim_id: E01
- date: 2026-11-29
- status: confirmed
- confidence: high
- source.label: GitHub API and README
- source.url: https://github.com/fabio-rovai/open-ontologies
- source.type: official repo
- notes: Rust and MCP change-assurance engine for OWL ("like Terraform"), MIT, about 3.1k stars, 16 releases, latest v2.1.0 (2026-10-23), mostly one maintainer.

## E02
- claim_id: E02
- date: 2026-11-29
- status: confirmed
- confidence: high
- source.label: ADR 0001, An inference is not an assertion
- source.url: https://github.com/fabio-rovai/open-ontologies/blob/main/docs/decisions/0001-an-inference-is-not-an-assertion.md
- source.type: design decision
- notes: Inferences go in a separate named graph. "Choose the defence whose failure mode is silence." Supports F6.

## E03
- claim_id: E03
- date: 2026-11-29
- status: confirmed
- confidence: high
- source.label: ADR 0003 and src/verdict.rs
- source.url: https://github.com/fabio-rovai/open-ontologies/blob/main/docs/decisions/0003-a-rule-is-data-and-an-assumption-is-not-a-fact.md
- source.type: design decision and code
- notes: A verdict word cannot be spelled without evidence. entailed_under_supplied_rules is distinct from entailed. Supports F1.

## E04
- claim_id: E04
- date: 2026-11-29
- status: confirmed
- confidence: high
- source.label: ADR 0018, Conformance is not truth
- source.url: https://github.com/fabio-rovai/open-ontologies/blob/main/docs/decisions/0018-conformance-is-not-truth.md
- source.type: design decision backed by an adversarial test corpus (14 tests)
- notes: A report must say which shapes ran. Two buckets, ENGINE DEFECT and STANDARD LIMITATION, are never blurred. Practical evidence. Supports F2.

## E05
- claim_id: E05
- date: 2026-11-29
- status: confirmed
- confidence: high
- source.label: docs/lifecycle.md, logic block
- source.url: https://github.com/fabio-rovai/open-ontologies/blob/main/docs/lifecycle.md
- source.type: reference docs
- notes: "a defect the store already had is never charged to the change." Supports F3.

## E06
- claim_id: E06
- date: 2026-11-29
- status: confirmed
- confidence: medium
- source.label: docs/lifecycle.md, conservativity
- source.url: https://github.com/fabio-rovai/open-ontologies/blob/main/docs/lifecycle.md
- source.type: reference docs
- notes: Conservativity is checked only against a Horn rule table, and the verdict names that limit. Supports F4.

## E07
- claim_id: E07
- date: 2026-11-29
- status: confirmed
- confidence: medium
- source.label: ADR 0016 and src/repair.rs
- source.url: https://github.com/fabio-rovai/open-ontologies/blob/main/docs/decisions/0016-a-conclusion-names-the-axioms-responsible-for-it.md
- source.type: design decision and code
- notes: Minimal justification: sufficiency is re-run, minimality is not proved. Repair is a minimum-weight hitting set over the named-class fragment only. Supports F5; the weighting by provenance is an extrapolation.

## E08
- claim_id: E08
- date: 2026-11-29
- status: confirmed
- confidence: high
- source.label: src/induce.rs and src/support.rs module headers
- source.url: https://github.com/fabio-rovai/open-ontologies/blob/main/src/induce.rs
- source.type: code
- notes: An induced ontology is "a HYPOTHESIS"; each statement names "WHICH rows made it say so". In support.rs, "No model client lives in here": it emits a task and records the verdict. Supports F7.

## E09
- claim_id: E09
- date: 2026-11-29
- status: confirmed
- confidence: medium
- source.label: ADR 0013, A second oracle can contradict and cannot confirm
- source.url: https://github.com/fabio-rovai/open-ontologies/blob/main/docs/decisions/0013-a-second-oracle-can-contradict-and-cannot-confirm.md
- source.type: design decision
- notes: Relevant to judge independence; route it to .research/impl-judge-independence.

## E10
- claim_id: E10
- date: 2026-11-29
- status: confirmed
- confidence: high
- source.label: SKILL.md compared with src/server.rs
- source.url: https://github.com/fabio-rovai/open-ontologies/blob/main/SKILL.md
- source.type: code and docs comparison
- notes: SKILL.md says 110 tools and v0.5.1; the code registers 118 tools at v2.1.0. ADR numbering collides (0009 used twice). This weakens trust in the docs.

## E11
- claim_id: E11
- date: 2026-11-29
- status: confirmed
- confidence: medium
- source.label: docs/lifecycle.md, apply
- source.url: https://github.com/fabio-rovai/open-ontologies/blob/main/docs/lifecycle.md
- source.type: reference docs
- notes: apply does not re-judge the plan; risk_score is advisory, and force skips the monitor. A principle in the docs is not enforced as a gate.

## E12
- claim_id: E12
- date: 2026-11-29
- status: confirmed
- confidence: high
- source.label: src/verdict.rs module header
- source.url: https://github.com/fabio-rovai/open-ontologies/blob/main/src/verdict.rs
- source.type: code, with the builder's account of a failed earlier approach
- notes: The convention "the ONE place this word is produced" was guarded by comments and tests and leaked, because "a test only covers the paths someone pointed it at". It was replaced by a token with no public constructor, minted only by a checker run that exited zero and bound to a digest of its inputs. Residual holes are stated: which binary ran is not enforced. Strongest support for Q1 (rule enforced by tooling).

## E13
- claim_id: E13
- date: 2026-11-29
- status: confirmed
- confidence: high
- source.label: docs/lifecycle.md, "Logic: what the change breaks"
- source.url: https://github.com/fabio-rovai/open-ontologies/blob/main/docs/lifecycle.md
- source.type: reference docs with issue #336 as the triggering defect
- notes: new_defects is computed against the store. abox_consistent_before is asked only when the after-answer is inconsistent. A run that exhausts its budget reports null, "never true". Added after #336, where breaking changes scored low. Supports the Q2 tooling shape.

## E14
- claim_id: E14
- date: 2026-11-29
- status: open (contradicting)
- confidence: medium
- source.label: .research/strain-kind-discriminator (this repo)
- source.url: ../strain-kind-discriminator/evidence.md
- source.type: internal research, paused
- notes: Withdrew "did this change raise it?" as the discriminator of strain kind because it smuggles history. F3 is reframed as a separate gate attribute computed from base against head, but whether that counts as "present delta" is unsettled there.

## E15
- claim_id: E15
- date: 2026-11-29
- status: confirmed
- confidence: high
- source.label: criteria-governance.md C11, C22, C26 (this repo)
- source.url: ../../packages/cyber-sdd/.agents/spec/governances/criteria-governance.md
- source.type: internal governance
- notes: C26 has exactly four exclusive verdicts, so O1 (a qualifier) fits and O2 (a new word) changes it. C22 already types a cold-swept failure as nonconformance, but in a change touching both ends the same failure becomes incompleteness, which is the gap F3 fills. C11's approve commit is the natural base.
