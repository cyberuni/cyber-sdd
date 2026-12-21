# open-ontologies: what sdd2 can borrow

## Last updated

November 2026

## Question

Which ideas, terms, and approaches in [fabio-rovai/open-ontologies](https://github.com/fabio-rovai/open-ontologies) could be useful to sdd2?

## Verdict

open-ontologies is a Rust and MCP change-assurance engine for OWL ontologies. It plans, applies, and rolls back changes the way Terraform does, and it backs its conclusions with certificates that Lean re-checks. Its formal machinery (OWL reasoning, SHACL, Lean proofs) does not transfer to sdd2.

What does transfer is its **assurance discipline**. Its ADRs are a worked catalog of how a tool keeps a weak claim from being read as a strong one. sdd2 faces the same problem with induced and assumed statements, and with judge verdicts. Seven ideas carry over. Five are worth acting on (F1 to F5). Two are smaller (F6, F7). The rest are already covered by sdd2 or v1, or do not fit. F1 is best adopted as a rule on verdicts and enforced by tooling, not by convention (Q1). For F3, O3 attributes strain by whether the delta touched a criterion's inputs, with no base run. O4 adds base runs: cheap for tests, and for evals a reuse of recorded verdicts (Q2).

## Reference material

| ID | open-ontologies idea | Its source | What sdd2 would do with it | Value |
| --- | --- | --- | --- | --- |
| F1 | **A verdict carries its assumptions.** `entailed` is reserved for checked rules. A result that depends on a supplied rule table is spelled `entailed_under_supplied_rules`: "an assumption is not a fact". A certified word cannot be produced without its evidence. | [ADR 0003](https://github.com/fabio-rovai/open-ontologies/blob/main/docs/decisions/0003-a-rule-is-data-and-an-assumption-is-not-a-fact.md), `src/verdict.rs` | A `holds` verdict that rests on an **assumed** or **induced** statement is reported as weaker, for example "holds under assumed R4". This extends C26's four verdicts without adding a fifth. The Council (G6, G8) can then tell a result built on guesses from one built on what it settled. | High |
| F2 | **Conformance is not truth, and a report must say which shapes ran.** It also keeps two buckets that are "never blurred": an ENGINE DEFECT, and a STANDARD LIMITATION, where the validator is right and the data is still false. | [ADR 0018](https://github.com/fabio-rovai/open-ontologies/blob/main/docs/decisions/0018-conformance-is-not-truth.md) | A gate report lists which criteria were evaluated, not just pass or fail. It also separates "the judge erred" from "the criteria were met and the intent still missed", which is UC1.5. That second bucket is exactly where a strain should go upward to the Council and not downward to the code. | High |
| F3 | **A change is charged only with what it introduced.** `new_defects` is computed relative to the store, "so a defect the store already had is never charged to the change." | [docs/lifecycle.md](https://github.com/fabio-rovai/open-ontologies/blob/main/docs/lifecycle.md) | A gate compares strain against a baseline, so that only strains the change raised block it. Pre-existing strains are reported separately and do not stop the change. This keeps G9 and G10 ("without extending the workflow beyond what the change needs") enforceable. | High |
| F4 | **Conservativity.** It asks whether a change "alters any consequence over the names the store already uses". It also says what the check was judged against: "with respect to a Horn rule table". | [docs/lifecycle.md](https://github.com/fabio-rovai/open-ontologies/blob/main/docs/lifecycle.md), `onto_conservative_check` | The term **conservative change** covers UC2.4, UC3.3, and P7: an edit that changes the verdict of no settled statement. It is a precise name for "changes no behavior", and it says what it is relative to: the settled statements. | Medium-high |
| F5 | **A conclusion names the axioms responsible for it** (a minimal justification). **Repair is the cheapest set of removals** that restores coherence, found as a weighted hitting set. | [ADR 0016](https://github.com/fabio-rovai/open-ontologies/blob/main/docs/decisions/0016-a-conclusion-names-the-axioms-responsible-for-it.md), `src/repair.rs` | When a conflict goes to the Council (G7, UC1.2, UC2.1), name the **minimal set of statements** in conflict, not the whole spec. When choosing a repair, weight statements by state and owner: approved and user-owned cost most, assumed costs least. This gives the **repair direction** choice a computed basis, consistent with the upward-repair scoping rule's "computed rather than judged". | Medium-high |
| F6 | **An inference is not an assertion.** Inferences are kept in a separate graph, so "the consumer that forgets sees fewer triples and never wrong ones. Choose the defence whose failure mode is silence." | [ADR 0001](https://github.com/fabio-rovai/open-ontologies/blob/main/docs/decisions/0001-an-inference-is-not-an-assertion.md) | A design rule for A4, the later agent: a reader that ignores statement states should see settled statements only, never an induced one presented as settled. Today sdd2 puts states inline, so a careless reader gets everything. The principle is worth recording even if the layout stays the same. | Medium |
| F7 | **An induction is a hypothesis that names its rows**: "WHICH rows made it say so". **The engine emits a verification task and stores the LLM's verdict**: "No model client lives in here". | `src/induce.rs`, `src/support.rs` | K5 already names its source statement. It could also name the code location (file and symbol) that a statement is induced from, which UC3's re-induction diff needs. The task-and-verdict split is a fit for sdd2's `src/`: deterministic tooling emits judge tasks and records verdicts, while the judging stays with agents. | Medium |

### Q1 — F1 as a rule on verdicts (chosen: a rule, shape O1)

The strongest practical evidence in the repo is the history of `src/verdict.rs` (E12). The discipline "this word is produced in ONE place" started as comments and a test suite. It failed because "a test only covers the paths someone pointed it at": a new report type could print a certified word and pass every test. It was then made a type: a certified variant carries a token that has no public constructor, and only a checker run that exited zero can mint one. The token also carries a digest of its inputs, so it cannot be reused on another goal.

Lesson for sdd2: if F1 is only a reporting convention, it will leak the same way. As a rule, it would read roughly like this:

- **R-draft (F1):** a `holds` verdict names the unsettled statements (assumed or induced) its evaluation rested on. A `holds` that rests on any of them is never reported as plain `holds`. This is C26's `unevaluated never reports as holds`, applied to assumptions.

There are two shapes, and the choice between them is open:

- **O1 (fits C26):** a qualifier on `holds`, a set of assumptions. C26 keeps its four exclusive verdicts.
- **O2 (open-ontologies' shape):** a separate verdict word, such as `holds_under_assumption`. This is more visible, but it changes C26's "exactly one of four".

O1 is the closer fit. open-ontologies needed separate words only because its verdicts are printed strings. A structured verdict can carry the set. **The user chose O1** (2026-11-29). This is a research record of that choice, not yet a criterion in `criteria-governance.md`.

### Q2 — tooling for F3 (open; O3 recommended)

**The problem.** In a change that touches both a spec and its code, C22 types every strained criterion as incompleteness, which blocks the change. A criterion that was already failing before the change, and still fails, therefore blocks it too: the change is charged with an old defect. open-ontologies avoids this by computing `new_defects` against the store and asking the costly before-question only when the after-answer is bad (E13).

**Why it is tangled with `.research/strain-kind-discriminator` (E14).** That topic withdrew "did this change raise it?" as the discriminator of strain *kind*, because it needs history (what was true before), while both truss readings use present structure or the present delta. A base-against-head evaluation brings that history input back. It would be used for a separate attribute, **charged to the change or not**, which only the gate reads, not for kind. Even so, it raises the question that topic left open.

**The way around it.** A change can raise strain only on a criterion whose inputs the delta touched. That comes from the delta alone, with no history.

- **O3 (recommended first): delta only, no base run.** A criterion is charged to the change when it is strained at the head and the delta touched its inputs. Every other strained criterion is pre-existing.
  - This fits the delta reading and costs nothing beyond the evaluation the gate already runs.
  - Its flaw: a change that touches the inputs of an already-failing criterion is charged with it. That is arguably right ("touched, so owned").
- **O4 (later refinement): O3, plus a base run for criteria that are touched and strained.** A criterion already strained at the base is pre-existing. This is exact, and it is the open-ontologies behavior.
  - **Implementation-rung criteria (tests, beneath the project spec):** a base run is cheap. Run the check at the base commit: C11's approve commit, or the merge base.
  - **Eval-checked criteria:** a base run is costly, and an eval's verdict can flip on unchanged input. A fresh base run could therefore report a strain as raised when only noise changed.
  - **For evals, reuse the verdict recorded at the base** (at the approve event) rather than re-running. Bind that verdict to a digest of its inputs, as open-ontologies binds a certificate to the bytes it ran on (E12). When no recorded verdict exists, fall back to O3 for that criterion.

What is still open: whether O3's over-charging matters in practice, and whether O4's history input is acceptable to truss. The second belongs in strain-kind-discriminator.

**Not worth borrowing:**

- Lean, Isabelle, and Dafny certificates; OWL and description-logic reasoning; SHACL. These are domain machinery.
- Plan and apply with locked IRIs and a blast radius. v1's reach, leash, and `@pinned` already cover this, and C17's owner generalizes the lock.
- An append-only lineage log. v1's ledger already does this.
- Suppressing a warning after three dismissals. This conflicts with G8, because a silenced strain looks settled.
- "A second oracle can contradict and cannot confirm" ([ADR 0013](https://github.com/fabio-rovai/open-ontologies/blob/main/docs/decisions/0013-a-second-oracle-can-contradict-and-cannot-confirm.md)). It is relevant to judge independence, but `.research/impl-judge-independence` already owns that question. Feed it there.

**A stylistic side note:** every ADR title is a claim sentence, such as "A pack carries its own proof". This matches the outcome-sentence style of sdd2's spec titles.

## Confidence

Medium-high on what open-ontologies says and does. Every quote above was checked against the cloned repo. Medium on fit: the mapping to sdd2 is my own analysis, and no one has tried any of these ideas in an SDD workflow.

## Strongest supporting evidence

- The ADRs record failures the discipline caught: five description-logic false cleans, two verified kernels that disagreed, and an adversarial SHACL corpus of fourteen tests (ADR 0018). The principles were adopted because of failures, not as theory.
- The issue stream (#416, #432, #443, #444) is mostly self-filed correctness bugs about tools that "report complete" when they are not. That is the same failure F1 and F2 guard against.

## Weakening evidence

- It is mostly a single-maintainer project with a commercial entity behind it. The docs drift: `SKILL.md` says 110 tools and v0.5.1, while the code has 118 tools at v2.1.0. ADR numbering collides.
- Its own lifecycle undercuts its gates: `apply` ignores `risk_score` and the logic block, and `force` skips the monitor. A principle in the docs is not always enforced in the code.
- The benchmarks (for example, Pizza at 96% coverage) are self-reported, and I did not rerun them.

## What is not supported

- That open-ontologies is used in any spec-driven or software-requirements workflow. No such adopter was found.
- That an advisory risk score changes behavior: open-ontologies' own `apply` ignores it (E11). A baseline diff in sdd2 must feed the gate, not just a report.
- That its minimal-justification and repair algorithms scale beyond the named-class fragment. ADR 0016 and `src/repair.rs` scope them narrowly.

## Where evidence is thin

- F5's weighting of statements by state and owner is not something open-ontologies does. It weights axioms, not provenance. It is an extrapolation.
- F3 assumes sdd2 can compute a strain baseline cheaply, which is untested. A lazy before-evaluation (E13) reduces the cost but does not remove it.
- Q1's O1 and O2 have not been tried against a real sdd2 verdict report.

## Check again later

- Whether `.research/strain-kind-discriminator` settles. Its outcome decides whether F3's charged-or-not attribute is allowed to stand beside C22's kinds.

- Whether ADR 0010 ("the input is a value and not a store") gets implemented. It bears on how approval is bound to an approve commit (C10, C11): a digest binds bytes, not the state of the world.
- Whether the project settles its positioning, ontology engineering or change assurance, which would show which ideas it keeps.
