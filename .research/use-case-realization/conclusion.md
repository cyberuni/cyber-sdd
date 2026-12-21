# Conclusion: Use-Case Realization

## Question

What is a use-case realization in RUP and UML, why did RUP need it, how did it fare, and how does
the SDD v2 `realization.md` compare? Should SDD cite RUP, and is the name right?

## Verdict

**The name fits, and SDD should cite RUP for it, with two stated differences.** SDD v2's
`realization.md` does the job RUP gave the use-case realization: it sits between the "what" (a
use-case-level spec) and the "how" (design elements), one per use case, and records how
collaborating parts carry the behavior out. It differs in three ways that matter: its grain is the
design criterion, not the use case; it is checked, not only drawn; and it is written by the
architect of the parts, not by a per-use-case designer. A reader who knows RUP will be misled on
none of the three if the doc says so once.

## 1. What RUP's use-case realization is

RUP defines it as the design-model construct that "separates the concerns of system specifiers ...
from those of system designers" and groups the design artifacts of one use case (E01). Its contents
are interaction diagrams (sequence and collaboration), class diagrams of the participating classes,
derived requirements the design model does not carry, and an optional, "rarely needed" flow-of-events
text (E02). It traces to its use case by a realization dependency (E02, E05). The Designer role
owns it; the use-case designer answers for its integrity, that it realizes "only the behavior of
its use case," and not for the classes it uses (E04). It is created in Elaboration for the
architecturally significant use cases and in Construction for the rest, one per use case that must
appear in the design model (E04). The authors state the chain it belongs to: use case, then
use-case realization, then test case, with trace links across models "backwards and forwards" (E08).

In UML, RUP models it as a Collaboration stereotyped «use-case realization» with a stereotyped
dependency to the use case (E03). UML 2.5.1 itself does not contain the phrase or the stereotype
(E10); it supplies the parts: Collaboration ("collaborating elements (roles) ... collectively
accomplish some desired functionality"), Realization (specification supplier, implementation
client, "implementation" deliberately loose), and a note that a UseCase may be described through a
Collaboration (E09). So "use-case realization" is RUP vocabulary built on UML, not UML vocabulary.

## 2. Why RUP separates the models

The stated reason is management, not drawing: keep the use case under baseline while the design
under it changes, and let one use case be designed differently in different products (E05). The
many-to-many shape is the structural reason a middle object is needed. One use case needs many
classes (the realization is where they are named and their messages ordered, E07), and one class
serves several use cases, so its requirements from all realizations "must be coordinated during
design" (E06). Only the first half is stated as such by RUP; the second is one sentence in the
guideline. Without the realization, neither the use-case spec nor the class spec holds the
n-to-n relation.

## 3. Criticism and what survived

Evidence on failure modes is thin and dated.
- Mapping and timing. A late-1990s experience report found designers refusing to implement analysts'
  use-case and sequence-diagram models, and sequence diagrams drawn too early, mirroring the nouns
  of the use case instead of real objects (E11). It targets UML 1.x practice, not the realization
  by name.
- Weight and drift. The common complaints are heavyweight documentation and drift between
  diagrams and code. This dossier found no primary source for either claim about realizations
  specifically; one practitioner snippet (E14) points the same way and is unverified. Treat both as
  plausible, unsourced.
- What was kept. OpenUP keeps the realization as a guideline, allows starting at analysis level
  and refining, and stresses checking the design and traceability (E12). Use-Case 2.0 moved the
  unit to the slice, which cuts through design and test and carries references to its tests
  (E13); the sources found do not use "realization" as a work product there.

The lesson for SDD: the idea (an explicit, traceable middle between use case and parts) persisted;
the heavy form (sequence diagram per flow variant, kept by hand) is what practice relaxed.

## 4. Comparison with SDD v2

| Aspect | RUP use-case realization | SDD v2 `realization.md` |
| --- | --- | --- |
| Upper end | One use case | One feature, per design criterion (R1, R2) |
| Content | Interaction diagrams, class diagrams, derived requirements | Collaboration graph over pieces per criterion; edges cite a piece's intent or carry an integration test |
| Lower end | Classes and subsystems, whose requirements are coordinated by other designers (E04, E06) | Pieces with their own implementation specs, tests, and edge-coverage script |
| Author | Use-case designer (E04) | The implementation's Architect |
| When | Elaboration, then Construction (E04) | When the implementation is designed; held by `implement` |
| Trace to upper spec | Realization dependency, checked by review (E04, E08) | Criterion identity; completeness is a chain with a script and test verdicts |
| Completeness | Reviewed "for conformance" (E08); no mechanical coverage found | Judged once per collaboration, then edges by script, then pieces, then tests |

**Borrow.** The separation of "what" from "how" with an owned middle (E01, E05); one per upper-level
unit (E04); the n-to-n justification (E06); the trace chain use case, realization, test (E08);
the rule that a realization carries only the behavior of its upper item (E04), which maps to "a
citation proves a relation, never completeness."

**Differ.** (a) Grain: RUP's unit is the use case; SDD's is the design criterion, finer, and the
feature spec's use cases are above it. (b) Checking: RUP's realization is reviewed; SDD's is
partly mechanical. (c) Author: RUP assigns it to the designer of that use case and says that
designer does not own the classes (E04); SDD gives it to the Architect who owns relations between
parts, so the author does own the relations. (d) Content: SDD's graph is over specified pieces,
RUP's is over classes and objects, often drawn before they exist (E07, E11). (e) Drift: RUP
leans on separate baselines (E05); SDD leans on edge citations and a coverage script.

**Does the name fit or mislead?** It fits in role and in position: the thing that realizes a
use-case-level spec through collaborating parts. It can mislead in two ways. First, UML's
Realization means "client implements supplier" and says nothing about completeness (E09); SDD's
doc must not be read as proving the feature is met, which SDD says separately. Second, RUP readers
will expect interaction diagrams per use case; SDD's graph is per criterion. Both are settled by
one sentence, not by a rename.

## Recommendation

1. **Cite RUP.** In the decision record or the `realization.md` reference, cite the RUP
   use-case-realization artifact page (E01-E04) and the 1999 article for the trace chain (E08), as
   the origin of the idea. Cite UML only for Collaboration and Realization (E09), and say the
   «use-case realization» stereotype is RUP's, not UML's (E10).
2. **State the differences in one place:** criterion grain, mechanical completeness chain,
   Architect as author.
3. **Keep the name.** Add that "realization" means "how parts carry out the criterion," not "proof
   it is met."
4. **Do not import** RUP's per-flow sequence diagrams or its timing by phase.
5. **Do not cite** the heaviness or drift criticisms as findings; they are unsourced here.

## Unverified or not sourced

- Jacobson, *Object-Oriented Software Engineering* (1992) and the analysis and design chapters of
  *The Unified Software Development Process* (1999): not read as text. Whether either coined
  "use-case realization" is unknown here.
- Kruchten, *The Rational Unified Process: An Introduction*: not read; no claim rests on it.
- Claims that RUP realizations were heavyweight, or drifted from code (E14 is a snippet only).
- Use-Case 2.0 on realization specifically (ACM Queue article blocked, E13).
- Current IBM-hosted RUP text; all RUP pages are archived mirrors, and two mirrors disagree on
  whether a responsible role is named and whether the artifact is optional (E04).

## Recheck triggers

- The SDD v2 `realization.md` format or authorship changes: recheck the comparison table.
- Primary text of the 1992 or 1999 books becomes available: recheck section 2's second half and
  who coined the term.
- A sourced study of realization-style documents drifting from code appears: revise section 3.
