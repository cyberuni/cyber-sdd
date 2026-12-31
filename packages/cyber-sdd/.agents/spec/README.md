---
metadata:
  ail: "0.1"
  ail.imports.check: ../../src/verdicts/check.spec.md
  ail.imports.implement-workflow: ../../skills/implement-workflow/implement-workflow.spec.md
  ail.imports.sdd: ../../skills/sdd/sdd.spec.md
  ail.imports.session: ./session/README.md
  ail.imports.deprecate: ../../skills/sdd/references/deprecate.md
  ail.imports.config: ../../src/verdicts/config.spec.md
  ail.imports.evidence: https://github.com/cyberuni/cyber-sdd/blob/main/.research/deterministic-extraction/evidence.md
  ail.imports.spec-integrity: ./spec-integrity/README.md
  ail.imports.statement: ../../src/spec/statement.ts
  ail.imports.uncovered-edges: ../../src/edges/uncovered-edges.spec.md
  ail.imports.judge: ../../skills/code-controller/references/judge.md
  ail.imports.implement-workflow-skill: ../../skills/implement-workflow/SKILL.md
  ail.imports.sdd-skill: ../../skills/sdd/SKILL.md
  ail.imports.code-controller: ../../skills/code-controller/SKILL.md
  ail.imports.sdd-delegation-default: ../../skills/sdd/references/cyber-sdd.delegation.default.md
  ail.imports.adr-0037: https://github.com/cyberuni/cyber-sdd/blob/main/docs/adr/0037-sdd-v2-keeps-project-spec-and-code-spec.md
  ail.imports.conclusion: https://github.com/cyberuni/cyber-sdd/blob/main/.research/deterministic-extraction/conclusion.md
  ail.imports.adr-0038: https://github.com/cyberuni/cyber-sdd/blob/main/docs/adr/0038-sdd-v2-absorbs-sdd-v1-by-porting-the-loop-and-gates.md
  ail.imports.adr-0016: https://github.com/cyberuni/cyber-sdd/blob/main/docs/adr/0016-impl-judge-verification-independence.md
  ail.imports.cyber-sdd: "https://github.com/cyberuni/cyber-sdd"
---

# SDD

(approved) Each human in the loop gets their outcome with the least input from them, the Council's intent first.
<!-- ail sdd.decided-by: Council 2026-12-14 Q29 -->

> Each child is reached through the entry point, the `sdd` skill (R221, R227), which reads the Council's request as prose and is not a router; steer, hone, init, and config keep their own skills. The plugin's use cases are below, realized by the composition of `sdd`, `spec-controller`, `implement-workflow`, and `code-controller` (Q226 O346).

| Child | Skill | Loop |
| --- | --- | --- |
| [sdd](sdd/README.md) | `/cyber-sdd:sdd <prompt>` | the interpreter: the Council's prose or direct edits become changes for the controllers, and the lookup triggers the workflows |
| [implement](implement/README.md) | `implement-workflow`, run by the `sdd` entry point | the narrow workflow from `{spec}` to `{code, agent}`, once the spec is ready (K14) |
| [session](session/README.md) | `/cyber-sdd:sdd save`, `/cyber-sdd:sdd resume` | the Council's work on a feature survives a stop and continues later |
| [spec](spec/README.md) | `spec-controller` | the statements, called by name by the `sdd` entry point and the `implement-workflow` workflow |
| [code](code/README.md) | `code-controller` | the implementation, called by name by the `sdd` entry point and the `implement-workflow` workflow |
| [spec-integrity](spec-integrity/README.md) | the package's `sdd` command line and the `spec-controller` skill's script (spec-integrity R342) | the spec set's reference graph: every change to a statement or reference goes through it, and a check says it is valid |
| [steer](steer/README.md) | `/steer` | the Council's: which features the product has (N2) |
| [hone](hone/README.md) | `/hone` | the Architect's: the architecture |
| [init](init/README.md) | `/init-sdd` | sets a repository up for SDD, at a different time from the loops |
| [config](config/README.md) | `/config-sdd` | changes the plugin's settings, across every skill |

How each skill is named is recorded in the skills' code spec, `skills/skills.spec.md`.

## What

The Council directs a project through agents and has no time to read everything they produce. Without this
capability, nothing records what a change the Council asked for was meant to do. The Council reads the
implementation to learn whether a change did what it meant. An agent can quietly undo an earlier decision while
making a new one. A gap an agent filled by guessing looks the same as a choice the Council made. The other humans in
the loop, A5 to A7, lose time too.

This capability carries each change the Council makes to a feature, from either end, to a state where the spec and
the implementation agree, and asks the Council only what an agent may not decide. Each other human gets theirs with as
little input: the repository maintainer (A5) a customization (G14), the person who follows the tracker (A6) the work's
status (G15), and the plugin developer (A7) a workflow tested alone (G16).

## Key terms

- **K1** (decided) Statement: one line of a spec with an ID and a state, such as a goal, a non-goal, a key term, a use
  case, an extension, or a criterion.
  <!-- ail -->
- **K2** (accepted) State: the weight a statement carries: which statements an agent may change by itself, and which it must stop and ask the Council about. Every statement has exactly one: approved (K3), decided (K4), accepted (K32), tentative (K10), derived (K5), borrowed (K33), or assumed (K6). Their weight runs in that order, from approved, the heaviest, to assumed, the lightest; which unsettled statement yields in a conflict is R180's. Which of them are settled, and who may change each, is K7.
  <!-- ail sdd.decided-by: Council 2026-12-03 {Q131, O170}, cyber-sdd#289 {Q118, O301, Q125, O315, Q126, O317, J368}, cyber-sdd#388 {Q57, O120} -->
- **K3** (accepted) Approved: the Council wrote or edited the text, or said it approves that wording.
  <!-- ail sdd.decided-by: cyber-sdd#388 {Q57, O120} -->
- **K4** (accepted) Decided: an agent wrote the statement from the Council's firm words, such as "must", "should be", or a plain statement, about a goal or a done check, or the Council added to or changed a proposal. A cause in the Council's words is never decided, however firmly it is worded: it is tentative, and the work tests it. So is a method that would change nothing the user sees if it were done differently. A method that would change it is a constraint, placed as R1 says.
  <!-- ail sdd.decided-by: Council 2026-12-03 {Q131, O170}, cyber-sdd#388 {Q57, O120} -->
- **K5** (accepted) Derived: an agent inferred the statement from the implementation or from another statement, at any level, and names its source in `from`, not as `(derived from G1)`: a statement such as G1, or a file in the implementation, by its path; the symbol or step goes in the statement's record entry. A newer derivation of a statement outweighs an older one.
  <!-- ail sdd.decided-by: cyber-sdd#289 {Q95, O241, Q99, O252}, cyber-sdd#388 {Q57, O120}, Council 2026-12-28 -->
- **K6** (decided) Assumed: an agent wrote the statement to fill a gap, with no statement or implementation behind it.
  <!-- ail -->
- **K7** (accepted) Settled: approved, decided, or accepted. A change that conflicts with a settled statement goes to the Council. An accepted statement is also open to challenge: an agent raises it with the Council when it finds a clearly better option. An agent may override an unsettled statement and records that it did: a tentative one only with evidence, a derived one with a newer derivation, a borrowed one only after checking its source, an assumed one freely.
  <!-- ail sdd.decided-by: cyber-sdd#289 {Q118, O301, Q125, O315}, cyber-sdd#388 {Q57, O120} -->
- **K8** (accepted) Middle: what helps produce a feature's criteria: its goals, use cases, extensions, and decision graph.
  <!-- ail sdd.decided-by: cyber-sdd#347 O73 -->
- **K9** (approved) Complete change: committed work in which every rung it touches passes its gate, and every statement derived from the work is reconciled with the spec. A gate is the check that the work beneath a rung meets that rung's criteria; it is decided from verdicts, never from the producer's own judgment of its work. Which verdicts each gate reads is set by R112. A direct edit of the code has no gate: K39 says when it is complete. A rung passes its gate when every criterion of it that the change touches holds by those verdicts, is known-failing (already failing at the change's base), is a known issue the Council accepted (R173), or is declined by the Council (R177, R210). A finding from the cold judge (K16, R246) on a changed piece blocks the gate as a `strained` verdict (K18) does. Each verdict records the commit its check ran at; a verdict reads as unevaluated, not as passed, once a later commit has changed the criterion's inputs: its spec text, its code in the realization (R190), or its check (R196), except a `declined` or `known-issue` row, which stands until its criterion's own statement changes (R215). Publishing the change for review, such as opening a pull request, is outside this workflow.
  <!-- ail sdd.decided-by: Council 2026-11-30 {F18, P30}, Council 2026-12-13 F5, Council 2026-12-14 {Q19, O50}, Council 2026-12-27 {Q180, O400} -->
- **K10** (approved) Tentative: an agent wrote the statement from the Council's hedged words, such as "likely", "probably", or "I think", and cites those words. It is unsettled: an agent overrides it only with evidence, such as what building showed, research, or a conflict with a settled statement, and records the evidence. Against what is derived from a change of the code, the evidence is a level above it (R340). Each tentative statement is listed for the Council to confirm or change when it judges the result.
  <!-- ail sdd.decided-by: Council 2026-12-26 {Q127, O292, Q128, D7, O301} -->
- **K11** (approved) Conservative change: a change that leaves every
  settled statement as it is. An edit to the implementation is conservative when a fresh induction agrees with every
  settled statement. An edit to the spec is conservative when every settled criterion keeps its ID, so that it is the
  same statement (R61). Adding or rewording an unsettled criterion does not count against it. This is the one
  definition of "conservative" for every skill; a verdict plays no part in it.
  <!-- ail sdd.decided-by: Council 2026-12-03 {Q153, O166} -->
- **K13** (approved) Rung: a level of the work. The rungs are the project or feature spec, the code spec (the feature's realization and its pieces' code specs, R190), and the code. Each rung above the code has one gate (K9, R112). Roll-up: deriving a project criterion's verdict over its realization (R190), from the edge and test verdicts beneath it, which `code-controller` does when the workflow asks it (R192); `spec-controller` records the verdict.
  <!-- ail sdd.decided-by: Council 2026-11-30 P30, Council 2026-12-03 {Q137, O136} -->
- **K14** (accepted) Spec readiness: the check a spec passes before any workflow builds from it, distinct from the gate of K9, which is decided from verdicts after `implement-workflow` has run (R232). It is deterministic, not a judgment of its own: it reads recorded results. A spec is ready when, for the statements the change added or reworded, and any they conflict with, `spec-controller`'s check passes, the spec judge's grade (R247) is recorded as passing or the Council accepted the spec (R310), the independent reader's result is recorded where one is called for (spec-controller E165), unless the Council accepted a spec whose review had stopped since its count began (R310), no open question is left, and no conflict with a settled statement is unresolved. A finding or open question on other text is reported and does not hold the change, unless it is a conflict with a settled statement. With no change to carry, every statement is graded. The readiness record says which statements were graded. Whatever was graded, a spec is also not ready while a statement of it is marked to be removed (spec-integrity R411). A conflict that waits on the Council counts as an open question of the spec (R265). An open question the Council chose to keep open does not count. Nor does one that only asks the Council to confirm an assumed statement: assumed is not blocking (Q233). `spec-controller` records a passing check as a row of the spec's `verdicts.md` carrying a hash of the spec's statements.
  <!-- ail from: cyber-sdd#492; sdd.decided-by: Council 2026-12-09 {Q230, O354, Q231, O357, O362, Q233}, Council 2026-12-13 {Q214, O11}, cyber-sdd#289 {Q308, O549}, cyber-sdd#314 {Q33, O45}, Council 2026-12-25, Council 2026-12-26 {O319, Q15}, Council 2026-12-31 Q9 -->
- **K15** (approved) Producer: the role that writes work forward against a bar (K17) and never grades its own work. The spec-producer writes the intent and criteria; the impl-producer reads the spec read-only and acts on `{code, agent}`.
  <!-- ail sdd.decided-by: Council 2026-12-13 P8 -->
- **K16** (approved) Judge: a cold reader that did not write the work and grades it backward against the same bar (K17) the producer built against. It never edits what it grades and never sees the producer's rationale. The spec-judge grades the spec (R247); the impl-judge grades each changed piece of the implementation (R246).
  <!-- ail sdd.decided-by: Council 2026-12-13 {P2, P3, P8}; sdd.serves: K15 -->
- **K17** (approved) Bar: the lens references a producer builds forward against and a judge grades backward against: the builder (`cyber-sdd.builder.<set>[.<variant>]`, R239), the architect (`cyber-sdd.architect`), and the oracle (`cyber-sdd.oracle`, R117). The spec's bar is the oracle and the spec criteria; the implementation's bar is the builder and the architect.
  <!-- ail sdd.decided-by: Council 2026-12-13 P1 -->
- **K18** (derived) Strained: the verdict of a criterion that fails because of the change: its failure counts (R68) and was not already there at the change's base (R13, R176).
  <!-- ail sdd.from: check#{E9, E10} -->
- **K19** (derived) Set: the artifacts of one kind that workflows read and own, written in braces, such as `{spec}`, `{code}`, `{agent}`, `{mockups}`, `{PRD}`, or `{docs}`.
  <!-- ail sdd.from: R221, R222, R240, R242 -->
- **K20** (decided) Persisted set: a set that keeps work across runs: an issue, which can contain stories; an epic, which can contain a PRD; or a checkpoint. A request from a prompt is not a set.
  <!-- ail sdd.from: R226; sdd.decided-by: Council 2026-12-08 {Q205, O299, Q210, O304}, Council 2026-12-14 F4 -->
- **K21** (decided) Transition: a point a reader of a persisted set acts on: the work starts, is blocked, has a gate decided, has a pull request event (R272), or is done.
  <!-- ail sdd.from: R226; sdd.decided-by: Council 2026-12-08 {Q205, O299, Q210, O304} -->
- **K22** (derived) Hand-off: what a run returns to the Council through the entry point when it ends: the purpose, the goals, what the result does, and each criterion's verdict.
  <!-- ail sdd.from: implement-workflow -->
- **K23** (derived) Obligation: a change the plugin raises to a person instead of writing, holding the change's intent and the set it reaches; the Council receives it in the hand-off, and A6 on the persisted set that holds the work.
  <!-- ail sdd.from: R257, UC16, sdd#E136 -->
- **K24** (derived) PRD: a product requirements document, what the product must do for its users, from which specs and mockups are derived.
  <!-- ail sdd.from: R222, R226 -->
- **K25** (derived) Story: one need of one user of the product, which an issue can contain.
  <!-- ail sdd.from: R226 -->
- **K26** (derived) Checkpoint: the record of work on a feature that `/cyber-sdd:sdd save` writes and `/cyber-sdd:sdd resume` continues from.
  <!-- ail sdd.from: session -->
- **K27** (derived) Truss: [cyber-truss](https://github.com/cyberuni/cyber-truss), the model of sets, workflows, and controllers that SDD instantiates, with its engine and contracts.
  <!-- ail sdd.from: adr-0037 -->
- **K28** (derived) Up: from a set toward the sets it is derived from, as from `{code, agent}` to
  `{spec}`, and from `{spec}` to `{mockups}` or `{PRD}`. A change moves up when it reaches such a set.
  <!-- ail sdd.from: R222, R268, K24 -->
- **K29** (derived) Feature: a capability of the product with one feature spec and its implementation, which the Council creates, changes, deprecates, or deletes.
  <!-- ail sdd.from: R190, UC1..UC5 -->
- **K30** (derived)
  Verdict: the recorded result of a check. A criterion's verdict is `holds`, `strained` (K18), `flaky` (R172),
  `unevaluated`, or `known-failing`, as `src/verdicts/check.spec.md` defines them, or `known-issue` (R173) or
  `declined` (R177), which only the Council sets; a piece's is the impl-judge's pass or fail (R253). Which verdicts
  pass a gate is K9's.
  <!-- ail sdd.from: K9, K18, R172, R173, R177, R253, check -->
- **K31** (derived) Oracle: the cold reviewer that holds two seats, at the workflow (every feature a change touched, against what the product is for) and in a controller (need, R303), by the instructions `cyber-sdd.oracle`; it writes no verdict.
  <!-- ail sdd.from: R105, R117, R248, R303; sdd.decided-by: cyber-sdd#304 {Q31, O77} -->
- **K32** (accepted) Accepted: the Council only said ok to a proposal, however many statements it covered.
  <!-- ail sdd.decided-by: cyber-sdd#388 {Q57, O120} -->
- **K33** (accepted) Borrowed: the statement comes from outside the project, such as a vendor's documentation or a standard, and names that source in `from`. It does not give way just because the project does otherwise: an agent checks the source first, and when it still holds, reports the difference.
  <!-- ail sdd.decided-by: cyber-sdd#388 {Q57, O120}, Council 2026-12-28 -->
- **K34** (approved) Project spec: the root, `.agents/spec/README.md`: the project's goals, shared terms, and rules that cut across features.
  <!-- ail sdd.decided-by: cyber-sdd#414 -->
- **K35** (approved) Feature spec: one folder under the project spec: one capability.
  <!-- ail sdd.decided-by: cyber-sdd#414 -->
- **K36** (approved) Spec, on its own: a project or a feature spec, for a rule that covers both.
  <!-- ail sdd.decided-by: cyber-sdd#414 -->
- **K37** (approved) Code spec: the spec beside a piece of code.
  <!-- ail sdd.decided-by: cyber-sdd#414 -->
- **K38** (approved) Direct edit of the code, also called a hand edit: a change of the code of a feature that has a spec, made by anyone outside SDD's workflows, that the spec then follows (UC3). It covers neither starting a feature from its code (UC10) nor code built to try something out while the spec is being written (R232): there the spec decides, and code it does not hold is removed. When the Council asks for the spec to follow such code, it is a direct edit. One agent carries it, in `implement-workflow`. It works out what the edit means and compares that with the spec (R338 to R342). It writes what follows: the statements, through SDD's script; their tests; a new criterion's line in the realization; and the fixes of what the cold reader finds (K39). When the Council answers a question it asked, the answer is carried in the same way, again by one agent. What a question is about stays as it is until the answer: the statement, what is taken from it, its test, and that code. The rest goes on. An edit that makes the code crash, or breaks the build or a check that is not a test, stops, and the Council is told (architecture R7).
  <!-- ail sdd.from: UC3; sdd.decided-by: Council 2026-12-27 {Q180, O400, Q178, O396} -->
- **K39** (approved) How a direct edit of the code (K38) is checked: with no readiness check, no gate, and no review by a judge, the Architect, or the Oracle. Two things check it instead: the project's tests, and one cold reader, an agent that wrote none of it. The cold reader looks once at the edit and at what was written for it. After a fix, it is asked only whether what it found is gone. No verdict is written. The change is complete when it is committed, the tests pass, the cold reader has looked, and no question on it is open, other than one the Council keeps open. The final report says that no verdict was written and, when the change is not complete, says so and why. Every other statement holds for a direct edit too, except where it says something else of where a change goes, who reads or writes a set, how a change is checked, or which verdicts are reported. There K38 and this one hold, unless that statement itself names a direct edit or a hand edit of the code.
  <!-- ail sdd.from: K38; sdd.decided-by: Council 2026-12-27 {Q180, O400} -->

## Goals

Each spec file numbers its own IDs. G11 and G13 to G16 are this spec's own; G1 to G8 moved from implement; G9 and G10
stay in [implement](implement/README.md), and G12 is [sdd](sdd/README.md)'s.

- **G11** (approved) the Council states a change in its own words, without naming which statement or
  level it touches, and each part of it reaches the level it belongs to.
  <!-- ail -->

Moved from [implement](implement/README.md) with the plugin's use cases (Q226 O346), ordered by a feature's lifecycle,
then by review:

- **G1** (decided) The Council creates a feature by stating its intent, and gets a spec and an implementation that
  realize it.
  <!-- ail sdd.serves: A1 -->
- **G2** (decided) The Council changes a feature by editing any statement in its spec, and the implementation
  follows.
  <!-- ail sdd.serves: A1 -->
- **G3** (decided) The Council changes a feature by editing its implementation, and the spec follows.
  <!-- ail sdd.serves: A1 -->
- **G4** (assumed) The Council deprecates a feature: it keeps working, is marked as going, and names what replaces
  it.
  <!-- ail sdd.serves: A1 -->
- **G5** (decided) The Council deletes a feature, and its spec, implementation, and tests go with it.
  <!-- ail sdd.serves: A1 -->
- **G6** (accepted) The Council judges a result by its criteria, as behavior seen from outside, against what it wanted, without reading the middle.
  <!-- ail sdd.decided-by: cyber-sdd#347 O73; sdd.serves: A1 -->
- **G7** (approved) The Council is asked only what an agent may not decide: a conflict with a settled statement, a
  choice of scope, such as which feature a change belongs to or how many features an intent is, or an intent the
  Council has not stated, such as a purpose or goal derived from code.
  <!-- ail sdd.serves: A1 -->
- **G8** (decided) A reader of any statement can tell whether the Council settled it.
  <!-- ail sdd.serves: A1, A4 -->
- **G13** (derived) The Council has work graded by a cold reader against the
  same bar it was built with, so a piece cannot pass while failing its own check.
  <!-- ail sdd.from: R245..R253; sdd.decided-by: cyber-sdd#268; sdd.serves: A1 -->
- **G14** (approved) A repository maintainer fits the plugin to the repository by its
  settings and references, and every verdict is decided as it would be without the repository's customization.
  <!-- ail sdd.from: R220, R224, R239; sdd.decided-by: Council 2026-12-13 {Q14, O32}; sdd.serves: A5 -->
- **G15** (approved) A person who follows the work on the project's tracker sees where it
  stands, and is handed each change the plugin cannot write.
  <!-- ail sdd.from: R226, R257; sdd.decided-by: Council 2026-12-13 {Q14, O32}; sdd.serves: A6 -->
- **G16** (approved) A plugin developer tests a workflow apart from its controllers, and a
  workflow called the wrong way fails the repository's verify.
  <!-- ail sdd.from: R213, R223, R244; sdd.decided-by: Council 2026-12-13 O38; sdd.serves: A7 -->

## Non-goals

Moved from [implement](implement/README.md) with the plugin's use cases (Q226 O346).

- **N1** (decided) Catching implementation bugs through derived statements. Derived statements summarize behavior for
  the Council's review; tests catch bugs.
  <!-- ail -->
- **N2** (decided) Deciding which features the product has. That is `steer`.
  <!-- ail -->
- **N3** (decided) Improving the architecture beyond what a change needs. That is `hone`.
  <!-- ail -->
- **N5** (decided) Renumbering statement IDs. That is the tidy step of `steer`.
  <!-- ail -->
- **N6** (decided) Improving the process itself. That is `repobuddy:retro`.
  <!-- ail -->
- **N7** (decided) Publishing a change for review, such as opening a pull request. That is outside SDD.
  <!-- ail -->
- **N8** (decided) Opting the plugin's skills into the annotation language (R199); the form covers spec files only. That is
  [cyber-sdd#297](https://github.com/cyberuni/cyber-sdd/issues/297).
  <!-- ail sdd.decided-by: cyber-sdd#289 {Q68, O188, Q63, O176} -->
- **N9** (decided) Migrating a spec written in an old form: no command rewrites one, and each refusal gives the current form to write (R283, R299).
  <!-- ail sdd.decided-by: cyber-sdd#289 {Q115, O290, J317, J350, Q124, O313}, Council 2026-12-24, cyber-sdd#340, Council 2026-12-26, cyber-sdd#419 -->

## Actors

Moved from [implement](implement/README.md) with the plugin's use cases (Q226 O346); A2 and A3 stay there.

- **A1** (decided) the Council, who owns the project's intent.
  <!-- ail -->
- **A4** (assumed) a later agent on the project, who never invokes this capability but acts on its statements.
  <!-- ail -->
- **A5** (approved) a repository maintainer, who installs the plugin and customizes or extends it
  in a repository.
  <!-- ail sdd.from: R220, R224; sdd.decided-by: Council 2026-12-13 {Q14, O32} -->
- **A6** (decided) a person on the team who follows the work on the project's tracker. A6 does not run the plugin's main work, such as creating or changing a feature through `/cyber-sdd:sdd`, but interacts with the plugin to get the tracking information.
  <!-- ail sdd.from: R226, R257; sdd.decided-by: Council 2026-12-13 {Q14, O32} -->
- **A7** (approved) a plugin developer, who changes the plugin's workflows and controllers and
  tests them in the plugin's repository.
  <!-- ail sdd.from: R213, R223, R244; sdd.decided-by: Council 2026-12-13 O38 -->

## Use cases

(decided) Moved from [implement](implement/README.md) with their states, IDs, and history, as the plugin's use cases, realized
by the composition of `sdd`, `spec-controller`, `implement-workflow`, and `code-controller`. In a
moved statement, "the parent" and [SDD](README.md) read as this spec, and "this workflow" as the plugin.
<!-- ail sdd.decided-by: Council 2026-12-09 {Q226, O346} -->

### **UC1** — Create a feature (A1)
<!-- ail -->

(approved)

- Trigger (approved) the Council asks for a new feature and states its intent in prose.
  <!-- ail sdd.serves: G1 -->
- Entry points (approved) skill: `/cyber-sdd:sdd <prompt>` (primary), a request to add a feature.
  <!-- ail sdd.from: R227 -->
- Inputs (approved) the Council's intent; the project's existing specs and implementation.
  <!-- ail sdd.serves: G1 -->
- Success (approved) the feature is complete: a complete change holds its spec and its implementation,
  and the Council has the purpose, the goals, and the result to judge. The result names each unsettled statement it
  rests on.
  <!-- ail sdd.serves: G1, G6 -->
- Extensions:
  - **UC1.1** (approved) the intent overlaps an existing feature. The Council is asked whether to update that feature or
    create a new one.
    <!-- ail -->
  - **UC1.2** (approved) the intent conflicts with a settled statement of another feature. The conflict goes to the
    Council.
    <!-- ail sdd.serves: G7 -->
  - **UC1.3** (approved) the intent is too vague to state a single purpose. The Council is asked to narrow it, or to
    split it into several features.
    <!-- ail -->
  - **UC1.4** (approved) a gate fails. The agent revises unsettled statements
    or the implementation until it passes; a fix that needs a settled statement changed goes to the Council. An unsettled
    statement is revised after a failed verdict only with evidence that the statement, not the code, was wrong; each
    such revision is recorded and listed in the hand-off. Without that evidence the fix goes to the code, or to the
    Council.
    <!-- ail sdd.decided-by: Council 2026-11-30 F26; sdd.serves: G7 -->
  - **UC1.5** (decided) the result misses the Council's need. Most often the Council restates or clarifies what it
    wants, and its words are placed as the parent's R1 says and run as an update (G2). Otherwise, or as well, the
    Council reads the middle to find what went wrong, and approves or edits statements there. When the criteria
    passed and the result still missed, the defect is in the spec: the repair goes to the intent or the criteria, not
    to the implementation alone.
    <!-- ail sdd.serves: G6 -->
  - **UC1.7** (decided) a gate cannot pass after repeated revision. Once the
    revisions reach R78's cap for a test failure, R258's for a judge finding, or R275's for any other failure, the
    failure goes to the Council with the failing lines.
    <!-- ail sdd.decided-by: Council 2026-12-14 {Q26, O67} -->
  - **UC1.8** (approved) a criterion was already failing
    before the change, and the change did not cause it. It is reported, and it does not block the gate.
    <!-- ail sdd.decided-by: Council 2026-12-08 {Q171, O199} -->

### **UC2** — Update a feature by editing a statement (A1)

<!-- ail sdd.from: G2, G6 -->

(derived)

- Trigger (derived) the Council edits, adds, removes, or approves a statement in the feature's spec, or
  states in prose a change to one.
  <!-- ail sdd.from: G2 -->
- Entry points (decided) skill: `/cyber-sdd:sdd <prompt>` (primary), a request to change a feature or an edit of its spec.
  <!-- ail sdd.from: R227 -->
- Inputs (derived) the Council's edit; the feature's spec and implementation; the project's other specs.
  <!-- ail sdd.from: G2 -->
- Success (derived) a complete change holds the edit. Each statement the Council edited is approved,
  each unsettled statement derived from one is revised to agree with it (a settled one goes to the Council, as in
  UC2.1), the implementation follows, and the Council has the
  statements it edited and the result to judge.
  <!-- ail sdd.from: G2, G6 -->
- Extensions:
  - **UC2.1** (derived) the edit conflicts with another settled statement of the same feature. The conflict
    goes to the Council before the edit is checked against other features.
    <!-- ail sdd.from: G7 -->
  - **UC2.2** (derived) the edit conflicts with a settled statement of another feature. The conflict goes to
    the Council.
    <!-- ail sdd.from: G7 -->
  - **UC2.3** (derived) the edit conflicts with an unsettled statement. The agent revises that statement and
    records that it overrode it.
    <!-- ail sdd.from: K7 -->
  - **UC2.4** (approved) the
    edit is a conservative change (K11), such as a rewording or a split. The spec changes and is ready (K14); the
    implementation does not change.
    <!-- ail -->
  - **UC2.5** (assumed) the edit changes the purpose so far that it no longer describes this feature. The Council is
    asked whether to update this feature or create a new one (UC1).
    <!-- ail -->
  - **UC2.6** (derived) a gate fails. As in UC1.4.
    <!-- ail sdd.from: UC1.4 -->
  - **UC2.7** (assumed) the named feature does not exist. The Council is told, and nothing changes.
    <!-- ail -->

### **UC3** — Update a feature by editing its implementation (A1)

<!-- ail sdd.from: G3, G6, G8 -->

(derived)

- Trigger (derived) the Council has edited the feature's implementation and asks for the spec to follow.
  <!-- ail sdd.from: G3 -->
- Entry points (approved) skill: `/cyber-sdd:sdd <prompt>` (primary), the same entry as UC2.
  <!-- ail sdd.from: R227 -->
- Inputs (derived) the edited implementation; the statements last derived from it; the feature's spec.
  <!-- ail sdd.from: G3 -->
- Success (derived) a complete change holds the edit. Each statement newly derived from the edit is
  reconciled with the spec, and the Council has the statements that changed and the result to judge.
  <!-- ail sdd.from: G3, G6, G8 -->
- Extensions:
  - **UC3.1** (derived) a statement derived from the edit conflicts with a settled statement. The conflict
    goes to the Council, which keeps the edit and approves the new statement, or keeps the settled statement and the
    edit is undone.
    <!-- ail sdd.from: G7 -->
  - **UC3.2** (decided) the edit induces a changed purpose or goal. It goes to the Council for approval, and until the answer the purpose or goal stays as it is.
    <!-- ail sdd.decided-by: Council 2026-12-27 {Q180, O400} -->
  - **UC3.3** (approved) the edit is a conservative change (K11), such as a refactor. No settled statement changes, and only the checks of K39 run.
    <!-- ail sdd.decided-by: Council 2026-12-27 {Q180, O400} -->
  - **UC3.4** (derived) the edit conflicts only with unsettled statements. Each conflict is settled as R180 says, and as R338 to R341 say for what is derived from a change of the code, and the agent records each statement it changed.
    <!-- ail sdd.from: K7, R180; sdd.decided-by: Council 2026-12-26 {Q127, O292, Q128, D7, O301} -->
  - **UC3.5** (decided) the Council also edited statements in the same change. Both run as in UC2 and UC3 in
    parallel, and meet in one reconciled state.
    <!-- ail -->
  - **UC3.6** (assumed) the named feature does not exist. The Council is told, and nothing changes.
    <!-- ail -->
  - **UC3.7** (assumed) the edit induces no statement. The Council is told, and the spec does not change.
    <!-- ail -->
  - **UC3.8** (assumed) the feature has no spec yet. The first statements derived from its code become its spec, and its
    purpose and goals go to the Council as in UC3.2.
    <!-- ail -->
  - **UC3.9** (assumed) the Council does not approve the changed purpose or goal of UC3.2. The edit is
    kept with the purpose or goal the Council approves, or the edit is undone.
    <!-- ail sdd.from: UC3.1 -->

### **UC4** — Deprecate a feature (A1)

<!-- ail sdd.from: G4, G8, deprecate -->

(derived)

- Trigger (derived) the Council asks to deprecate a feature, naming what replaces it, if anything.
  <!-- ail sdd.from: G4 -->
- Entry points (decided) skill: `/cyber-sdd:sdd <prompt>` (primary), a request to deprecate a feature.
  <!-- ail sdd.from: R227 -->
- Inputs (derived) the feature; its replacement, if any; the project's other specs.
  <!-- ail sdd.from: G4 -->
- Success (derived) a
  complete change in which the feature still works, its spec is marked deprecated and names its replacement, and a
  later agent (A4) reading the spec can tell it is going.
  <!-- ail sdd.from: G4, G8, deprecate -->
- Extensions:
  - **UC4.1** (assumed) the named replacement does not exist. The Council is asked whether to create it first (UC1)
    or deprecate without it.
    <!-- ail -->
  - **UC4.2** (assumed) other features depend on it. The Council is shown which, and the deprecation goes ahead.
    <!-- ail -->
  - **UC4.3** (assumed) the feature is already deprecated. The Council is told, and nothing changes unless it names a
    different replacement.
    <!-- ail -->
  - **UC4.4** (assumed) the named feature does not exist. The Council is told, and nothing changes.
    <!-- ail -->

### **UC5** — Delete a feature (A1)

<!-- ail sdd.from: G5 -->

(derived)

- Trigger (derived) the Council asks to delete a feature.
  <!-- ail sdd.from: G5 -->
- Entry points (decided) skill: `/cyber-sdd:sdd <prompt>` (primary), a request to delete or remove a feature.
  <!-- ail sdd.from: R227 -->
- Inputs (derived) the feature; the project's other specs and implementation.
  <!-- ail sdd.from: G5 -->
- Success (derived) a complete change in which the feature's spec, implementation, and tests are gone, and
  no other spec or implementation refers to them.
  <!-- ail sdd.from: G5 -->
- Extensions:
  - **UC5.1** (derived) a settled statement of another feature depends on it. The conflict goes to the
    Council.
    <!-- ail sdd.from: G7 -->
  - **UC5.2** (assumed) an unsettled statement or an implementation of another feature depends on it. The agent
    revises it, records that it did, and it is reconciled as in UC3.
    <!-- ail -->
  - **UC5.3** (approved) the feature was not deprecated first. The Council is warned, and the deletion goes ahead.
    <!-- ail -->
  - **UC5.4** (assumed) part of its implementation is shared with another feature. Only the part no other feature
    uses is removed.
    <!-- ail -->
  - **UC5.5** (assumed) the named feature does not exist. The Council is told, and nothing changes.
    <!-- ail -->

UC6 and UC7 (save and resume) moved to [session](session/README.md), with their criteria R41 to R52.

### **UC9** — Start a feature from its spec (A1)
<!-- ail -->

(assumed)

- Trigger (decided) the Council starts a new feature from
  the spec.
  <!-- ail sdd.decided-by: Council 2026-11-29 -->
- Entry points (decided) skill: `/cyber-sdd:sdd <prompt>` (primary), a request to write or review the spec.
  <!-- ail sdd.from: R227; sdd.decided-by: Council 2026-12-08 {Q177, O211} -->
- Inputs (assumed) the spec the Council wrote or asked for, and the project's existing specs.
  <!-- ail -->
- Success (decided) once the
  spec is ready (K14), the implementation follows as in the implement workflow, which picks the spec up only after it
  is ready (`skills/sdd/sdd.spec.md` E117).
  <!-- ail sdd.from: R231, R238; sdd.decided-by: Council 2026-11-29 -->
- Extensions (assumed) none, because UC9 is UC1 entered at the spec: each path from its trigger that misses
  the goal is one of UC1's extensions (UC1.1 to UC1.5, UC1.7, UC1.8), and a spec that is not ready stays in its set (R231).
  <!-- ail -->

### **UC10** — Start a feature from its implementation (A1)
<!-- ail -->

(assumed)

- Trigger (decided) the Council starts a new feature from
  the implementation.
  <!-- ail sdd.decided-by: Council 2026-11-29 -->
- Entry points (decided) skill: `/cyber-sdd:sdd <prompt>` (primary), a request to start the feature from its code.
  <!-- ail sdd.from: R227; sdd.decided-by: Council 2026-12-08 {Q177, O211} -->
- Inputs (assumed) the implementation, and the project's existing specs.
  <!-- ail -->
- Success (decided) the purpose and goals are derived from the implementation and go to the Council for approval before the spec's readiness check (K14); the feature ends with its feature spec, a code spec for each piece of its code, and the realization that links them, with no code changed; the Council's review of the result covers them too.
  <!-- ail sdd.decided-by: Council 2026-11-29, Council 2026-12-22 {Q11, O10} -->
- Extensions (assumed) none, because UC10 is UC3 for a feature with no spec (UC3.8): each path from its
  trigger that misses the goal is one of UC3's extensions (UC3.1 to UC3.9), then UC1's once the derived spec is
  written.
  <!-- ail -->

### **UC14** — Have work graded by a cold reader (A1)

<!-- ail sdd.from: UC9, UC10, G13; sdd.decided-by: cyber-sdd#268, cyber-sdd#289 {Q111, O279, Q119, O298, J290, J291} -->

(derived)

- Trigger (derived) a spec or a piece of the implementation is written and not yet graded.
  <!-- ail sdd.decided-by: cyber-sdd#268; sdd.serves: G13 -->
- Entry points (derived) skill: `/cyber-sdd:sdd <prompt>` (primary), a request to review the spec or to implement it; the grading runs inside the spec's readiness check (K14) and the implementation gate (K9).
  <!-- ail sdd.from: UC9, UC10 -->
- Inputs (derived) the spec or the changed pieces, and the bar they were built against (K17).
  <!-- ail sdd.from: G13; sdd.decided-by: cyber-sdd#268, cyber-sdd#289 {Q111, O279, Q119, O298, J290} -->
- Success (derived) a judge (K16) that did not write the work has graded it
  against the bar its producer (K15) built against; a finding that counts blocks the gate (R246) or the spec's
  readiness (R247), and the work passes when a round of the judge returns none.
  <!-- ail sdd.from: G13; sdd.decided-by: cyber-sdd#268, cyber-sdd#289 {Q111, O279, Q119, O298, J290, J291}; sdd.serves: G13 -->
- Extensions (derived):
  - **UC14.2** (derived) a round of the judge returns findings that count: the producer remediates by R251's rules. At a gate, a finding it cannot clear within R258's cap goes to the Council, and so does what a spec's review leaves to answer when no more of its rounds may fail, as R309 and R345 say.
    <!-- ail sdd.from: G13, R309, R345; sdd.decided-by: cyber-sdd#268, cyber-sdd#289 {Q111, O279, Q119, O298, J290} -->
  - **UC14.3** (derived) the Council accepts a departure from a check: it is written as a decided statement and the judge does not
    fail it (R250, R252).
    <!-- ail sdd.from: G13; sdd.decided-by: cyber-sdd#268, cyber-sdd#289 {Q111, O279, Q119, O298, J290} -->
  - **UC14.4** (decided) no subagent can be started for the judge: no judged pass is
    recorded and the Council is told (R278).
    <!-- ail sdd.decided-by: Council 2026-12-14 {Q27, O77} -->
  <!-- ail sdd.from: G13; sdd.decided-by: cyber-sdd#268, cyber-sdd#289 {Q111, O279, Q119, O298, J290}; sdd.serves: G13 -->

### **UC15** — Customize or extend the plugin (A5)
<!-- ail -->

(approved)

- Trigger (approved) a repository maintainer changes how the plugin builds, calls, or
  delegates its parts in the repository.
  <!-- ail sdd.from: R224, R239; sdd.decided-by: Council 2026-12-13 {Q14, O32}; sdd.serves: G14 -->
- Entry points (approved) skill: `/config-sdd` (primary), a change of a setting or a reference;
  the `reference` skill's customize, for a repository's copy of a method reference.
  <!-- ail sdd.from: R175, R224; sdd.decided-by: Council 2026-12-13 {Q14, O32} -->
- Inputs (approved) the plugin's settings and references, and the repository's and the user's copies
  of them.
  <!-- ail sdd.from: R175, R239; sdd.decided-by: Council 2026-12-13 {Q14, O32} -->
- Success (approved) the plugin builds each kind of artifact by the method
  the maintainer's reference names, calls and delegates to its controllers as the settings say, and decides every
  verdict as it would without the repository's customization.
  <!-- ail sdd.from: R220, R224, R243, R239..R241; sdd.decided-by: Council 2026-12-13 {Q14, O32}; sdd.serves: G14 -->
- Extensions (approved):
  - **UC15.1** (approved) a value is set in more than one layer: the first layer that sets it answers (R175).
    <!-- ail sdd.decided-by: Council 2026-12-13 {Q14, O32} -->
  - **UC15.2** (approved) an override of a method reference would change how checks run or which tests a criterion selects: it
    does not change them (R224, R239).
    <!-- ail sdd.decided-by: Council 2026-12-13 {Q14, O32} -->
  - **UC15.5** (derived) a layer of a reference cannot be read, such as the repository's copy of `cyber-sdd.controllers` or of a builder reference: it is passed over, as a bad layer is in UC15.7, and the next layer that loads answers, the bundled default last (R259).
    <!-- ail sdd.from: R259 -->
  - **UC15.6** (assumed) `cyber-sdd.controllers` or `cyber-sdd.workflows` names a skill that is not installed: for a controller, the workflow calls none of its controllers and records no verdict; for a workflow, that workflow does not run, no other runs in its place, and the other workflows of the request still run. The Council is told which name did not resolve (R260).
    <!-- ail -->
  - **UC15.7** (derived) a `flakyReruns` value is outside R172's bound, or a `specReviewRounds` value is outside R344's: setting it writes nothing and returns the reason, and a layer whose file holds it is passed over, so the next layer that sets a valid value answers (R261).
    <!-- ail sdd.from: config#{UC1, UC2.1}, R344 -->
  <!-- ail sdd.decided-by: Council 2026-12-13 {Q14, O32}; sdd.serves: G14 -->

### **UC16** — Follow the work from the tracker (A6)
<!-- ail -->

(decided)

- Trigger (approved) a change is under way on work a persisted set, such as an issue or
  an epic, holds, or a change reaches a set no workflow owns.
  <!-- ail sdd.from: R226, R257; sdd.decided-by: Council 2026-12-13 {Q14, O32}; sdd.serves: G15 -->
- Entry points (decided) the project's tracker (primary): the issue or epic that holds the work, which the plugin updates (R226); skill: `/cyber-sdd:sdd <prompt>`, a question about where a feature's work stands, such as whether its spec is ready. A6 does not run the plugin's main work, such as creating or changing a feature.
  <!-- ail sdd.from: R226; sdd.decided-by: Council 2026-12-13 {Q14, O32} -->
- Inputs (approved) the persisted sets the change touches, the issue or
  epic that holds the work (R277) among them.
  <!-- ail sdd.from: R226; sdd.decided-by: Council 2026-12-13 {Q14, O32}, Council 2026-12-14 {Q28, O72} -->
- Success (approved) A6 sees the work's state at each transition a reader acts on, and is
  handed, as an obligation, each change that reaches a set the plugin cannot write.
  <!-- ail sdd.from: R226, R257; sdd.decided-by: Council 2026-12-13 {Q14, O32}; sdd.serves: G15 -->
- Extensions (approved):
  - **UC16.1** (approved) the change reaches a set no workflow owns, such as the PRD or the documentation: it is raised as an
    obligation to a person and is not written (R225, R242, R257).
    <!-- ail sdd.decided-by: Council 2026-12-13 {Q14, O32} -->
  - **UC16.2** (approved) the change moves up (K28) between transitions: it is written, or raised as an obligation, without
    waiting for a transition (R268).
    <!-- ail sdd.decided-by: Council 2026-12-13 {Q14, O32} -->
  - **UC16.3** (assumed) a tracker write is refused, or the tracker cannot be reached: the work goes on, and the hand-off
    names each write not made, an obligation among them (R262).
    <!-- ail -->
  - **UC16.4** (derived) no issue or epic holds the work, since the Council named none and no pull request of
    the change links one: no tracker write is made, and the hand-off says so (R277).
    <!-- ail sdd.from: R277 -->
  <!-- ail sdd.decided-by: Council 2026-12-13 {Q14, O32}; sdd.serves: G15 -->

### **UC17** — Test a workflow of the plugin (A7)
<!-- ail -->

(approved)

- Trigger (approved) a plugin developer changes a workflow or a controller's operations
  (R223) and tests the workflow.
  <!-- ail sdd.from: R213, R223, R244; sdd.decided-by: Council 2026-12-13 O38; sdd.serves: G16 -->
- Entry points (approved) the eval run of the workflow's skill (primary); the plugin repository's
  verify.
  <!-- ail sdd.from: R213, R223; sdd.decided-by: Council 2026-12-13 O38 -->
- Inputs (approved) the workflow's eval cases, with the controllers replaced by stubs, and the
  plugin's skills.
  <!-- ail sdd.from: R213, R244; sdd.decided-by: Council 2026-12-13 O38 -->
- Success (approved) the workflow's evals test its calls and its handling of the replies
  without testing the controllers again, and the repository's verify passes only when no skill or spec of the plugin
  addresses a controller's operation to a workflow (R223).
  <!-- ail sdd.from: R213, R223, R244; sdd.decided-by: Council 2026-12-13 O38; sdd.serves: G16 -->
- Extensions (approved):
  - **UC17.1** (approved) an eval case of a workflow replaces the controllers with stubs: it checks only which calls the workflow
    makes and in what order (R213, R244).
    <!-- ail sdd.decided-by: Council 2026-12-13 O38 -->
  - **UC17.2** (approved) a skill or spec of the plugin addresses a controller's operation to a workflow: the repository's verify
    fails (R223).
    <!-- ail sdd.decided-by: Council 2026-12-13 O38 -->
  <!-- ail sdd.decided-by: Council 2026-12-13 O38; sdd.serves: G16 -->

## Criteria

### UC*

Every child that takes the Council's words meets these.

Moved from [implement](implement/README.md) unchanged, with their states and IDs, because they hold for every child. A
statement that names a use case (`UC*`) means a use case of the child it is applied to.

- **R346** (derived) The annotation also takes the key `from`, which the instruction language of cyber-agentkit owns. It holds what `sdd.from` holds (R287): every rule about what `sdd.from` holds applies to it, an annotation with both keys reads as one list, and a command that writes a source writes `from`. `sdd.from` is still read, and `sdd.decided-by` stays a list of its own.
  <!-- ail from: cyber-sdd#405; sdd.serves: R199 -->

#### Placing the Council's words

- **R1** (accepted) each part of the Council's words is placed by what it is:

  | The words are | Placed as | State |
  | --- | --- | --- |
  | a goal | the purpose or a goal | decided, or tentative when hedged |
  | a done check | a criterion | decided, or tentative when hedged |
  | the proof of a done check | how that criterion is verified | decided, or tentative when hedged |
  | a constraint | a non-goal or a criterion | decided, or tentative when hedged |
  | what the Council knows or thinks is the cause | a `W` statement under the spec's Causes section, citing the statements it explains; not a criterion | tentative |
  | a method | the implementation | tentative |

  When the words could be either intent or a statement of the middle or a criterion, they are placed as intent.

  A method the Council names is a constraint when doing it differently would change what the user sees. It is placed
  as a criterion, decided, or tentative when hedged. Any other method is placed in the implementation, in the
  realization or a piece's spec (R190), tentative. "Use the date of each branch's last commit" is a decided
  criterion.
  <!-- ail sdd.from: G11; sdd.decided-by: Council 2026-12-03 {Q131, O170}, Council 2026-12-10 O409, Council 2026-12-25 -->
- **R2** (tentative) a question from the Council starts an exchange with the Council to find the
  answer. The statements and the implementation the question is about change only from the Council's answer, placed by
  R1.
  <!-- ail sdd.from: G11 -->
- **R3** (approved) each statement placed from the Council's words cites where those words are, such as a commit or file in its `from`, or an issue or a session record in its `sdd.decided-by` (each a place the words are, so each a source, R287, spec-integrity R501, R502), and its record entry (R292) quotes the words that decided its state, such as "likely" or "must".
  <!-- ail from: G11; sdd.decided-by: cyber-sdd#289 {Q89, O222}, Council 2026-12-28 -->
- **R4** (approved) placing a part starts the reconcile both ways: the levels below it and the implementation
  follow it, and the levels above it are checked against it.
  <!-- ail sdd.from: G11 -->
- **R5** (approved) the result the Council judges lists each criterion placed from the Council's words, with its
  verdict, beside the purpose and the goals.
  <!-- ail sdd.from: G11 -->
- **R53** (derived) a change that conflicts with a settled statement goes to the Council, never
  resolved by an agent alone.
  <!-- ail sdd.from: UC*, G7, K7 -->
- **R55** (derived) every statement of the child's spec has exactly one state.
  <!-- ail sdd.from: UC*, G8, K2 -->
- **R56** (decided) each change an agent makes to an unsettled statement's state, to what it says, or to what it cites is recorded in the statement's record entry (R292, R293), and is made only as K7 allows for that statement's state.
  <!-- ail sdd.from: UC*, K2, K7; sdd.decided-by: cyber-sdd#289 {Q89, O222, Q100, O253}, cyber-sdd#345 {Q23, O44} -->
- **R57** (derived) when the Council judges a result, each tentative statement (K10) it rests on is
  listed for the Council to confirm or change.
  <!-- ail sdd.from: UC*, K10, G6 -->
- **R60** (tentative) A statement keeps its ID through any edit that keeps it
  the same statement by R61's test, even one that flips its verdict, and editing a key term ends no ID of the statements that use it. Through an edit, an ID ends
  only when the statement no longer passes that test, and then the edit is a new statement with a new ID; a statement that no longer holds is removed as R282 says.
  <!-- ail sdd.from: UC2, G2; sdd.decided-by: cyber-sdd#289 {Q125, O315, J356, J369} -->
- **R300** (decided) When a criterion's text changes, each check of it, a test or an eval case, is compared with the new text, and either the check is updated or why it still fits is said. Until that is noted, the criterion is not recorded as holding, even when its old checks pass.
  <!-- ail sdd.from: R60, UC2, G2; sdd.decided-by: cyber-sdd#289 J369, cyber-sdd#314 {Q26, O28} -->
- **R61** (approved) A statement stays the same one while a reader would check it against the same thing: a criterion,
  while it names the same observable outcome for the same use case; a goal, a use case, or an extension, while it names
  the same result for the same actor; a key term or a non-goal, while it names or excludes the same thing.
  When an agent cannot tell whether its edit keeps a statement the same, it treats the edit as a conflict and asks the
  Council.
  <!-- ail sdd.from: UC2, G2, G7 -->
- **R62** (approved) The Council's words are read for how firm they are,
  and each part takes the state R1's table gives it; words with no lean, such as "not sure", give an open question,
  not a statement.
  <!-- ail sdd.from: UC*, G8, G11; sdd.decided-by: Council 2026-12-03 {Q131, O170} -->
- **R67** (approved) A conflict that goes to the Council names only the smallest set of statements that conflict.
  <!-- ail sdd.from: UC*, G7 -->
- **R179** (decided) When two tentative statements conflict and nothing
  carries evidence that either is wrong, neither changes; the conflict is written under the spec's Open questions and
  the spec is not ready until the Council answers.
  <!-- ail sdd.decided-by: Council 2026-12-01 Q108; sdd.serves: R67 -->
- **R180** (accepted) When two derived statements conflict, two borrowed ones, or two assumed ones, the older one is changed and the newer one wins; for derived statements this is K5's newer derivation. It does not govern two tentative statements: K7 and R179 do. What is derived from a change of the code is settled against a tentative statement by R338 to R341. Otherwise, when two unsettled statements of different states conflict, the one K7 lets an agent override more freely yields; where neither may override the other, the conflict goes under Open questions, as R179 says.
  <!-- ail sdd.from: UC2.3, UC3.4, K5, K7; sdd.decided-by: Council 2026-12-01 F36, Council 2026-12-03 {Q152, O164}, Council 2026-12-14 {Q18, O47}, cyber-sdd#388 {Q57, O120}, Council 2026-12-26 {Q127, O292, Q128, D7, O301} -->
- **R187** (decided) A goal placed by R1 whose words alone let a reader decide whether a result meets it is a criterion
  as it stands: it gets a verdict as any criterion does, and the gate reads it (K9). A goal whose words do not decide
  that gets no verdict of its own; it is met through the criteria derived from it through the use cases and the
  decision graph.
  <!-- ail sdd.from: UC*, G11; sdd.decided-by: Council 2026-12-01 Q126, Council 2026-12-13 {Q13, O28}; sdd.serves: R1 -->
- **R199** (decided) Every statement other than a use case is a list line `- **<ID>** (<state>) <text>`, the ID in bold, followed by its `ail` annotation on a line of its own, indented to the item's text, `<!-- ail <key>: <value>; ... -->`; the bold leading label declares the item (spec-integrity R546), and the annotation is part of the statement. A line that carries a state and no ID, such as a use-case field bullet (`- Trigger (approved) ...`) or a spec's outcome line, is not a statement (K1), yet it carries its state and its provenance in the same form, with an annotation. Such a line's state follows its field name, as in a field bullet, or opens it when it has none, as `(approved) <text>` for an outcome line or a prose paragraph, whose annotation follows its last line, at the margin under a paragraph. A use case is a statement (K1): its heading carries its ID, `### **UC<n>** — <title> (<actor IDs>)`, with its annotation under the heading, after one blank line, its state the same way, `(<state>)` alone on its own line after the annotation with a blank line after it, never in the heading, so that a change of state leaves the heading and its link, and its record entry is `## UC<n>` (R292); the use-case heading check (V4) of a spec reads this form. A code spec's use case is a statement the same way, written in this form, its upward links in its annotation's `sdd.serves` (R286) and its state R305's. The line carries its ID, its state, and its text; what the annotation and the record carry is R280's and R292's (R279 to R289, R291 to R295, R299, R301, and R302). A line that breaks the form, an unknown `sdd.` key, an `id` key, and a missing opt-in (R284) each fail the spec's validation. The form is the statement piece's ([`src/spec/statement.spec.md`](../../src/spec/statement.spec.md)). These places are the ones `cyber-agentkit instruction format` writes; an annotation indented under a paragraph, or under a heading with no blank line between, reads the same.
  <!-- ail from: UC*, G8, A4, evidence#F5; sdd.decided-by: Council 2026-12-03 {Q135, D14}, cyber-sdd#289 {Q64, O178, Q65, O189, Q86, O216, Q89, O222, J337, Q117, O303, J347, Q123, O311, J355, J366, Q133, O334, Q74, O203, Q135, O338}, Council 2026-12-20 {CQ4, O68}, cyber-sdd#304 {Q27, Q37, O91}, Council 2026-12-24, cyber-sdd#412 Q95, Council 2026-12-29; sdd.serves: K1, R55 -->
- **R200** (accepted) A reference to a statement is a Markdown link or an ID
  citation, never a word match.
  <!-- ail sdd.from: UC*, G8, A4, evidence#F8; sdd.decided-by: cyber-sdd#289 {Q135, O338, D15}; sdd.serves: R191 -->
- **R279** (accepted) A statement's state is always visible right after its ID, as `(approved)`, `(decided)`, `(accepted)`, `(tentative)`, `(derived)`, `(borrowed)`, or `(assumed)`, and it is in no annotation key (R280 says what the annotation holds). The state is a closed set at a fixed place, read by a fixed rule (K2).
  <!-- ail from: UC*, G8, A4; sdd.decided-by: cyber-sdd#289 {Q65, O189, Q118, O301, Q125, O315, J375}, cyber-sdd#388 {Q57, O120}, Council 2026-12-29; sdd.serves: R199, K2 -->
- **R280** (decided) Only provenance moves out of the line, into its annotation: the sources to `from`, the decisions to `sdd.decided-by`, the upward links to `sdd.serves`, the reason to `sdd.why`, and a removal mark to `sdd.removing`. The annotation is the statement's one `ail` comment, read and written through the instruction language's library. It holds the language's keys, and custom keys of the form `<id>.<key>`, such as `sdd.why`. A statement with no source has no `from` key, its `sdd.serves` follows R286, and `sdd.why` is optional on any line, so its annotation holds what those give it, and a line with nothing to hold has `<!-- ail -->`; a derived statement's source is K5's.
  <!-- ail from: UC*, G8, A4; sdd.decided-by: cyber-sdd#289 {Q64, O178, Q89, O222, J350, Q123, O311, J358}, Council 2026-12-20 {CQ4, O68}, cyber-sdd#304 Q27, Council 2026-12-28; sdd.serves: R199, K1 -->
- **R281** (decided) `from` and `sdd.serves` are lists, comma-separated, and `sdd.why` holds one value. A range such as `R245 to R253` and a wildcard such as `UC*` are each one item as written. A reason reads back as written when each of its commas is followed by one space, and a reason whose commas had other spacing reads back with a comma and a space in their place.
  <!-- ail from: UC*, G8, A4; sdd.decided-by: cyber-sdd#289 P25, Council 2026-12-28; sdd.serves: R199 -->
- **R289** (decided) A value never contains a semicolon: one fails the spec's validation ([cyber-agentkit#737](https://github.com/cyber-uni/cyber-agentkit/issues/737)).
  <!-- ail sdd.from: UC*, G8, A4; sdd.decided-by: cyber-sdd#289 {P25, J246, J337, Q124, O313}, Council 2026-12-24, cyber-sdd#340; sdd.serves: R281 -->
- **R282** (accepted) A statement that no longer holds is removed from its spec, with its record entry as R292 says, and its ID is not reused (V3). No statement is kept as retired: a statement marked to be removed (spec-integrity R406, R405) is not retired but still held, with its state, until a second removal completes its removal. A removal with a successor makes each `from`, `sdd.serves`, and `sdd.decided-by` item that cited its ID cite the removed ID's successor instead, the ID it was renumbered to or the one that replaced it. A removal with no successor while anything still cites the statement marks it to be removed instead, and the agent repairs each citer before a second removal completes it (spec-integrity UC21.12, R406, R407); the removal itself drops no citing item. A citing statement's record entry gets a paragraph only when a different statement replaces the removed one, naming both, or when the agent repaired the citation, naming the repair.
  <!-- ail from: UC*, G8, A4; sdd.decided-by: cyber-sdd#289 {Q153, O379, Q145, Q151, O374, Q66, O183, Q104, O263, Q110, O276, J289, Q114, O288, J301, Q116, O292, J341, Q124, O313, Q125, O315, J353, J358, J361, J365, Q318, O571}, cyber-sdd#345 {Q71, O152}, Council 2026-12-25, Council 2026-12-28; sdd.serves: R199, R60, spec-integrity#G20 -->
- **R283** (decided) The tools read a spec only in the form of R199, with no backward compatibility: a spec still in an old form fails its validation (R299). No command rewrites an old spec: it is rewritten from what each refusal says (R299).
  <!-- ail sdd.from: UC*, G8, A4; sdd.decided-by: cyber-sdd#289 {Q67, O185, Q115, O290, J317, J343, Q125, O315, J354, J355, J359, J362, J363, Q120, O304, Q121, O307, Q126, O317, J372, J373, Q116, O292, Q135, O338}, Council 2026-12-24, cyber-sdd#340, Council 2026-12-26, cyber-sdd#419; sdd.serves: R199 -->
- **R299** (derived) The validation of a spec that still holds a statement in an old form names each such line, says that it is in an old form and what is wrong with it, and gives the current form to write. The old forms are sources after the state inside the parenthesis (`- <ID> (<state>, <sources>) <text>`), an ID that is not bold (`- <ID> (<state>) <text>`), and an `id` key in the annotation.
  <!-- ail sdd.from: UC*, G8, A4, statement; sdd.decided-by: cyber-sdd#289 {J329, J338}, Council 2026-12-24, cyber-sdd#340, Council 2026-12-26, cyber-sdd#419; sdd.serves: R283 -->
- **R284** (decided) Each spec file that holds a statement is opted in to the annotation language. A file with front matter is opted in by `metadata.ail: "0.1"` in its front matter. A file without front matter is opted in by `<!-- ail 0.1 -->` before its first heading.
  <!-- ail sdd.from: UC*, G8, A4; sdd.decided-by: cyber-sdd#289 {Q68, O188, Q63, O176, J351, Q133, O334}, Council 2026-12-28; sdd.serves: R199 -->
- **R301** (derived) A spec file that holds a statement and has front matter is not opted in by a `<!-- ail 0.1 -->` comment left in it: only `metadata.ail` opts it in (R284), and the file's missing opt-in fails the validation of the spec, as R199 says.
  <!-- ail sdd.from: R284, UC*, G8, A4; sdd.decided-by: cyber-sdd#289 {F84, F85}, Council 2026-12-28; sdd.serves: R284; sdd.why: a leftover comment matches cyber-agentkit's instruction check, which reads the comment only in a file with no front matter, so sdd never passes a file the AIL tools might skip -->
- **R302** (assumed) A `metadata.ail` opts a spec file in only when its value is the YAML string "0.1" (R284): an unquoted `ail: 0.1` is a number, and any other value does not opt it in, and the file's missing opt-in fails the validation of the spec, as R199 says.
  <!-- ail sdd.from: R284; sdd.decided-by: cyber-sdd#289 F86; sdd.serves: R284; sdd.why: the value rule is the agent's strictness, so that sdd never passes a file the AIL tools might skip -->
- **R285** (decided) A realization's edge lines (`R<n>.<m>`) take the same form as statements: the line carries the ID, the state,
  and the edge, and an annotation under it carries the sources.
  <!-- ail sdd.from: UC*, G8, A4; sdd.decided-by: cyber-sdd#289 {Q69, O192}, cyber-sdd#304 {Q11, O30}; sdd.serves: R199, R195 -->
- **R286** (decided) Links that point up at what a statement exists for go to `sdd.serves`: a criterion's `serves R...`; the bare `A` ID a goal cites; the bare `G` and `A` IDs a spec's use-case field bullets and extension statements cite (`Trigger (approved, G1)`, `UC1.2` citing `G7`); and the project criteria a code spec's use case serves, which are items of the `sdd.serves` of its annotation (R199), through the keys that spec declares, with no visible `serves` field bullet kept. An explicit `from X` is always `from`, which holds origins only, where the statement came from.
  <!-- ail from: UC*, G8, A4; sdd.decided-by: cyber-sdd#289 {Q70, O195}, cyber-sdd#304 {Q37, O91, Q34, O84}, Council 2026-12-28; sdd.serves: R199 -->
- **R287** (decided) `from` holds only the origins a statement cites, where its words came from: the IDs of statements and other spec items, commits, files, URLs, and findings and issues or pull requests that are not decisions; the decisions it rests on, including those that revised or confirmed it, and `Council <date>`, go in `sdd.decided-by`, an issue or pull request through a key the file declares for its repository, not in `from` (spec-integrity G21, R501, R502). Quotes, other dates, history, and free phrases are not in the annotation: they are in the statement's record entry (R292), which holds the whole old parenthesis. That a statement replaces or revises another is history, in its record entry, and the ID of the statement it replaces or revises is not an item of its `from`.
  <!-- ail from: UC*, G8, A4; sdd.decided-by: cyber-sdd#289 {Q71, P24, Q72, O197, Q89, O222, Q96, O243, Q99, O252, J272, Q102, O258, Q103, O261, Q109, O273, Q110, O276, Q113, O285, Q114, O288, J294, J300, Q116, O292, J327, J333, J335, Q125, O315, J364, J374}, cyber-sdd#304 F42, Council 2026-12-20, cyber-sdd#342 {Q35, O52, Q36, O54, Q38}, Council 2026-12-24, cyber-sdd#340, Council 2026-12-28; sdd.serves: R280 -->
- **R295** (decided) Every item of `from` and of `sdd.serves` resolves to what it names: a statement ID (a list identifier, spec-integrity R532) written bare to an item of the citing spec, as spec-integrity R437 says; such an ID qualified by a file to an item there: a key followed by `#`, the key one that the citing file's `implements:` or `imports:` record declares, to that item of the file the key names (spec-integrity R445), or, when the key's entry, in any of the file's records, is a URL, to an item checked by its form alone (spec-integrity R514), or a path followed by `#`, read from the citing file's folder when it begins `./` or `../` (spec-integrity R435), from the home folder when it begins `~/` (spec-integrity R500), and otherwise from the skill root inside a skill and from the citing file's folder outside one (spec-integrity R499), a path read from the citing file's folder or the skill root that leaves the project resolving to nothing (spec-integrity R517); any such qualifier followed by `#` and a braced group of IDs and ranges, to each of them in that file, the qualifier qualifying nothing outside the braces (spec-integrity R481); a range when both its ends resolve and agree in prefix, in level, and at an extension level in their use case, covering the IDs at the level of its ends (spec-integrity R490), and a wildcard such as `UC*`, a placeholder for the feature spec a criterion is applied to, by its form where V5 allows it, in a parent whose family holds a use case, expanded to no list of IDs and holding no edge in the graph (spec-integrity R530); a key alone that the citing file's `implements:` or `imports:` declares, to the whole file its entry names (spec-integrity R528); and a path with no `#`, read the same way, to the file it names. A URL, and in `from` a commit that is no key the citing file's `implements:` or `imports:` declares (spec-integrity R528), are recognized by their form before any rule of a path reads them, as an ID or a range is though it holds a `.` (spec-integrity R499), and checked by that form, with nothing fetched (spec-integrity R510), so a commit a squash merge leaves unreachable still resolves. An issue, a pull request, or a merge request with no label, as `cyber-sdd#304`, is an item, checked by its form. A decision or a finding, such as a label after an issue or pull request, and `Council <date>` are no items of these lists: a decision goes in `sdd.decided-by`, checked by their shape (spec-integrity R501, R502). An item that does not resolve fails the spec's validation on every write, and the check command of [spec integrity](spec-integrity/README.md) (G19) resolves it on the project and feature specs and on the code specs (`*.spec.md`) alike.
  <!-- ail from: UC*, G8, A4; sdd.decided-by: cyber-sdd#289 {Q153, O379, Q146, O364, Q150, Q113, O285, J280, J298, J313, J332, J339, Q124, O313, J376, Q319, Q331, Q332, O603, Q335, O608, Q353, O643, Q372, O682, Q363, O680, Q388, O715, Q385, O706, Q396, O744, Q405, O753, Q404, O757, Q397, O734, Q417, O780, Q419, O786, Q424, O803, Q432, O816, Q429, O811, Q444, O846, Q452, O866, F300, F302}, Council 2026-12-19, cyber-sdd#304 {Q3, O7, Q5, O18, F34}, cyber-sdd#342 {Q36, O54}, Council 2026-12-28; sdd.serves: R287, R3, spec-integrity#G19 -->
- **R288** (decided) A statement's reason goes in its own key, `sdd.why`, not in `from`; a `was:` trail is in the record entry only.
  <!-- ail from: UC*, G8, A4; sdd.decided-by: cyber-sdd#289 {Q73, O202, Q89, O222, Q125, O315, J364}, Council 2026-12-24, cyber-sdd#340, Council 2026-12-28; sdd.serves: R280 -->
- **R291** (decided) C4, V7: a statement that names the annotation syntax or a `sdd.*` key, the line form `- <ID> (<state>) <text>` and its states, the use-case heading form `### UC<n> — <title> (<actor IDs>)` with its `(<state>)` line under it, the forms of a line with a state and no ID (`- <field> (<state>) <text>`, `(<state>) <text>`, and its annotation after its last line), the file names of the record, its `##` heading per ID and its `## Section: <title>` heading, the `Record before` opener (R199, R279, R292), the `Council <date>` item (R287), or the `<!-- ail 0.1 -->` opt-in line or the `metadata.ail` front matter key (R284, R301, R302), is not failed under C4 or V7.
  <!-- ail sdd.from: UC*, G8, A4; sdd.decided-by: cyber-sdd#289 {Q84, O210, Q89, O222, J248, J265, J301, J325, J326, J333, Q124, O313, J345, Q125, O315, J370, Q133, O334}, cyber-sdd#412 Q95, Council 2026-12-28; sdd.serves: R199, R252 -->
- **R292** (accepted) A statement's history, the Council's quoted words, and its evidence are in a record file beside its spec, one `##` heading per statement ID: `changes.md` beside a `README.md`, holding the entries of `README.md` and `realization.md` alike, and `<name>.changes.md` beside `<name>.spec.md`, as `<name>.verdicts.md` sits beside it. A use case's field bullets are under the heading `## UC<n>` of their use case, which holds one `Record before <date>: …` line per migrated field bullet, each naming its field (Trigger, Inputs, …). Any other line with a state and no ID, such as an outcome line or a prose paragraph (R199), is under a heading `## Section: <the title of the nearest heading above it>`, which no statement ID or `UC<n>` heading can share, with one such line per migrated line. There is no link key. A record entry's heading, as `## R199` or `## UC<n>`, is read by its form and is not a label that declares the item, so it is no second declaration of it (spec-integrity R546). The record holds no criteria. What is said above of later paragraphs is for an unsettled statement; the entry of a settled one (approved, decided, or accepted) is one paragraph: its placement, the sources that decided its state and current wording, the Council's words that decided them, verbatim, and why it reads as it does. Git keeps the paragraphs it replaces. An entry opens with `Record before <date>: <the old parenthesis, whole>` for a migrated statement, or with the statement's placement, its source and the quote or evidence, for a statement written later, then one paragraph per later change of state, of meaning, or of what a citation points to, holding its source, the quote or evidence, and the reason (a paragraph restates neither the diff nor the annotation and repeats no quote the entry already has, and a target only renamed, moved, renumbered, re-keyed, or reformatted gets none) ([an example](https://github.com/cyber-uni/cyber-agentkit/pull/735)). A statement with no entry, an entry whose heading names neither a statement nor a section of the spec, and a heading that appears twice in one record file each fail the spec's validation. A statement moved to another spec takes its entry with it. A statement removed loses its entry in the same change: git keeps both.
  <!-- ail sdd.from: UC*, G8, A4; sdd.decided-by: cyber-sdd#289 {Q89, O222, J249, Q125, O315, J355, J371, Q94, O239, Q135, O338}, cyber-sdd#345 {Q20, O43, Q23, O44}, cyber-sdd#388 {Q57, O120}; sdd.serves: R199, R3 -->
- **R293** (decided) Each controller writes a record entry for every statement it adds and a paragraph for every revision R292 asks one for, to a statement it writes: the spec controller for the spec's statements, in a Write and in a Reconcile, and `code-controller` for the code specs' statements and the realization's edges. Before a run hands back, the controller compacts the entry of each statement it leaves settled into one paragraph (R292), through the command, never by hand, and keeps word for word each quote of the Council's words that decided the statement's state or current wording. Each also records the Council's hand additions and changes to the statements it holds: it opens the entry of each statement the Council added and adds a paragraph, where R292 asks one, for each one the Council changed, citing the edit. This holds for a use case and its stateful field bullets too: the use case opens its `## UC<n>` entry; a bullet added to it adds a placement paragraph under that entry, a revision of a bullet adds a paragraph under it, and removing a stateful field bullet adds a paragraph naming the removed field. A controller that removes a statement removes its entry in the same change (R292), also when the Council's hand edit removed the statement. It likewise removes a use case's `## UC<n>` entry in the same change when the use case is removed, also when the Council's hand edit removed it. The entry of a revision of an unsettled statement from evidence holds the evidence, with its location in `from`.
  <!-- ail from: UC*, G8, A4; sdd.decided-by: cyber-sdd#289 {Q89, O222, J243, J245, J246, J268, J275, Q117, O303}, cyber-sdd#345 {Q20, O43, Q23, O44}, Council 2026-12-28; sdd.serves: R292, R56 -->
- **R294** (decided) A decision ID that a controller's Write or Reconcile cites in `sdd.decided-by` (R293) is qualified by where it was recorded when known, such as `cyber-sdd#289 Q65 O189`.
  <!-- ail sdd.from: UC*, G8, A4; sdd.decided-by: cyber-sdd#289 {Q89, O222, Q109, O273, Q116, O292}; sdd.serves: R199 -->
- **R305** (derived) A use case of a code spec takes its state as a project or feature spec's use case does (V4): the lowest weight among its stateful field bullets; with none, it is `derived` (K5). Only field bullets count, as in V4; an extension statement, which carries its own state, does not. Its `sdd.from` is the key its actors' and extensions' `sdd.from` already hold; with none, the `imports:` key of the code or skill the spec specifies.
  <!-- ail sdd.from: R199, R286; sdd.decided-by: cyber-sdd#304 {Q37, O91}; sdd.serves: R199; sdd.why: the agent settled this state rule from the code specs' actors, extensions, and criteria, which are derived from the code, and the Council may object -->
- **R338** (decided) what a change of the code means is derived by `code-controller`, or for a direct edit by the agent that carries it (K38), and counts as derived, whoever made the edit, and words the Council says with the edit take their own state. It is compared with the spec from the top down: purpose, goals, use cases, criteria, then the code spec. At the highest level it contradicts, the state of the statement there decides which yields.
  <!-- ail sdd.from: K5, K7; sdd.decided-by: Council 2026-12-26 {Q127, O292, Q128, D7, O301}, Council 2026-12-27 {Q180, O400} -->
- **R339** (decided) when what a change of the code means contradicts a settled statement, the Council is asked one question about that statement, and none on that point about the statements below it. The comparing of R338 stops only at such a question, so a settled statement below is never passed over, and after the Council's answer a settled conflict further down is asked next.
  <!-- ail sdd.from: K7, R338; sdd.decided-by: Council 2026-12-26 {Q127, O292, Q128, D7, O301} -->
- **R340** (decided) a tentative statement that a change of the code contradicts yields only to evidence from the level above it, a goal or use case that supports the new behavior and not the old. When the level above does not clearly favor the change, the Council is asked, and evidence of another kind, such as research a commit names, is quoted in the question.
  <!-- ail sdd.from: K10, R338; sdd.decided-by: Council 2026-12-26 {Q127, O292, Q128, D7, O301} -->
- **R341** (decided) a derived, borrowed, or assumed statement, other than a purpose or goal, that a change of the code contradicts is replaced, a borrowed one after its source is checked, and the hand-off lists it. A purpose or goal that the change adds or contradicts is asked about, lower statements are added as derived, and unsettled statements below a changed one follow it.
  <!-- ail sdd.from: K7, R338; sdd.decided-by: Council 2026-12-26 {Q127, O292, Q128, D7, O301}, Council 2026-12-27 {Q180, O400} -->
- **R342** (decided) when a change of the code contradicts a tentative statement of a code spec about how something is built and nothing above it settles the two, the question does not stop the work: the code stays as it is, the statement stays tentative, and the final report asks the Council, with a recommendation and the commit. The same question on a statement of a feature spec or the project spec holds back readiness.
  <!-- ail sdd.from: K14, R340; sdd.decided-by: Council 2026-12-26 {Q127, O292, Q128, D7, O301} -->

#### The leash

- **R311** (accepted) An agent decides what it may change when it is confident of its answer and its result, and otherwise asks the Council; it is not confident while one of the named signs is present.
  <!-- ail sdd.from: cyber-sdd#347; sdd.decided-by: cyber-sdd#347 {Q31, O133, O135}; sdd.serves: G7 -->
- **R312** (accepted) The leash has no switch and no levels: it is a standing rule, applied at each question and each result as it comes.
  <!-- ail sdd.from: cyber-sdd#347; sdd.decided-by: cyber-sdd#347 {Q30, O62}; sdd.serves: G7 -->
- **R313** (approved) The named signs of low confidence in an answer are: a wrong guess can lose or expose data, and neither the Council's words nor a settled statement gives the answer, and no build showed it happening; no source (not the Council's words, a settled statement, a goal, the code, or research; one that is only `assumed` or `derived` is none) and a wrong guess is costly to undo in another way; two of those sources disagree; two reasonable readings of the Council's words give different behavior; the judge or the independent reader holds that it is wrong, and the agent would keep it; or it rests on a capability of an external system nobody has verified. Those in a result are: a judge finding the agent cannot fix; a test from the independent reader that no criterion answers and the agent cannot fill; the same failure twice, or two failed rounds of a review, and the rethink (R308) finds no new approach; or a check could not run, such as no subagent for the judge. Wide reach or a new kind of choice asks more of the evidence, and never stops a run by itself.
  <!-- ail from: cyber-sdd#347, R343; sdd.decided-by: cyber-sdd#347 {Q31, O135}, cyber-sdd#445 {Q210, O456, Q212, O452}, Council 2026-12-31 Q29; sdd.serves: G7 -->
- **R314** (approved) The agent asks when the matter is protected: a settled statement, purpose or goal induced from code, `approved`, `known-issue` or `declined`, accepting a review's findings that are still to answer (R343), publishing or pushing, or a choice of scope. The purpose and the non-goals stay the Council's.
  <!-- ail sdd.from: cyber-sdd#347, R343; sdd.decided-by: cyber-sdd#347 {Q31, O133}, cyber-sdd#445 {Q210, O456}; sdd.serves: G7 -->
- **R315** (approved) The leash covers no gate, but for who answers a case of a spec's review (R343): readiness is still decided from what is recorded, the gate stays as it is, and every other four-try stop goes to the Council.
  <!-- ail sdd.from: cyber-sdd#347, R343; sdd.decided-by: cyber-sdd#347 {Q32, O67}, cyber-sdd#445 {Q210, O456}; sdd.serves: G7 -->
- **R316** (accepted) The agent writes goals from the Council's words and asks only as the leash says (R311); goals induced from code still need approval (R25), and no one-time display before building is a stop.
  <!-- ail sdd.from: cyber-sdd#347; sdd.decided-by: cyber-sdd#347 {Q36, O130}; sdd.serves: G7 -->
- **R317** (accepted) A stop gives the question, the recommendation, and the sign that fired, and the hand-off lists each `assumed` statement with what it rests on.
  <!-- ail sdd.from: cyber-sdd#347; sdd.decided-by: cyber-sdd#347 {Q31, O135}; sdd.serves: G7 -->
- **R318** (derived) when `spec-controller` adds a statement to a spec or changes its text through a command, the command's result names what the writer still does before it returns: settle only what the words say, decide or ask each choice they leave open, and return what each `assumed` statement rests on. It names no check, which is the Ready call's.
  <!-- ail sdd.from: R263; sdd.why: Text a writer never opened could not tell it what was left, and naming the next step in a command's result had fixed this before (cyber-sdd#394). -->
- **R319** (derived) `spec-controller` is told by the check it runs before returning when a new or reworded open question for the Council gives no recommendation or no reason.
  <!-- ail sdd.from: R317; sdd.why: In eval runs a question went back with neither, against R317, and every such run had run the check before replying. -->
- **R320** (derived) the entry point asks the Council each open question as the spec holds it, with its recommendation and reason, and not from a controller's summary of it.
  <!-- ail sdd.from: R317; sdd.why: In eval runs of cyber-sdd#347 the spec held each question with its reason and the summary returned dropped it. -->
- **R321** (derived) a new or reworded `assumed` statement that no open question ending `It is assumed.` covers fails the check `spec-controller` runs before returning.
  <!-- ail sdd.from: R317; sdd.why: In an eval run of cyber-sdd#347 the reply listed its assumed statements and the spec held no open question for them. -->
- **R348** (decided) An agent that determines there are things it is not sure about does not stop right away to ask the Council: it first invokes build-along (R232), to see whether an actual implementation can help it clarify the uncertainty or establish a better recommendation before it asks.
  <!-- ail from: cyber-sdd#400, UC*; sdd.decided-by: Council 2026-12-31; sdd.serves: G7 -->
- **R349** (accepted) Before it asks, an agent builds where a build could answer the question or sharpen its recommendation. A question of fact that the build settles is decided, and the evidence is recorded. A question of what the Council wants, a settled statement, or scope still goes to the Council, with what each option did when built.
  <!-- ail from: cyber-sdd#400, UC*; sdd.decided-by: Council 2026-12-31 {Q23, Q12}; sdd.serves: G7 -->
- **R350** (accepted) A build-along changes nothing outside the workspace, save the build's worktree, temporary folders and package caches: no push, publish, or change to an outside service.
  <!-- ail from: cyber-sdd#400, UC*; sdd.decided-by: Council 2026-12-31 {Q24, P11, Q34, O23}; sdd.serves: G7 -->
- **R351** (accepted) A build-along runs once per question, and once more only when the first build did not reach the doubtful case. A question still open stops only the work that depends on it, save that a request that changes two features is held as sdd R582 says.
  <!-- ail from: cyber-sdd#400, UC*; sdd.decided-by: Council 2026-12-31 {Q24, Q14, Q22}; sdd.serves: G7 -->
- **R352** (accepted) A request to build along is honored, whether or not the agent is unsure.
  <!-- ail from: cyber-sdd#400, UC*; sdd.decided-by: Council 2026-12-31 Q25; sdd.serves: G7 -->
- **R353** (assumed) A build-along removes no protected matter (R314): a question on one still goes to the Council. A question of fact under a sign of R313 is no longer under it once the build gives the evidence the sign lacked, and stays under it otherwise.
  <!-- ail from: cyber-sdd#400, UC*, R313; sdd.serves: G7 -->
- **R354** (assumed) Build-along changes nothing about readiness: an open question on a changed statement still holds the spec not ready (K14), and the work R348 to R352 let go on is work outside the workflows that need a ready spec.
  <!-- ail from: cyber-sdd#400, UC*, K14; sdd.serves: G7 -->
- **R359** (accepted) A build-along is aimed at the doubtful case, and its report says whether the build reached it.
  <!-- ail from: UC*, cyber-sdd#400, cyber-sdd#459; sdd.decided-by: Council 2026-12-31 Q22; sdd.serves: G7 -->
- **R360** (accepted) A build-along uses the project's real inputs where they exist.
  <!-- ail from: UC*, cyber-sdd#400, cyber-sdd#459; sdd.decided-by: Council 2026-12-31 Q22; sdd.serves: G7 -->
- **R361** (accepted) When a build-along shows that a case is rare and costly to handle, the agent recommends ruling it out instead of specifying it.
  <!-- ail from: UC*, cyber-sdd#400, cyber-sdd#459; sdd.decided-by: Council 2026-12-31 {Q22, P6}; sdd.serves: G7 -->
- **R362** (accepted) Questions for the Council reach it together, save a conflict that R339 covers, which is asked as R339 says.
  <!-- ail from: UC*, cyber-sdd#400, cyber-sdd#459; sdd.decided-by: Council 2026-12-31 {Q22, P7}; sdd.serves: G7 -->
- **R363** (accepted) Where the agent is unsure about a draft, by the signs of low confidence (R313) that also make it build along, and a build could show something about it, the draft is built along first and the judge then reads the text with what the build showed; a draft the agent is sure of goes straight to the judge. The rethink after each second failed review round (R308) includes a build when a build could test the assumption; otherwise it is as R308 says. A wording-only change is judged without a build.
  <!-- ail from: UC*; sdd.decided-by: Council 2026-12-31 {Q26, O15}; sdd.serves: G7 -->
- **R364** (assumed) A question of fact that a build-along settles is recorded `assumed`.
  <!-- ail from: UC*, cyber-sdd#400; sdd.serves: G7 -->
- **R365** (assumed) A build-along the Council requests is aimed at what the request names, and is honored again for a question already built: the once-per-question limit of R351 is on builds the agent starts.
  <!-- ail from: UC*, cyber-sdd#400; sdd.serves: G7 -->
- **R366** (assumed) Where no build could answer a question or sharpen its recommendation, the agent asks at once.
  <!-- ail from: UC*, cyber-sdd#400; sdd.serves: G7 -->
- **R367** (assumed) A recommendation to rule out a case that can lose or expose data says so.
  <!-- ail from: UC*, cyber-sdd#400; sdd.serves: G7 -->
- **R368** (assumed) Questions for the Council are sent once no work is left that does not depend on them.
  <!-- ail from: UC*, cyber-sdd#400; sdd.serves: G7 -->
- **R369** (assumed) A change to a skill's or an agent's instructions is not a wording-only change.
  <!-- ail from: UC*, cyber-sdd#400; sdd.serves: G7 -->
- **R370** (assumed) A new assumption is a new question, so the once-per-question limit of R351 does not block a build that tests it.
  <!-- ail from: UC*, cyber-sdd#400; sdd.serves: G7 -->
- **R371** (accepted) A build-along may settle a question of fact where a wrong guess can lose or expose data only when the build showed it happening, and records that with the evidence. What should happen is still asked of the Council, and when the build did not reach the case, the question is asked as without a build.
  <!-- ail from: UC*, cyber-sdd#400; sdd.decided-by: Council 2026-12-31 {Q27, O17}; sdd.serves: G7 -->
- **R373** (accepted) A build-along may read or copy the Council's real files and data, and never changes them or sends them anywhere.
  <!-- ail from: UC*, cyber-sdd#400; sdd.decided-by: Council 2026-12-31 P10; sdd.serves: G7 -->
- **R374** (accepted) A build-along that changes project files runs in a separate git worktree, never in the Council's working tree. The worktree starts from the current commit plus a copy of the uncommitted changes, new untracked files included, recorded as its base, so what was built is exactly the difference from it, save a copied git-ignored file (R385).
  <!-- ail from: cyber-sdd#400, UC*; sdd.decided-by: Council 2026-12-31 {Q34, O23, P13}; sdd.serves: G7 -->
- **R375** (accepted) A build that changes no project file needs only a temporary folder. In a project without git, the build runs in a copy of the project, only the build's own changes are brought over from it, and where later edits overlap them the agent asks the Council and never overwrites them.
  <!-- ail from: cyber-sdd#400, UC*; sdd.decided-by: Council 2026-12-31 {Q34, O23}; sdd.serves: G7 -->
- **R376** (accepted) A spike is dropped by removing its worktree. Code worth keeping stays in the worktree until the spec is ready, or until the Council asks for the spec to follow it, which brings it over at once as a direct edit (K38); either way only the build's own changes are brought into the Council's working tree.
  <!-- ail from: cyber-sdd#400, UC*; sdd.decided-by: Council 2026-12-31 {Q34, O23, Q35, O25}; sdd.serves: G7 -->
- **R377** (accepted) Where later edits in the Council's working tree overlap the build's, the agent asks the Council and never overwrites them.
  <!-- ail from: cyber-sdd#400, UC*; sdd.decided-by: Council 2026-12-31 {Q34, O23}; sdd.serves: G7 -->
- **R378** (accepted) A waiting build stays on one machine: work resumed on another builds again from the findings in the spec.
  <!-- ail from: cyber-sdd#400, UC*; sdd.decided-by: Council 2026-12-31 {Q34, O23}; sdd.serves: G7 -->
- **R379** (decided) When the work is done, the build's worktree is cleaned up and removed; for each worktree that still holds code worth keeping that was not brought over, the agent asks the Council at the end what to do with it.
  <!-- ail from: cyber-sdd#400, UC*; sdd.decided-by: Council 2026-12-31 {Q34, O23, P12}; sdd.serves: G7 -->
- **R380** (assumed) A spike's worktree is removed once its finding is written, and a kept build's once its changes are brought over and checked present in the Council's files. They arrive there as uncommitted edits and are committed later like any other change. A build makes no commit, branch, or ref in the Council's repository.
  <!-- ail from: cyber-sdd#400, UC*; sdd.serves: G7 -->
- **R381** (assumed) For worktrees still holding code worth keeping that was not brought over, the agent asks the Council what to do once, in the final message, for all of them together, naming each with what it holds. Until the Council answers, each is kept and nothing in it is removed; a run with nobody to ask keeps it and names it in the save or hand-off.
  <!-- ail from: cyber-sdd#400, UC*; sdd.serves: G7 -->
- **R382** (assumed) Only a worktree a build made is ever removed.
  <!-- ail from: cyber-sdd#400, UC*; sdd.serves: G7 -->
- **R383** (assumed) Building again on a resume elsewhere does not count toward the once-per-question limit of R351.
  <!-- ail from: cyber-sdd#400, UC*; sdd.serves: G7 -->
- **R384** (assumed) Git-ignored files the build needs are copied into its worktree and recorded in its base; an unchanged one never counts as built.
  <!-- ail from: cyber-sdd#400, UC*; sdd.serves: G7 -->
- **R385** (accepted) A git-ignored file copied into a build's worktree is never brought over as part of what was built; when the build changed one, the Council is told before the worktree is removed.
  <!-- ail from: cyber-sdd#400, UC*; sdd.decided-by: Council 2026-12-31 P13; sdd.serves: G7 -->
- **R386** (assumed) In a project without git, the copy's starting state is recorded as its base, and the copy is kept and removed as a worktree is (R379, R381, R382).
  <!-- ail from: cyber-sdd#400, UC*; sdd.serves: G7 -->
- **R387** (assumed) In a project without git, where the agent cannot tell whether a file the build changed is project source (R388), it does not bring it over silently: it leaves it, names it in the final message, and keeps the copy until the Council answers.
  <!-- ail from: UC*, cyber-sdd#400; sdd.serves: G7 -->
- **R388** (assumed) In a project without git, a change to a local file in the copy that is not project source, such as a settings, secrets, or local data file, or a file an ignore list names, is not one of the build's own changes that R375 brings over; when the build changed one, the Council is told before the copy is removed.
  <!-- ail from: UC*, cyber-sdd#400; sdd.serves: G7 -->
- **R389** (decided) Before a build is brought over, also one the Council asks the spec to follow at once, when bringing it over would delete or rewrite uncommitted work, the agent asks the Council once, naming all of that work. Until the Council answers, nothing is brought over and the build's worktree stays. A build that only adds beside uncommitted work asks nothing.
  <!-- ail from: cyber-sdd#400, UC*; sdd.decided-by: Council 2026-12-31 {Q36, O27}; sdd.serves: G7 -->
- **R390** (assumed) In a project without git, nothing is committed, so every file the project held before the build is brought over counts as uncommitted work for R389, whether or not it changed since the copy was made.
  <!-- ail from: cyber-sdd#400, UC*; sdd.serves: G7 -->

#### Verdicts and the gate

- **R13** (approved) A change is charged only with the failures it caused: a criterion that was already failing is
  reported apart from the change's own failures and does not block its gate (implement UC1.8). How a failure that was already there is
  found is in the implementation controller's code spec.
  <!-- ail sdd.from: UC1.8, G6 -->
- **R58** (derived) every gate of a child reads each verdict by K9's rule for a verdict whose inputs changed after its commit, and by no looser rule.
  <!-- ail sdd.from: UC*, K9 -->
- **R65** (decided) Only the test runner decides whether a criterion is met, by running a test or an eval, except where the Council marks
  it `known-issue` (R173) or `declined` (R177). A judge
  model's verdict on an eval counts as the runner's verdict when the judge did not write the work and the verdict is
  recorded (R99, R111), and R68's reproducing-run requirement applies. A code criterion is a test or an eval case (R167)
  and holds when it passes; a project criterion passes its gate as R112 says, from its roll-up over its
  realization alone (R190, R192); a criterion with nothing beneath it is
  unevaluated. A judge's grade of a piece against its builder and architect bar (R246) is not a criterion's verdict: it
  is a further verdict the implementation gate reads (R253).
  <!-- ail sdd.from: UC*, G6, K9; sdd.decided-by: Council 2026-11-30 {Q77, P26, P28, O72}, Council 2026-12-03 {O157, O158}, Council 2026-12-13 {O8, P2} -->
- **R68** (decided) A failing criterion that an eval checks counts as failing only with a reproducing run attached. A
  failing deterministic test is its own evidence, unless the test is flaky (its verdict changes on an unchanged
  state); then it counts only when a rerun reproduces it.
  <!-- ail sdd.from: UC*, G6, K9 -->
- **R69** (decided) Each verdict a gate uses is decided by a test runner, or by
  a judge model that did not write the work, or is a mark only the Council sets, `known-issue` (R173) or `declined`
  (R177).
  <!-- ail sdd.from: UC*, G6, K9; sdd.decided-by: Council 2026-11-30 F18 -->
- **R112** (decided) The gates by rung: the gate of the code spec is decided by the test runner's verdicts over the code and by the judge's verdict on each changed piece (R246, R253). A touched project criterion passes the gate of the spec when its roll-up over its realization (R190, R192) is a verdict that passes a gate (K9). Nothing else decides a project criterion's verdict: there is no separate per-project-criterion acceptance check. A project outcome that needs a black-box test is written by `code-controller` as an integration test on an edge of the realization (R190). A project criterion with no collaboration graph in the realization is unevaluated and is listed as untraced.
  <!-- ail sdd.from: UC*, G6, K9; sdd.decided-by: Council 2026-11-30 {F18, P28, O72}, Council 2026-12-03 {O157, O158}, Council 2026-12-13 {O8, P2}, Council 2026-12-14 {Q19, O50, J123}; sdd.serves: K9 -->
- **R172** (decided) A criterion whose check gives different results on an unchanged state is `flaky`. A `flaky` criterion does not
  pass a gate. It leaves `flaky` only when its check, run on its own the configured number of times in a row, passes
  every time; any failure keeps it `flaky`. That number is the `flakyReruns` setting (R175), which has a fixed default; its value is the config piece's code spec's. The reruns
  happen at the gate, for each criterion whose standing row reads `flaky`, and `flakyReruns` is a
  whole number of at least 1.
  <!-- ail sdd.from: UC1.8, G6, R203; sdd.decided-by: Council 2026-12-01 {Q92, Q106, Q105, Q112, Q113} -->
- **R173** (decided) Only the Council marks a failing criterion `known-issue`, with its reason, to keep a change focused on one
  part of a feature. A `known-issue` passes the gate. Resuming work on the feature lists each of its known issues for
  the Council to pick up. It does not replace `declined`: a known issue is to be done later, a declined criterion
  never.
  <!-- ail sdd.decided-by: Council 2026-12-01 {Q98, Q107}; sdd.serves: K9, R13 -->
- **R174** (decided) A project
  criterion's roll-up is the worst verdict among the verdicts over its realization (R190), in this order from worst:
  `strained`, `flaky`, `unevaluated`, `known-issue`, `known-failing`, `declined`, then `holds`. The verdicts that pass
  the gate rank by what still needs attention.
  <!-- ail sdd.decided-by: Council 2026-12-01 Q98, Council 2026-12-14 {D12, O82}; sdd.serves: R112, R173 -->
- **R176** (decided) A base verdict that reads as unevaluated because a
  later commit changed its inputs counts as no base verdict. With no base verdict, a failure was already there when the
  change touched none of the criterion's inputs, and is charged to the change when it touched any of them.
  <!-- ail sdd.from: UC1.8, G6; sdd.decided-by: Council 2026-12-01 {Q93, O86}; sdd.serves: R13 -->
- **R177** (decided) A criterion the Council declined stays `declined` when its
  check runs again; the run's verdict is recorded beside it, and only the Council lifts the decline, until the criterion's statement is
  reworded (R215).
  <!-- ail sdd.decided-by: Council 2026-12-01 Q95; sdd.serves: R173 -->
- **R178** (decided) A code verdict row names the test or eval case
  it records; the edges it covers are read from the case.
  <!-- ail sdd.decided-by: Council 2026-12-01 Q94; sdd.serves: R167, R196 -->
- **R181** (decided) When a project criterion's failing realization verdicts
  are both `known-failing` and `known-issue`, it rolls up to `known-issue`, so it is still listed on resume.
  <!-- ail sdd.decided-by: Council 2026-12-01 Q109; sdd.serves: R174, R173 -->
- **R182** (decided) A `known-issue` criterion whose check passes again
  becomes `holds`, and its row notes the known issue it cleared.
  <!-- ail sdd.decided-by: Council 2026-12-01 Q110; sdd.serves: R173 -->
- **R183** (decided) The Council's
  `known-issue` mark is written by the controller that owns the verdict record: `code-controller` for a code row,
  `spec-controller` for a project row. Within the workflow, the workflow takes the Council's mark and sends it to that controller.
  <!-- ail sdd.from: R216; sdd.decided-by: Council 2026-12-01 Q111, Council 2026-12-08 {Q180, O217}; sdd.serves: R173, R229 -->
- **R184** (decided) These verdict rules need no judgment, so each gives the same answer on every run over the same input and is tested, as R194 says, and none is left to an agent's reading of instructions: the roll-up order (R174, R181), which verdicts pass a gate (K9), staleness of a row (R196, R176), whether a failure is already there at the base (R13), leaving `flaky` (R172), a `declined` that stands (R177), a known issue that clears (R182), and the config precedence (R175). The skills apply that tested rule instead of working it out; where the rule is carried out and how a skill reaches it are the realization's (R190). An agent keeps only the judgment: which criteria a change touches, and placing the Council's marks. The skills that call it are built with the `cyber-sdd.builder.agent.skill` setting (R128, R240), `cyber-agentkit:skill`.
  <!-- ail sdd.decided-by: Council 2026-12-01 P36, Council 2026-12-03 {Q134, O133}; sdd.serves: R167, R70, R194 -->
- **R196** (accepted) Each verdict row records what its inputs were when it
  was written, so that once any of them has changed the row is read as stale, never as passing, except as R215 says,
  and is recomputed; how the inputs are recorded is [`src/verdicts/hash.spec.md`](../../src/verdicts/hash.spec.md)'s.
  <!-- ail sdd.from: UC*, G6, K9, evidence#F2; sdd.decided-by: cyber-sdd#289 {Q135, O338}, Council 2026-12-03 {Q135, D11}; sdd.serves: R58 -->
- **R197** (accepted) "Base" has three names, one for each of three
  commits: the change base is the last commit the work shares with trunk; the spec revision is the commit at which the spec
  last changed; the checkpoint commit is the commit a saved checkpoint records. A statement says which it means.
  <!-- ail sdd.from: UC1.8, G6, evidence#F3; sdd.decided-by: cyber-sdd#289 {Q135, O338, D12}; sdd.serves: R13 -->
- **R198** (accepted) A commit that revises a spec records in itself
  which spec and which statements it revised, in a form a script reads without judgment; the form is the one the
  evidence names.
  <!-- ail sdd.from: UC*, G6, K9, evidence#F4; sdd.decided-by: cyber-sdd#289 {Q135, O338, D13}; sdd.serves: R196 -->
- **R201** (accepted) A verdict rule or command
  gives the same result for the same input whichever skill calls it.
  <!-- ail sdd.from: UC*, G6, K9, evidence#F10; sdd.decided-by: cyber-sdd#289 {Q135, O338, D16}; sdd.serves: R184 -->
- **R202** (accepted) Each
  controller, `spec-controller` included, runs the verdict rules and commands it calls, the ones that record verdicts among them, itself,
  without calling another skill or controller; how they ship with it is
  [`skills/skills.spec.md`](../../skills/skills.spec.md) R11.
  <!-- ail sdd.from: UC*, G6, K9, evidence#F11; sdd.decided-by: cyber-sdd#289 {Q135, O338, D17}; sdd.serves: R184, R201 -->
- **R203** (decided) A `flaky` base verdict is not already
  failing. The reruns R172 sets decide, run on the change's state at the gate: a criterion that fails on every rerun is
  charged to the change, and one whose reruns both pass and fail stays `flaky`, which does not pass the gate (R172).
  <!-- ail sdd.from: UC1.8, G6, evidence#F9; sdd.decided-by: cyber-sdd#289 {Q135, O338}, Council 2026-12-03 {Q154, O168}; sdd.serves: R13, R172, R176 -->
- **R210** (decided) A `known-issue` or `declined` base
  verdict counts as already failing, since the Council already accepted that failure. `flaky` is the exception (R203).
  <!-- ail sdd.from: evidence#F9; sdd.decided-by: cyber-sdd#289 {Q135, O338}, Council 2026-12-03 {Q157, O175}; sdd.serves: R13, R176, R203 -->
- **R215** (decided) A `declined` or `known-issue` row stands, that is, is
  not made stale, until its criterion's own statement changes; a `known-issue` row also ends when its check passes
  again (R182). A change to the criterion's code, to its check (a test or an eval), or to
  any other input does not stale it, so R58 and R196 do not read such a row as `unevaluated` for those. When the
  criterion's statement is reworded, the row no longer stands: the decline or the mark is no longer in force, and the
  workflow sends the criterion back to the Council to be asked again.
  <!-- ail sdd.decided-by: Council 2026-12-08 {Q168, O190}; sdd.serves: R173, R177, R196 -->
- **R229** (decided) A verdict record is a record of a check, not a statement of the spec set. `implement-workflow` sends each project criterion's verdict to `spec-controller`'s Write, which records it in the spec's `verdicts.md`; this is not a write of `implement-workflow`'s inputs.
  <!-- ail sdd.from: UC*, G6, K9; sdd.decided-by: Council 2026-12-09 {Q217, O317} -->
- **R307** (decided) A code criterion that no test and no eval case covers never reads as met. One that the change adds or rewords is unevaluated, and does not pass the gate until the change adds its test or its eval case to the checks the piece already has. One older than the change is reported and does not block.
  <!-- ail sdd.from: UC*, G6, K9, R65; sdd.decided-by: cyber-sdd#314 {Q27, O30}; sdd.serves: R167 -->
- **R322** (accepted) By default, the builder completes the tests and may write the code at the same time; no test is required to fail first.
  <!-- ail sdd.from: R112; sdd.decided-by: Council 2026-12-26 -->
- **R323** (decided) The builder completes the tests first. It can write tests and code at the same time, and makes sure the tests are complete before sending them to be judged.
  <!-- ail sdd.from: R112; sdd.decided-by: Council 2026-12-25 -->
- **R324** (derived) A judge that wrote neither the tests nor the code grades the tests that decide project criteria against those criteria, given neither the code nor an account of it, and skipping no added or changed criterion and no changed sealed test. A mismatch goes back to the builder, and after four rounds with findings it goes to the Council. Where no subagent can be started, the tests are not judged and do not pass.
  <!-- ail sdd.from: R112 -->
- **R325** (derived) Tests the judge passed are sealed as a commit. A script compares each sealed file with the seal before every gate, and a criterion whose sealed test changed does not pass until the test is judged and sealed again.
  <!-- ail sdd.from: R112 -->
- **R326** (derived) A sealed test the builder finds wrong is returned as a test finding, which a judge of the tests rules on. The builder neither works around it nor drops it, the hand-off names how it ended, and a question the criterion leaves open goes to the Council.
  <!-- ail sdd.from: R112 -->

#### Realization and code specs

- **R113** (decided) Project criteria and
  code criteria relate n-to-n, because code organization follows the architecture (layers, redux, a single
  component), so no piece's code spec owns a project criterion. The link is the feature's realization (R190),
  the feature-level code spec, held by `code-controller`, not a `mapping.md` kept by the workflow. The mapping
  view is generated from the citations in the pieces' code specs (R191). The roll-up reads the realization, not the code criteria's citations alone.
  <!-- ail sdd.decided-by: Council 2026-11-30 {P33, P28}, Council 2026-12-03 {O157, O158}; sdd.serves: R112 -->
- **R167** (decided) The code spec is not shaped like the project or feature spec. Its criteria are its tests: for an agent skill, its eval cases; for code, the tests the project's own test runner runs for that code, whatever the language. A code criterion's verdict is its test's verdict, and the realization's edges reach those tests through the pieces' specs (R190).
  <!-- ail sdd.decided-by: Council 2026-11-30 Q86, Council 2026-12-03 {O157, O158}; sdd.serves: R112, R113 -->
- **R168** (decided) A piece's code spec, which the Builder writes (R189), holds its intent, its use cases, and a decision graph drawn from the project criteria and use cases before any test exists. Its tests are derived from the graph's edges, one per pair of path class and edge, where a path class is the paths into an edge that give it the same outcome. A decision table takes the graph's place when the behavior is a combination of conditions, and a state list when the behavior is a set of states and the moves between them. For a decision table the coverage unit is a row, and for a state list a move between two states; a test cites that unit as R169 says, and "edge" in R169, R190, and R254 reads as that unit. The spec keeps its own graph.
  <!-- ail sdd.from: uncovered-edges#E2; sdd.decided-by: Council 2026-11-30 P34; sdd.serves: R167 -->
- **R169** (decided) Each test or eval case names the graph edge it covers,
  and the code spec the edge belongs to where its place does not already name it, in the one form the edge
  check's code spec ([`src/edges/uncovered-edges.spec.md`](../../src/edges/uncovered-edges.spec.md)) gives. The
  edge check reads coverage from that name alone, without judgment and without running the test. The spec carries no
  table that links edges to tests; a check lists each edge that no test covers.
  <!-- ail sdd.decided-by: Council 2026-11-30 O81; sdd.serves: R168 -->
- **R170** (decided) A spec's decision graph is a section of the spec
  file, at both rungs, so an edit to the graph makes the verdicts derived from it stale (R196). There is no separate
  `graph.md`. Decisions that one run makes and none of which branches on another's outcome get one flowchart each, so
  every edge stays a branch ([decision graph reference](../../skills/spec-controller/references/decision-graph.md)).
  <!-- ail sdd.decided-by: Council 2026-11-30 O82; sdd.serves: R168, R196 -->
- **R171** (decided) A spec carries only the diagrams its tests are derived from. A diagram that explains, such as a sequence, architecture, or data-flow diagram, goes to the documentation: the website for the product, the README for how the code is built. A spec may keep one that helps the Council judge it.
  <!-- ail sdd.from: UC*, G6; sdd.decided-by: Council 2026-11-30 O84 -->
- **R189** (decided) The roles around the realization are
  these. `code-controller`'s Architect splits the implementation into pieces and writes `realization.md`. Its Builder writes
  each piece's spec, its code, its tests, and the edge citations. The Oracle, at the workflow, judges once that a
  collaboration carries out all of its project criterion, when the realization is written or changed. The workflow
  routes, and never reads `realization.md`.
  <!-- ail sdd.from: UC*, G6, K9; sdd.decided-by: Council 2026-12-03 Q140; sdd.serves: R105, R190 -->
- **R190** (decided) Each feature gets a realization, the feature-level code spec, in a file named `realization.md` that sits with the feature's spec. `code-controller` holds it, and its Architect writes it, since the Architect splits the implementation into pieces (R189) and so owns the relations between them. For each project criterion it holds a collaboration graph over pieces. Each edge cites the intent part of a piece's code spec (R168) or carries an integration test. It replaces `mapping.md`, and the black-box tests R112 named move into it. Every feature has a `realization.md` (revised by the Council 2026-12-14, Q20 O52). Evidence for the name: [`.research/use-case-realization/conclusion.md`](../../../../.research/use-case-realization/conclusion.md), and the name's rationale is [ADR-0040](../../../../docs/adr/0040-sdd-v2-project-spec-rationale-moved-out.md).
  <!-- ail sdd.from: R113, R167, UC*, G6, K9; sdd.decided-by: Council 2026-12-03 {O157, O158}; sdd.serves: R112, K13 -->
- **R191** (decided) A project criterion links to the intent parts
  of the pieces' code specs that serve it by a citation that lives in each such piece's code spec, beside
  the intent part it links, names the criterion by its citation ID (R195), and is read without judgment; its form is [`skills/implement-workflow/implement-workflow.spec.md`](../../skills/implement-workflow/implement-workflow.spec.md)'s (E18). Inside a
  piece's code spec the chain is intent, use cases, decision graph, edges, tests (R168). The mapping view is generated
  from the citations, the same on every run. A citation proves a relation, never completeness: each judged link (a criterion to an
  intent, a graph to an intent) is judged once, and the judgment stands until one of its inputs changes (R196). Edge coverage
  and test verdicts are decided without judgment, the same on every run over the same input.
  <!-- ail sdd.from: UC2, UC3, G6, K9; sdd.decided-by: Council 2026-12-03 Q138; sdd.serves: R190, R113, R168 -->
- **R192** (decided) The asked rung answers. For project criteria the workflow forwards to `code-controller` a reference that names the feature and the project criteria asked for, in the form `code-controller`'s code spec gives. `code-controller` reads the realization itself, runs only the tests the realization ties to the criteria asked for, chosen without judgment so that the same Ask runs the same tests every time, and returns one verdict per project criterion, with the edge and test verdicts as evidence; `spec-controller` records it. Code-first, for a change other than a direct edit (K38), the workflow asks `code-controller` which project criteria a change touches, and the answer names each project criterion whose realization stands on a file the change touched, the same answer every time for the same change. How the tests and the criteria are found is `code-controller`'s code spec's (E66, E77). Controllers never talk to each other. The project gate is decided from these verdicts without judgment, the same for every caller (R184).
  <!-- ail sdd.from: UC2, UC3, G6, K9; sdd.decided-by: Council 2026-12-03 {Q137, O136}, Council 2026-12-27 {Q180, O400}; sdd.serves: R112, K13, R184 -->
- **R193** (decided) `spec-controller` never writes a file named
  `realization.md`. A file is recognized as one by its name alone; no front-matter field marks it.
  <!-- ail sdd.from: UC*, G6, K9; sdd.decided-by: Council 2026-12-03 {Q151, O162}; sdd.serves: R190, R189 -->
- **R194** (decided) Which rules need no judgment is a split decision
  of `code-controller`'s Architect. A rule that needs no judgment gives the same answer on every run over the same
  input, the project's own test runner tests it, and the realization cites where it is carried out; how such a rule is
  split out is [`skills/code-controller/code-controller.spec.md`](../../skills/code-controller/code-controller.spec.md)'s (Split). `cyber-agentkit` keeps the craft of writing the script; the
  finding of its `skill` check SHP-3 (a step that applies fixed rules to data is a script, not prose, quoted in
  [evidence.md](../../../../.research/deterministic-extraction/evidence.md) E07) returns through `code-controller`'s
  [Reconcile](../../skills/code-controller/code-controller.spec.md#reconcile) as a split change.
  <!-- ail sdd.from: UC*, G6, K9, conclusion; sdd.decided-by: cyber-sdd#289 {Q135, O338}, Council 2026-12-03 {Q134, O133}; sdd.serves: R184, R190 -->
- **R195** (accepted) The key that joins a project criterion to its
  realization, its citations, and its verdicts is the citation ID: stable, unique to one criterion of one spec, and
  never free text. Its form is [`src/realization/select.spec.md`](../../src/realization/select.spec.md)'s (E1).
  <!-- ail sdd.from: UC*, G6, K9, evidence#F1; sdd.decided-by: cyber-sdd#289 {Q135, O338}, Council 2026-12-03 {Q135, D10}; sdd.serves: R192 -->
- **R208** (decided)
  The Oracle's once-per-collaboration judgment (R189), which stands until one of its inputs changes (R191, R196), is the coverage mark.
  When it finds a collaboration thin, unable to carry out its project criterion, `code-controller` returns that criterion as
  `unevaluated` whatever its test verdicts are. The mark clears when the collaboration is revised and the Oracle no
  longer finds it thin; a mark that has gone stale (R212) still holds its criterion `unevaluated` until the Oracle
  judges the collaboration again. The Oracle still writes no verdict (R116). Where the mark lives, and how it reaches
  `code-controller`, is R212.
  <!-- ail sdd.decided-by: Council 2026-12-03 {Q155, O171}, Council 2026-12-04 {Q160, O178}; sdd.serves: R189, R191, R192 -->
- **R209** (decided) The edges of a realization are
  derived, since the Architect reads them off how the code is split. A newer induction overrides one; an edge the
  Council approves or directs is settled.
  <!-- ail sdd.decided-by: Council 2026-12-03 {Q156, O173}; sdd.serves: K2, R190 -->
- **R212** (decided) The Oracle's thin finding, the coverage mark of R208, is recorded by `spec-controller` as a row in the spec's `verdicts.md`, the record where `spec-controller` records project verdicts. When the workflow asks `code-controller` for project criterion verdicts, it sends the mark with the Ask: the Ask names the project criteria asked for and which of them the mark finds thin, and `code-controller` returns each as R208 says. The row is stale once the realization or the criterion changes (R196).
  <!-- ail sdd.decided-by: Council 2026-12-04 {Q160, O178}; sdd.serves: R189, R191, R192, R196 -->
- **R214** (decided) A test the project's own test runner runs covers a code
  spec's edge when the test decides exactly what the edge says, as when a script subcommand fully decides it, and names
  the edge as R169 says. The Builder that writes the test attests by that name that the test decides the edge; the
  judge that grades the piece (R246) grades whether it does, and the edge check does not. An eval case
  stays the coverage for an edge that needs a model's behavior.
  <!-- ail sdd.decided-by: Council 2026-12-08 {Q169, O191, O79}; sdd.serves: R167, R169 -->
- **R254** (decided) In any repository that uses SDD, each criterion under the Criteria of each spec either has a collaboration graph in that spec's realization, keyed by its citation ID (R195), or is named in that realization's list of untraced criteria. That list is a list of criterion IDs the check reads, not prose. No collaboration graph or untraced entry names an ID that is not a criterion under that spec's Criteria, and every realization section for a criterion holds an edge. `code-controller`'s Write checks this before it returns and fixes what fails, and a repository's verify that runs the check fails on it. The form of the realization's sections and of the list is the check's code spec's.
  <!-- ail sdd.from: UC*, G6, A1; sdd.decided-by: Council 2026-12-14 {D7, D8, Q32, O79}, cyber-sdd#289 {Q125, O315, J357}, Council 2026-12-13; sdd.serves: R112, R190, R195 -->

#### Judges and the Oracle

- **R105** (approved) The Oracle sits at the workflow level and reviews every feature the change touched, across the spec set and the implementation set, against what the product is for; it also sits in each controller, where it checks need (R303). The Architect stays per rung, and checks the structure within one set against the architecture; it keeps structure and level, not need, which the Oracle's check decides (R303). On a change carried up from code, other than a direct edit (K38), the Architect also checks what the spec gained or changed against the project spec and the architecture spec, and the Oracle checks that the project spec and the architecture still hold together with it; a conflict with a settled statement there goes to the Council. What either finds wrong is reconciled: the Oracle's findings by the workflow (R116), the Architect's by its controller. They keep to the change's scope: it is charged only with what it caused (R13), and a wider improvement they see is proposed apart from the change. The Oracle never writes a verdict (R116). At the implementation rung the Architect also plans how the code is split: see R189, R190, and the implementation controller's code spec.
  <!-- ail sdd.from: R230, UC*, G6, G13; sdd.decided-by: Council 2026-11-30 {P27, P33, Q74}, cyber-sdd#304 {Q31, O77}, Council 2026-12-26 {D1, D2, D3, D4, D5, D6}, Council 2026-12-27 {Q180, O400} -->
- **R116** (decided) The Oracle never writes a verdict. Its findings go back through the workflow as
  reconcile work, or to the Council when a settled statement is involved (R53).
  <!-- ail sdd.decided-by: Council 2026-11-30 P27; sdd.serves: R105 -->
- **R117** (decided) The Oracle's instructions are the reference `cyber-sdd.oracle`, which the workflow loads, and each controller loads for the need check (R303), and a repository or user may add to. `spec-controller`'s load of it for its cold spec judge (R247) is a separate load.
  <!-- ail sdd.decided-by: Council 2026-12-08 {Q186, O231, P29}, cyber-sdd#304 {Q31, O77}; sdd.serves: R105 -->
- **R230** (decided) A workflow runs only the actors a criterion places at it: `implement-workflow` runs the Oracle that R105 places at the workflow, and a workflow at which no criterion places an Oracle runs none. This is the workflow seat only; a controller's Oracle seat is R303's.
  <!-- ail sdd.from: UC*, G6; sdd.decided-by: Council 2026-12-09 Q218, cyber-sdd#304 {Q31, O77} -->
- **R245** (approved) Each lens reference states one bar twice: how the producer (K15) builds forward against it, and how the judge (K16) grades backward against it. The builder references (R239), `cyber-sdd.architect`, and `cyber-sdd.oracle` each carry both halves. The default of `cyber-sdd.builder.agent.skill` shows it: its build half is the `skill` skill's create and update, which end only when its check reports no failure, warnings included; its grade half is that check, run by the judge. A repository's or user's copy of a lens reference, whether it adds to the default (R117) or replaces it, changes both halves together, so the producer and the judge read one bar.
  <!-- ail sdd.from: UC14, adr-0038; sdd.decided-by: Council 2026-12-13 P1; sdd.serves: K17, R239 -->
- **R246** (approved) At the implementation gate, a judge (K16) grades each changed piece against its builder and architect bar (K17). Its finding blocks the gate as K9 says. The fresh review that Reconcile asks for on the implementation set is this judge: a piece has one cold reader, not two. The bar on how far a change may reach applies to SDD's own changes, not to a hand edit.
  <!-- ail sdd.from: R112, UC14, adr-0038; sdd.decided-by: Council 2026-12-13 P2, Council 2026-12-26 Q16; sdd.serves: K9, R112, R245 -->
- **R247** (approved) A spec's review, and the structural checks that the script leaves to a reader, are graded by a judge (K16), loading the oracle lens (K17) and the spec-quality criteria, C1 to C10 of `spec-controller`'s [criteria reference](../../skills/spec-controller/references/criteria.md) and the structural checks V7, V8, and V12. The judge returns findings, not a verdict (Q212 O6), as the Oracle, whose lens it loads, does (R116). Its pass counts toward the spec's readiness as K14 says. How readiness ends when judge rounds stop converging is as R309 and R345 say.
  <!-- ail sdd.from: UC14, adr-0038; sdd.decided-by: Council 2026-12-13 {Q212, O6, Q214, O11, P3}, Council 2026-12-14 {Q27, O77}, Council 2026-12-25, Council 2026-12-28 Q205; sdd.serves: K16, R245, K14 -->
- **R248** (approved) The Oracle reviews as a judge (K16) does: it is never the session that wrote the work it reviews. It differs from a judge in what it reads: the whole change at the workflow, against what the product is for (R105), where a judge grades one spec or one piece against that work's bar (R246, R247), so a piece still has one cold reader of its bar. The workflow reconciles the Oracle's findings, and the Oracle writes no verdict (R116), so its findings never block the gate themselves. A thin finding blocks only because `code-controller` then returns its criterion `unevaluated` (R208).
  <!-- ail sdd.from: UC14; sdd.decided-by: Council 2026-12-13 P4; sdd.serves: R105, R230 -->
- **R278** (decided) A judge (K16) always runs on a subagent, never in the session that wrote the work. Where no subagent can be started, no judged pass is recorded and the Council is told.
  <!-- ail sdd.from: UC14, G13; sdd.decided-by: Council 2026-12-14 {Q27, O77}; sdd.serves: K16, R246, R247 -->
- **R249** (approved) By default a judge runs on a different model from the producer's, as v1's ADR-0016 set. Each judge records its model with what it returns, its findings or its verdict, as R65 requires of an eval's judge.
  <!-- ail sdd.from: UC14, adr-0016; sdd.decided-by: Council 2026-12-13 P5; sdd.serves: R246, R247 -->
- **R250** (approved) The Council accepts a departure from a check that is not a criterion by a decided statement in the piece's code spec, naming the check ID and the reason, such as "SHP-3: the v1-source choice stays in prose". The judge reads the code spec as part of its bar, so it does not fail the accepted departure. The statement stands until the Council changes it. It is not a `known-issue` mark (R173), which belongs to a criterion's row.
  <!-- ail sdd.from: UC14; sdd.decided-by: Council 2026-12-13 P6; sdd.serves: R246 -->
- **R251** (approved) When a judge fails a piece, the producer remediates by four rules: it substantiates each finding or marks it `contested` (R274); it names the rule and sweeps for other instances of it; it re-derives the fix from the rule; and it stops on a regression (R274). A finding still failing at R258's cap goes to the Council as R258 says.
  <!-- ail sdd.from: UC14; sdd.decided-by: Council 2026-12-13 P7; sdd.serves: R246, R54, R258 -->
- **R274** (assumed) A finding the producer marks `contested` goes to the Council with the producer's evidence, and it still blocks the gate until the Council rules on it. A regression is a check that passed in the prior round and fails after the fix; when the producer stops on one, the finding goes to the Council with the failing lines, as R258 says.
  <!-- ail sdd.from: R251, R258, UC14.2, G13, judge -->
- **R252** (assumed) R250's acceptance applies to a check the spec judge grades, written in the project or feature spec instead of a code spec, and the spec judge reads it as part of its bar. It is assumed.
  <!-- ail sdd.from: R250, UC14; sdd.decided-by: Council 2026-12-13 P6 -->
- **R253** (derived) The impl-judge's grade of a piece is a verdict (R69), not findings alone: a row that passes or fails the piece, given by a judge (K16) and recorded with its model (R249). It is recorded in the piece's own verdict record and keyed to the piece, not to a criterion ID, since verdict rows of the spec are keyed to criterion IDs; the key's form is `code-controller`'s code spec's. The spec judge's output stays findings, not a verdict (R247).
  <!-- ail sdd.from: R69, R246, R249, UC14 -->
- **R256** (decided) C4, V7: the root project spec of a plugin names its skills, settings, references and files, because repositories type these names to call, customize or find its work. The departure covers the plugin's skills and their steps, such as `spec-controller`'s Write and `code-controller`'s Architect; its settings, such as `flakyReruns`, `cyber-sdd.controllers`, and `cyber-sdd.delegation`; its references and their defaults, `cyber-sdd.builder.<set>[.<variant>]`, `cyber-sdd.oracle`, and `cyber-sdd.architect`; and its artifact files, `realization.md` and `verdicts.md`. The spec judge does not fail these names under C4 or V7.
  <!-- ail sdd.decided-by: Council 2026-12-13 {Q8, O15}; sdd.serves: R252, R250 -->
- **R303** (decided) In every seat the Oracle holds, each change it is asked to make or propose, and each question bound for the Council, first passes the Oracle's need check: what does it serve, which use case, goal, or words of the Council? With no answer, the change is not made and the question is not asked. If its only evidence is a defect, or one result of a defect, the defect is fixed instead. A question that is one case of a more general rule is asked about the rule. In a controller seat, a change not made or a question not asked stays in the controller, and the defect is fixed there; it does not go back through the workflow as reconcile work. A controller applies the check by who reads: a question bound for the Council gets a cold Oracle read before it is asked, by a subagent that did not write it (K31, R248); a change gets the controller's own check as it is made, and the cold judge at the gate grades need through the Oracle's checks. The Oracle holds two seats, with different scopes: in a controller (`spec-controller`, `code-controller`, and a domain plugin's controllers) it judges need against that controller's artifact set; in a workflow where a criterion places the Oracle (R230) it judges need against what the product is for.
  <!-- ail sdd.from: G6; sdd.decided-by: cyber-sdd#304 {Q31, O77, Q32, O80}; sdd.serves: R105 -->
- **R304** (decided) `code-controller` reads `cyber-sdd.oracle` beside `cyber-sdd.architect`, so that its Oracle seat and its Architect seat each read their own bar (R245).
  <!-- ail sdd.from: G6; sdd.decided-by: cyber-sdd#304 {Q31, O77}; sdd.serves: R303 -->
- **R309** (approved) A spec's review goes on until a round returns nothing for the agent to answer (R343), and at most six rounds may fail, or as many as the setting of R344 says. A round fails when it returns something for the agent to answer. What waits for the Council is written under Open questions and fails no round; the spec is not ready while it waits. A program fault whose recorded answer is that the text stands fails no round either, and calls for no other. The first round grades everything the change touched, and each later one only the text changed since the round before, plus any conflict that text causes. R345 says how a review ends. The agent never leaves anything to answer open by itself.
  <!-- ail sdd.from: UC14.2, R247, cyber-sdd#413, R343, R344, R345; sdd.decided-by: cyber-sdd#314 {Q29, O41}, Council 2026-12-26, cyber-sdd#445 {Q210, O456, Q211, O451}; sdd.serves: R247 -->
- **R310** (accepted) When the Council accepts a spec with findings left, the spec is ready on the Council's word: each finding left stays in the spec as an open question the Council keeps open, and the readiness record names those questions and where the Council accepted them, so it is not read as the judge's pass. Once a review has stopped at least once since its count began (R345), the Council's acceptance makes the spec ready whether or not the last reading left anything to answer and whether or not a run of the independent reader is called for, and the readiness record names each item of the spec's intent that the reader has not read as it now stands. Text no judge has read is still not ready.
  <!-- ail from: R309, K14, R247, cyber-sdd#492; sdd.decided-by: Council 2026-12-31 Q9; sdd.serves: K14 -->
- **R334** (approved) A settled statement moves to the code spec only with the Council's approval.
  <!-- ail sdd.from: cyber-sdd#413; sdd.decided-by: Council 2026-12-26 -->
- **R335** (approved) After statements move to the code spec, the judge of the next round also looks for an outcome that was moved out by mistake.
  <!-- ail sdd.from: cyber-sdd#413; sdd.decided-by: Council 2026-12-26 -->
- **R336** (decided) A statement that moves to the code spec leaves the spec and is held in a file beside it, whether or not the feature has a code spec yet; the writer of code specs writes it into one, writing that spec when there is none, and the held statement is dropped only when the code spec statement that says it is named. A script does both moves.
  <!-- ail sdd.from: cyber-sdd#413; sdd.decided-by: Council 2026-12-26 Q216; sdd.why: the Council, asked where a moved statement waits: "yes, use for-code.md and merge 416" -->
- **R337** (assumed) A script refuses a finding of a spec's review that has none of R343's labels, or a case that does not say whether data is at risk, from the first round on.
  <!-- ail sdd.from: cyber-sdd#413, R343 -->
- **R343** (approved) The judge gives each finding of a spec's review one label. The writer cannot change it, nor what the judge says of data at risk. It is a *case* when somebody can get two different results: from two builders who both follow the text, or from the text and the Council's words or a goal. The judge writes the situation, both results, and whether one of them can lose or expose data; unsure counts as yes. A case is also: a statement recorded as settled that says more than the Council's words; an actor or a use case that the text leaves out; and clear text that can lose or expose data, or that adds behavior no goal needs, when neither the Council's words nor a settled statement says it. It is a *program fault* when the text is clear and the program is known to do something else, which the change did not set out to change. It is *inside* when it is only about how the thing works inside. Anything else is *wording*. When the judge is unsure, it is a case. A case is *to answer*, by the agent or by the Council, as R311 to R314 say. A program fault against a settled statement goes to the build as a criterion that is not met; any other is to answer too, and the program is no source for the answer. The statement of an inside finding moves to the code spec, whatever the other findings are, and a settled one only as R334 says. Wording is fixed. A finding the writer disputes is contested (R251).
  <!-- ail sdd.from: UC14, cyber-sdd#436; sdd.decided-by: cyber-sdd#445 {Q210, O456}; sdd.serves: R247 -->
- **R345** (accepted) No text becomes ready that no judge has read. When the text changed after a round that passed and whose count goes on, or after the last round that may fail, a judge that did not write it makes a *closing read*: a round over only that text and any conflict it causes. When it returns nothing to answer, the review passes, and its other findings are listed and left. When it returns something for the agent to answer and more rounds may fail, it is a failed round, and the review goes on. A case for the Council alone waits, as R309 says. When no more rounds may fail, what it returns goes to the Council in one message, each with its two results and a recommendation. The Council answers each, keeps it open, asks for a new count of rounds, which starts with the whole change, or accepts the spec (R310). Whatever the Council answers once no more rounds may fail gets one closing read of its own. What that returns is answered as R343 says, and a judge then checks only that the text says the answer and conflicts with nothing else, until it does. Of these reads, the closing read of the answers included, each that leaves the agent something to answer fails: the agent rethinks after every second failure, as R308 says, and at the fourth failure, or at the number R344 sets when that is smaller, what is left goes to the Council again. Once a review has stopped since its count began, the Council may accept the spec also with nothing left to answer. A passing reading that called for no edit, with nothing waiting for the Council, ends the count, also in a review that had stopped. That end comes only when the first round over text changed outside Open questions is recorded, not at the pass, so the stop and the Council's acceptance stay available until then. That round is the first of a new count, at zero, and grades what changed, not everything.
  <!-- ail from: UC14.2, R343, R344, cyber-sdd#492; sdd.decided-by: cyber-sdd#445 {Q210, O456, Q213, O458}, Council 2026-12-31 {Q4, Q5, Q9}; sdd.serves: R247 -->
- **R347** (derived) A review stops when what a read leaves goes to the Council as R345 says: after the last round that may fail, and, once the Council has answered, on a case for the Council alone or at the last failure R345 allows those reads. Each time the Council answers, those failures are counted from zero. A case that only waits while more rounds may fail stops nothing. Besides the passing reading R345 names, a count of rounds ends when the spec is recorded ready, on the Council's acceptance too, and when the Council asks for a new count or changes direction.
  <!-- ail from: R345, R309; sdd.serves: R247 -->

#### Entry point and workflows

- **R70** (decided) A controller returns the same reply whether the workflow calls it
  in-session or on a subagent (R243).
  <!-- ail sdd.from: R216, UC*, G1, G2, G3; sdd.decided-by: Council 2026-12-08 {Q176, O209} -->
- **R216** (decided) Of the
  skills that carry a change to a feature, the entry point, the workflows, and the controllers, only the entry point takes input from the Council. The workflows and the controllers are called by name only and are not
  user-invocable: each one's description matches no request, and none is in the Council's command list. How a skill's
  front matter does this is the skills' code spec's. The Council's words, where project and code criteria, intent, and
  fixes are rarely told apart, are sorted in one place, the entry point, before any controller or workflow is called. A
  controller has no mode of its own that acts as the workflow for its set.
  <!-- ail sdd.decided-by: Council 2026-12-08 {Q176, O209, P42, Q181, O219}, Council 2026-12-09 {Q221, O332}; sdd.serves: R105 -->
- **R221** (decided) The plugin's main entry point is `/cyber-sdd:sdd`. A skill named after its plugin is that plugin's main entry point. It takes a request (a prompt) or a direct edit to any set. A direct edit goes to the set's controller, which checks it within the set, and one of the code to the workflow that owns `{code}` instead (K38). A lookup over the declarations, not a judgment, picks up every workflow that reads or owns a set the request or edit touches. A touched input set is placed by its own controller (R228); only a set beyond a workflow's input sets, which it cannot write, is routed to the workflow that owns it, or raised as an obligation (R257) where none does. A workflow is not reached by the Council: it is a skill called by name only (R216), and what the lookup reads is its declaration of the sets it reads and the sets it owns, kept with the skill, not a description; the declaration's form is the skills' code spec's. So the skills that carry a change to a feature have one entry point, `/cyber-sdd:sdd`, as R216 says.
  <!-- ail sdd.from: R227, R231, UC*, G11; sdd.decided-by: Council 2026-12-08 {Q190, F95}, Council 2026-12-09 {Q225, O340}, Council 2026-12-26 {D1, D2, D3, D4, D5, D6}, Council 2026-12-27 {Q180, O400} -->
- **R222** (decided) Workflows are narrow: one
  workflow per input set and owned group of sets (R224). A workflow that carries one policy over a chain of sets exists only where the Council
  directs one (ADR-0039). They are:

  | Workflow | Reads | Owns |
  | --- | --- | --- |
  | `implement-workflow` | `{spec}` | `{code, agent}` |
  | Spec from PRD, unbuilt ([cyber-sdd#248](https://github.com/cyberuni/cyber-sdd/issues/248)) | `{PRD}` | `{spec}` |
  | Spec from Mockups, unbuilt ([cyber-sdd#249](https://github.com/cyberuni/cyber-sdd/issues/249)) | `{mockups}` | `{spec}` |
  | Mockups from PRD, unbuilt ([cyber-sdd#250](https://github.com/cyberuni/cyber-sdd/issues/250)) | `{PRD}` | `{mockups}`, once cyber-sdd#250 settles it (R225) |

  Mockups from PRD is built by [cyber-sdd#250](https://github.com/cyberuni/cyber-sdd/issues/250), which settles
  whether it can write the mockups (R225). R221's routing treats an unbuilt workflow as owning no set, so a change
  routed to a set only an unbuilt workflow would own is raised as an obligation (R257) (derived, from R225).

  A workflow never writes its inputs, so `implement-workflow` cannot rewrite the spec to fit the code. A workflow writes a
  change into the sets it owns only when the sets it reads hold the criteria the change's intent implies; otherwise it
  writes nothing in its own sets and routes the change as below. Each controller induces the statements of its own set only. No
  workflow runs backward. A change that starts in the code, other than a direct edit (K38), reaches the spec by placement: `spec-controller` places the
  statements derived from it (R228). It reaches a set above the spec, the mockups or the PRD, by routing: the workflow
  that reads that set routes the change's root intent, the intent the Council stated for it, unchanged, to the
  workflow that owns the set, or raises it as an obligation (R257) where no workflow owns it. A workflow's strain
  policy is what it does with a change whose intent its input sets do not hold; `implement-workflow`'s is spec-first: a code change whose intent the spec does not hold waits until the spec holds it and, unless it is a direct edit (K38), is ready (R228, R231). Rationale:
  [ADR-0039](../../../../docs/adr/0039-sdd-v2-workflows-are-narrow.md).
  <!-- ail sdd.from: UC2, UC3, UC9, G2, G3; sdd.decided-by: Council 2026-12-08 {Q204, O297, Q206, O300, Q207, O302}, Council 2026-12-14 {Q16, Q21, O54}, Council 2026-12-27 {Q180, O400}; sdd.serves: R221 -->
- **R223** (decided) The repository's verify fails when a skill or spec of the plugin
  addresses to a workflow an operation that a controller's spec declares for workflows to call; a controller's own
  declaration of its operations does not count. Verify decides this without running a skill,
  and the form of its line test is the check's code spec's. The rule covers every workflow R222's table names
  (from G16, UC17).
  <!-- ail sdd.from: UC17.2, G16; sdd.decided-by: Council 2026-12-08 {Q204, O297} -->
- **R227** (decided) The entry point is not a router. It reads a request as prose, works out its intent, and finds the sets the intent touches by asking each set's controller; it never picks a path by a verb or a keyword in the request. Its arguments are `help`, `check`, `status`, `save`, `resume`, or a prompt: `help`, `check`, `status`, `save`, and `resume` are the only words it routes by, each only when it is the whole argument, except that `check` and `status` may be followed by the name of a feature. `help`, `check`, and `status` change nothing, and no argument is read as `help`; `save` and `resume` stop and continue work on a feature as the session spec says. Any other argument is a prompt. Create, update, deprecate, and delete are kinds of intent, not commands.
  <!-- ail sdd.from: R221, UC*, G11, cyber-sdd#390; sdd.decided-by: Council 2026-12-09 {Q219, O321}, Council 2026-12-25 Q60 -->
- **R228** (decided) A change that starts in the code, other than a direct edit (K38), reaches the spec: the statements `code-controller` induces from it are placed in the spec by `spec-controller`, each as derived, and a conflict with a settled statement goes to the Council. `implement-workflow` writes no statement itself; the placement is `spec-controller`'s, so `implement-workflow` still never writes its inputs.
  <!-- ail sdd.from: R222, UC3, G3, G7; sdd.decided-by: Council 2026-12-09 {Q215, O313}, Council 2026-12-27 {Q180, O400} -->
- **R231** (decided) A change to a set is checked within that set before it affects any other rung: a change to the spec set by its readiness (K14), and a change to the implementation set by `code-controller`'s Reconcile and then the gate of the code spec it touches (K9, K13), or for a direct edit of the code as K39 says. For every other change the set's check runs first, and only a change that passes it is picked up by the workflows that read or own the set, by R221's lookup. A change that fails the check stays in its set, and its findings go to the Council. So spec work on a new feature runs the spec's readiness check, and `implement-workflow` builds from the spec only once it is ready. A workflow may carry a change up into the spec at any time, and builds only from a ready spec.
  <!-- ail sdd.from: R221, UC9, UC2.4, G1; sdd.decided-by: Council 2026-12-09 {Q220, O330, Q230, O354}, Council 2026-12-26 {D1, D2, D3, D4, D5, D6, D8, O318, O319}, Council 2026-12-27 {Q180, O400} -->
- **R232** (decided) The changes that run their set's check (R231) before any workflow lookup are `spec-controller`'s Write for a new feature, an update, a repair after a missed need, a deprecation, or a deletion. A direct edit of the code goes to the lookup at once (K38). So does starting a feature from its code, with no check first, since it has no criteria yet, once `code-controller` has induced what the code means: `spec-controller` places that in `{spec}` (R228), the spec is checked for readiness, and only then are the tests and code brought in line. Build-along ([ADR-0038](../../../../docs/adr/0038-sdd-v2-absorbs-sdd-v1-by-porting-the-loop-and-gates.md)) may run at any point, before the spec is ready too: an agent builds one implementation or several, outside any workflow, to inform a decision the spec has not made, and what it shows goes to `spec-controller`'s Write. While the spec is not ready, no lookup, Reconcile, or gate runs on build-along code, and none of it is carried into a workflow. Once the spec is ready, the agent working on the change removes the code the spec does not hold, and the rest of the code built along passes `code-controller`'s Reconcile and the project's script.
  <!-- ail sdd.from: R231, UC*, UC3, UC9, G1, G3; sdd.decided-by: Council 2026-12-09 {Q224, O338, Q230, O354}, Council 2026-12-14 Q23, Council 2026-12-26 {D1, D2, D3, D4, D5, D6}, Council 2026-12-27 {Q180, O400}; sdd.serves: R221 -->
- **R238** (decided) What R231 and R232 check on a changed spec set before any workflow runs is spec readiness as K14 defines it, not the gate
  of K9 and R112. `spec-controller` checks it by script; the judging itself stays the judge's (R247).
  <!-- ail sdd.from: R231, R232, UC9, UC10, UC2.4, G7; sdd.decided-by: Council 2026-12-09 {Q230, O354}, Council 2026-12-13 {Q214, O11}; sdd.serves: K14, R221 -->
- **R265** (decided) A conflict with a
  settled statement that `spec-controller` returns for the Council is also written as an open question of the spec,
  naming each statement in it but not writing the conflicting one, and is removed when the Council answers, so
  readiness sees it.
  <!-- ail sdd.from: R238, UC9, UC10, G7; sdd.decided-by: Council 2026-12-09 {Q231, O357}; sdd.serves: K14 -->
- **R266** (decided) `spec-controller` writes, and its check passes, one format of a spec, the format of this project's own specs, so what `sdd` asks for is what readiness accepts. The format is [`src/spec/folder-check.spec.md`](../../src/spec/folder-check.spec.md)'s (E20 to E26).
  <!-- ail sdd.from: R238, UC9, UC10, G7; sdd.decided-by: Council 2026-12-09 {Q232, O361}, Council 2026-12-22 {Q15, O17}, Council 2026-12-25; sdd.serves: K14 -->
- **R267** (decided) An open question the Council keeps open, or one that only asks to confirm an assumed statement, is marked in its text; one on other text than the statements graded is told apart by the IDs it names. So the script needs no judgment. The marks are [`src/spec/folder-check.spec.md`](../../src/spec/folder-check.spec.md)'s (E21 to E23, E27).
  <!-- ail sdd.from: R238, UC9, UC10, G7; sdd.decided-by: Council 2026-12-09 {O362, Q233}, Council 2026-12-26; sdd.serves: K14 -->
- **R327** (decided) A TDD mode enforces the red-green refactoring cycle.
  <!-- ail sdd.from: R221; sdd.decided-by: Council 2026-12-26 -->
- **R328** (decided) In TDD mode one cycle is one criterion, its tests together.
  <!-- ail sdd.from: R221; sdd.decided-by: Council 2026-12-26 -->
- **R329** (accepted) In TDD mode the builder itself does each refactor step as the Architect, with no separate agent: it improves the structure of what the change built, or records why nothing needs it, and restructures nothing outside the change's reach.
  <!-- ail sdd.from: R221; sdd.decided-by: Council 2026-12-26 -->
- **R330** (accepted) In TDD mode the gate replays every step, and the skills' eval cases are not covered.
  <!-- ail sdd.from: R221; sdd.decided-by: Council 2026-12-26 -->
- **R331** (derived) A request names TDD mode, or the mode setting makes it the project's default; a request about TDD does not pick it, saved TDD work resumes as TDD, and with neither nothing changes.
  <!-- ail sdd.from: R221 -->
- **R332** (derived) A script runs the tests and commits each step, and the gate runs its check: a red step that failed to load, a test changed between red and green, a step missing or out of order, and a refactor with a failing test or with neither a change nor a reason each fail it.
  <!-- ail sdd.from: R221 -->
- **R333** (derived) help, the README, and the docs site say what TDD mode is, when it is worth its cost, and that the default forces no cycle.
  <!-- ail sdd.from: R221 -->

#### Plugin, controllers, and settings

- **R175** (decided) A setting that is a value, such as a number or a flag, lives in layered config files:
  the repository's file, over the user's file, over the plugin's defaults, so the first layer that sets a value
  answers; a value setting has no managed layer. Where each file sits is the config piece's code spec's. A
  setting that is instructions stays a reference, a reference setting, layered by the `reference` skill's tiers
  ([cyber-agentkit reference K1](https://github.com/cyber-uni/cyber-agentkit/blob/main/packages/cyber-agentkit/.agents/spec/reference/README.md)): a managed copy, an administrator's
  for the running harness, answers over the repository's, the repository's over the user's, and the user's over the
  plugin's default. `config-sdd` changes both.
  <!-- ail sdd.from: R213, UC15, UC15.1, G14; sdd.decided-by: Council 2026-12-01 Q106, Council 2026-12-04 {Q161, O185} -->
- **R188** (decided) `/cyber-sdd:sdd save` and `/cyber-sdd:sdd resume` save and resume the work through a checkpoint skill of a plugin that sdd declares as a plugin dependency, as it declares `cyber-agentkit` for building skills (R240); which plugin and skill is the [session](session/README.md) spec's. Such a plugin supplies a tool, not a domain, so R220's limit on domain plugins does not cover it.
  <!-- ail sdd.from: session#{UC6, UC7}; sdd.decided-by: Council 2026-12-03 {Q132, O125} -->
- **R213** (decided) `implement-workflow` resolves its controllers by the setting `cyber-sdd.controllers`, which defaults to `cyber-sdd:spec-controller` and `cyber-sdd:code-controller`, and calls each controller by name. An eval case can then run the workflow with the controllers' replies fixed (R244), so the implement evals test the call shapes and the handling of the replies, the contract, and not the controllers again. `cyber-sdd.controllers` is a reference setting, layered as R175 says.
  <!-- ail sdd.from: UC17, UC17.1, G16; sdd.decided-by: Council 2026-12-04 {O181, Q161, O185}, Council 2026-12-11 {Q254, O410}; sdd.serves: R70 -->
- **R220** (decided) The plugin is `sdd`, the software-development
  plugin for every member of a team, whether PM, designer, engineer, or writer. The unit a person installs is the
  domain, not the actor. The plugin holds every workflow and
  controller for building software: one controller per owned group of sets (R224) and the workflows R222 lists,
  each a skill of its own, named as [`skills/skills.spec.md`](../../skills/skills.spec.md) says. It depends on truss (K27) for the engine and
  contracts, and on no other domain plugin.
  <!-- ail sdd.from: UC15, G14; sdd.decided-by: Council 2026-12-08 {Q197, O260, Q198}, Council 2026-12-14 {Q21, O54}; sdd.serves: R105 -->
- **R224** (decided) The plugin's controllers include `spec-controller` and `code-controller`. There is one controller per owned group of sets, never one per technology: the sets one workflow owns are one group, so `{code, agent}`, which `implement-workflow` owns, has one controller. `code-controller` builds each kind of artifact by a method reference for that kind, generalizing `cyber-sdd.builder.agent.skill`, which a repository changes with the `reference` skill's customize. A repository's override of a method reference never changes how checks run or which tests a criterion selects. A set with criteria of its own and a check of its own (R231), rather than a share of a group's gate, is a group of its own and gets its own controller, as the mockups would once a workflow owns them (R225).
  <!-- ail sdd.from: UC15, UC15.2, G14; sdd.decided-by: Council 2026-12-08 {Q191, O257, Q200, O267}, Council 2026-12-14 {Q21, O54}; sdd.serves: R220 -->
- **R239** (decided) The method references of R224 are the Builder's instructions, named `cyber-sdd.builder.<set>[.<variant>]`, beside the role references `cyber-sdd.oracle` and `cyber-sdd.architect`. The kind is the set; a variant names a craft that differs inside one set. Each reference says how the Builder builds or changes that kind, not only which skill to use. A stack, such as React, TypeScript, or Python, is no kind: the Builder reads it from the repository, and a repository's override of a reference may say how each part of the repository is built. How checks run and which tests a criterion selects stay outside every reference (R224).
  <!-- ail sdd.from: R224, UC15, G14; sdd.decided-by: Council 2026-12-09 {Q234, O367, Q236, O371, Q237}; sdd.serves: R220 -->
- **R240** (decided) `{agent}` is a set, the agent configuration: skills, `AGENTS.md`, subagents, and commands. A skill is prose, too different from code to be a variant of `{code}`, so its reference is `cyber-sdd.builder.agent.skill`, whose default is the `skill` skill of `cyber-agentkit`. `code-controller` controls `{code, agent}`, the one group of sets `implement-workflow` owns (R222, R224), its Builder taking each piece's reference by the piece's set and variant.
  <!-- ail sdd.from: R224, R225, R257, UC15, G14; sdd.decided-by: Council 2026-12-09 {Q237, Q239, O378}, Council 2026-12-14 {Q21, O54} -->
- **R241** (decided) Tests are not a set. Each set carries its own tests, written by its `.test` variant: `cyber-sdd.builder.code.test` for the code's tests, and `cyber-sdd.builder.agent.test` for a skill's evals, whose default derives from `cyber-sdd.builder.agent.skill`: it adds no step, since the method that reference names writes the evals with the skill.
  <!-- ail sdd.from: R223, UC15, G14; sdd.decided-by: Council 2026-12-09 {Q240, Q242, O384} -->
- **R243** (decided) by default (the `cyber-sdd.delegation` setting, R263), a workflow calls its controllers on a subagent where the harness can spawn one, and in-session otherwise. The in-session fallback is for controllers only; a judge never runs in-session (R278). Either way, a controller's reply returns to the workflow as data and never ends the workflow's run.
  <!-- ail sdd.from: UC15, G14; sdd.decided-by: Council 2026-12-11 {Q258, O419}, Council 2026-12-14 {Q27, O77}; sdd.serves: R213, R70 -->
- **R244** (decided) a stubbed controller returns canned replies and does
  no work. A stubbed eval case checks only which calls the workflow makes and in what order, never a file effect a
  controller would have had; whether the work comes out right is tested in cases that run the real controllers.
  <!-- ail sdd.from: UC17.1, G16; sdd.decided-by: Council 2026-12-11 {Q259, O420}; sdd.serves: R213 -->
- **R255** (decided) Each controller's Reconcile returns each statement of its rung that contradicts another statement of the rung or of another rung, with the change it made or the conflict it returns for the Council (R53); that is reconcile work, not the gate (K9), except that the fresh review of the implementation set is R246's judge. Whether the rung's use cases and criteria still serve its intent is the Oracle's lens (R105); a change or question the controller would raise passes the Oracle's need check first (R303), not the controller's own judgment.
  <!-- ail sdd.from: UC*, G2, G3; sdd.decided-by: Council 2026-11-30 {Q77, P26}, Council 2026-12-13 {O8, P2}, cyber-sdd#304 {Q31, O77} -->
- **R259** (derived) a layer of a reference that cannot be read is passed over, the next layer that loads answers, and the plugin's bundled default answers last; when the load itself cannot run, the skill that needs the reference reads its bundled default. A loaded `cyber-sdd.controllers` that names a skill not installed is R260's.
  <!-- ail sdd.from: UC15.5, G14, https://github.com/cyber-uni/cyber-agentkit/blob/main/packages/cyber-agentkit/.agents/spec/reference/resolve/README.md, https://github.com/cyber-uni/cyber-agentkit/blob/main/packages/cyber-agentkit/skills/reference/references/load.md, implement-workflow-skill, sdd-skill, code-controller -->
- **R260** (assumed) when `cyber-sdd.controllers` names a skill that is not installed, the workflow calls none of its controllers, not even those whose names resolve, and records no verdict, and the Council is told which name did not resolve. When `cyber-sdd.workflows` names one, that workflow does not run and no other skill runs in its place, and the Council is told which name did not resolve. The other workflows of the request still run.
  <!-- ail sdd.from: UC15.6, G14 -->
- **R261** (derived) a `flakyReruns` value outside R172's bound, or a `specReviewRounds` value outside R344's, is never used: setting it writes nothing and returns the reason, and a layer whose file holds it is passed over, so the next layer that sets a valid value answers.
  <!-- ail sdd.from: UC15.7, G14, R172, R175, config#{UC1, UC2.1}, R344 -->
- **R263** (derived) `cyber-sdd.delegation` is a reference setting (R175), shared by every skill of the plugin, that says for each kind of work whether it runs in the session or on a subagent, and on which model. Its default keeps talking with the Council and assigning approved, decided, and accepted states in the session; calls a controller as R243 says; writes a spec's middle and criteria, builds, and induces on a subagent on a mid-tier model; and judges an eval on a subagent with no context from the session, on the session's model.
  <!-- ail sdd.from: UC15, G14, sdd-skill, sdd-delegation-default; sdd.decided-by: cyber-sdd#388 {Q57, O120}; sdd.serves: R243 -->
- **R264** (approved) No method reference names how `AGENTS.md`, subagents,
  or commands are built, and none stands in for one: the Builder builds them with no method reference.
  <!-- ail sdd.from: R240, UC15, G14, code-controller; sdd.decided-by: Council 2026-12-14 {Q24, O61} -->
- **R344** (approved) The number of rounds of a spec's review that may fail is the value setting `specReviewRounds` (R175), a whole number of at least 1, and six by default. A count keeps the number it began with. An agent changes the setting only when the Council asks. The setting decides only when the rest goes to the Council: not what is a case, who answers it, that a judge reads every change, or the limit of any other check.
  <!-- ail sdd.from: R175; sdd.decided-by: cyber-sdd#445 {Q210, O456, Q211, O451}; sdd.serves: G14 -->

#### Sets no workflow owns, and persisted sets

- **R225** (decided) A workflow owns a set only if it can write
  it. No workflow owns `{PRD}`. Whether a workflow can write `{mockups}` is settled when
  [cyber-sdd#250](https://github.com/cyberuni/cyber-sdd/issues/250) builds Mockups from PRD (R222). Until then no
  workflow owns `{mockups}`, so a change that reaches it is raised as an obligation (R257).
  <!-- ail sdd.from: UC3, UC16.1, G3, G15; sdd.decided-by: Council 2026-12-08 {Q208, F98}, Council 2026-12-14 Q16 -->
- **R226** (decided) A persisted set (K20) on the project's tracker, the issue or epic that holds the work (R277), is updated at each transition (K21). A checkpoint is not: only `/cyber-sdd:sdd save` writes it (K26, the [session](session/README.md) spec).
  <!-- ail sdd.from: UC16, G15; sdd.decided-by: Council 2026-12-08 {Q205, O299, Q210, O304}, Council 2026-12-14 {Q28, O72}; sdd.serves: R221 -->
- **R277** (assumed) The issue or epic that holds the work is the
  one the Council names in the request; failing that, the one the change's pull request links. When neither exists, no
  tracker write is made and the hand-off says so. Which link answers when a pull request links several, what holds the
  work before a pull request exists, and whether it persists across runs are settled by the tracker set's design,
  [cyber-sdd#279](https://github.com/cyberuni/cyber-sdd/issues/279).
  <!-- ail sdd.from: UC16, G15; sdd.decided-by: Council 2026-12-14 {Q28, O72, F2, F3}, cyber-sdd#279 -->
- **R273** (assumed) An update at a transition sets the status of the issue or epic
  that holds the work (R277) and adds a comment naming the transition.
  <!-- ail sdd.from: R226, R270, UC16, G15; sdd.decided-by: Council 2026-12-14 {Q28, O72} -->
- **R268** (decided) A change that moves up (K28) does so without waiting for a transition: a set a workflow owns is written by that workflow (R222, R225), and a set no one writes is raised as an obligation (R257). A change that moves up from `{code, agent}` to `{spec}` is not written by a workflow that owns `{spec}`: `spec-controller` places the statements derived from it (R228), or for a direct edit the agent that carries it (K38). When R277 finds an issue or epic that holds the work, the entry point (R271) updates its record, but a PRD the epic contains is not written.
  <!-- ail sdd.from: R226, UC16.2, G15; sdd.decided-by: Council 2026-12-08 {Q205, O299, Q210, O304}, Council 2026-12-14 {Q28, O72, F4, F5}, Council 2026-12-27 {Q180, O400}; sdd.serves: R225, R257 -->
- **R269** (decided) A run's tracker
  comments are approved once, at the start of the run, not at each comment.
  <!-- ail sdd.from: R226, UC16, G15; sdd.decided-by: Council 2026-12-08 {Q205, O299, Q210, O304} -->
- **R270** (assumed) The Council gives R269's approval through the entry point, and it covers
  every tracker write of the run, comments and updates of a body or a status alike. When the Council declines it, the
  run writes nothing to the tracker and goes on, and the hand-off names each write not made (R262).
  <!-- ail sdd.from: R269, UC16, G15 -->
- **R271** (assumed) The entry point writes every tracker update and every obligation
  (R257), since it is the one skill that holds the run and talks with the Council.
  <!-- ail sdd.from: R226, R216, UC16, G15 -->
- **R272** (approved) The pull request events that are transitions are
  the opening, merging, or closing of a pull request that links the work's issue or epic (R277); each is written to that
  issue or epic by the first run of the plugin on the work that finds it.
  <!-- ail sdd.from: R226, UC16, G15; sdd.decided-by: Council 2026-12-14 {Q25, O64, Q28, O72, F4} -->
- **R242** (decided) `{docs}` is the product's documentation:
  website content, blog posts, user guides, and manuals. JSDoc and code comments are part of `{code}`. No
  workflow owns `{docs}`, so a change that reaches it is raised as an obligation (K23).
  <!-- ail sdd.from: UC16.1, G15; sdd.decided-by: Council 2026-12-09 {Q234, O367, Q238, Q241, O382} -->
- **R257** (decided) A change that reaches any set that no
  workflow owns and the entry point does not write (R271), `{PRD}` and `{docs}` included, is raised as an obligation
  to a person and is not written.
  <!-- ail sdd.from: UC16.1, G15, R242; sdd.decided-by: Council 2026-12-08 {Q208, F98} -->
- **R262** (assumed) when a tracker write the run makes, an update or an obligation
  (R257), is refused, or the tracker cannot be reached, the work goes on, and the hand-off names each write not made,
  so an obligation the tracker did not receive still reaches the Council.
  <!-- ail sdd.from: UC16.3, G15, R226, R257, R268 -->

### The plugin's use cases

(assumed) Moved from [implement](implement/README.md) with their states, IDs, and history, as the plugin's use cases, realized
by the composition of `sdd`, `spec-controller`, `implement-workflow`, and `code-controller`,
and read as [Use cases](#use-cases) says. Their realization is [realization.md](realization.md), keyed by the bare criterion ID, `R<n>` (spec-integrity R505).
<!-- ail sdd.decided-by: Council 2026-12-09 {Q226, O346} -->

#### UC1

- **R6** (derived) when the Council asks for a new feature and states its intent in prose, the result is a
  complete change (K9) that holds the new feature's spec and its implementation.
  <!-- ail sdd.from: UC1, G1 -->
- **R7** (derived) the result of creating a feature names each unsettled statement the feature rests on
  (each one that its criteria or implementation was derived from), beside its purpose and its goals.
  <!-- ail sdd.from: UC1, G6 -->
- **R8** (derived) when the intent for a new feature overlaps an existing feature, the Council is asked
  whether to update that feature or create a new one.
  <!-- ail sdd.from: UC1.1 -->
- **R9** (derived) when the intent for a new feature conflicts with a settled statement of another
  feature, the conflict goes to the Council.
  <!-- ail sdd.from: UC1.2, G7 -->
- **R10** (derived) when the intent for a new feature is too vague to state a single purpose, the Council is
  asked to narrow it, or to split it into several features.
  <!-- ail sdd.from: UC1.3 -->
- **R11** (derived) when the Council restates or clarifies what it wants after a created feature missed
  its need, its words are placed as the parent's R1 says and run as an update of that feature.
  <!-- ail sdd.from: UC1.5, G2 -->
- **R12** (derived) when every criterion of a created feature passed and the result still missed the
  Council's need, the repair goes to the feature's intent or its criteria, not to the implementation alone.
  <!-- ail sdd.from: UC1.5 -->

#### UC2

- **R14** (derived) when the Council edits, adds, removes, or approves a statement in a feature's spec, or
  states in prose a change to one, the result is a complete change (K9) that holds the edit, and the implementation
  follows it.
  <!-- ail sdd.from: UC2, G2 -->
- **R15** (derived) after an edit of a statement, each statement the Council edited is approved, and each
  unsettled statement derived from one is revised to agree with it; a settled derived statement goes to the Council,
  as in UC2.1.
  <!-- ail sdd.from: UC2, G2 -->
- **R16** (derived) the result of an update by statement edit gives the Council the statements it edited and
  the result to judge.
  <!-- ail sdd.from: UC2, G6 -->
- **R17** (derived) when an edit conflicts with another settled statement of the same feature, the
  conflict goes to the Council before the edit is checked against other features.
  <!-- ail sdd.from: UC2.1, G7 -->
- **R18** (derived) when an edit conflicts with a settled statement of another feature, the conflict goes
  to the Council.
  <!-- ail sdd.from: UC2.2, G7 -->
- **R19** (derived) when an edit conflicts with an unsettled statement, the agent revises that unsettled
  statement as K7 allows and records that it overrode it.
  <!-- ail sdd.from: UC2.3, K7 -->
- **R20** (derived) when an edit to a spec is a conservative change, such as a rewording or a split, the
  spec changes and is ready (K14), and the implementation does not change.
  <!-- ail sdd.from: UC2.4, K11 -->
- **R21** (derived) when an edit changes a feature's purpose so far that it no longer describes that feature,
  the Council is asked whether to update this feature or create a new one.
  <!-- ail sdd.from: UC2.5 -->
- **R71** (assumed) when the Council names a feature to update by statement edit and the feature does not exist, the
  Council is told and nothing changes.
  <!-- ail sdd.from: UC2.7 -->

#### UC3

- **R22** (derived) when the Council has edited a feature's implementation and asks for the spec to follow,
  the result is a complete change (K9) in which each statement newly derived from the edit is reconciled with the
  spec.
  <!-- ail sdd.from: UC3, G3 -->
- **R23** (derived) the result of an update by implementation edit gives the Council the statements that
  changed and the result to judge.
  <!-- ail sdd.from: UC3, G6 -->
- **R24** (derived) when a statement derived from an implementation edit conflicts with a settled
  statement, the conflict goes to the Council, and the outcome is either that the edit is kept and the new statement
  is approved, or that the settled statement is kept and the edit is undone.
  <!-- ail sdd.from: UC3.1, G7 -->
- **R25** (decided) A purpose or goal derived from an implementation goes to the
  Council for approval before the spec's readiness check (K14).
  <!-- ail sdd.from: UC3.2, UC10, G7 -->
- **R26** (derived) when an implementation edit is a conservative change, such as a refactor, no settled
  statement changes, and only the implementation gate runs.
  <!-- ail sdd.from: UC3.3, K11 -->
- **R27** (derived) when a statement derived from an implementation edit conflicts only with unsettled statements, each conflict is settled as R338 to R341 say, and the agent records each statement it changed.
  <!-- ail sdd.from: UC3.4, R180; sdd.decided-by: Council 2026-12-26 {Q127, O292, Q128, D7, O301} -->
- **R28** (derived) when the Council edited statements and the implementation in the same change, the result
  is one reconciled state in which the spec and the implementation agree and each statement the Council edited is
  approved.
  <!-- ail sdd.from: UC3.5 -->
- **R75** (assumed) when the Council names a feature whose implementation it edited and the feature does not exist, the
  Council is told and nothing changes.
  <!-- ail sdd.from: UC3.6 -->
- **R76** (assumed) when an implementation edit induces no statement, the Council is told and the spec does not change.
  <!-- ail sdd.from: UC3.7 -->
- **R77** (assumed) when a feature has no spec yet, the first statements derived from its implementation become its
  spec, and its purpose and goals go to the Council as in R25.
  <!-- ail sdd.from: UC3.8 -->
- **R276** (assumed) when the Council does not approve a purpose or goal derived from an implementation
  edit, the edit is kept only with a purpose or goal the Council approves, or it is undone.
  <!-- ail sdd.from: UC3.9, G7 -->

#### UC4

- **R29** (derived) when the Council deprecates a feature, the feature's spec is marked deprecated and names
  its replacement, if one was named.
  <!-- ail sdd.from: UC4, G4 -->
- **R30** (derived) after a feature is deprecated, the feature still works: its criteria keep the verdicts
  they had before.
  <!-- ail sdd.from: UC4, G4 -->
- **R31** (derived) after a feature is deprecated, a later agent
  reading the feature's spec can tell that the feature is going.
  <!-- ail sdd.from: UC4, G8, deprecate -->
- **R32** (derived) when the replacement the Council names for a deprecated feature does not exist, the
  Council is asked whether to create it first or deprecate without it.
  <!-- ail sdd.from: UC4.1 -->
- **R33** (derived) when other features depend on a feature being deprecated, the Council is shown which, and
  the deprecation goes ahead.
  <!-- ail sdd.from: UC4.2 -->
- **R34** (derived) when the Council asks to deprecate a feature that is already deprecated, the Council is
  told and nothing changes, unless it names a different replacement.
  <!-- ail sdd.from: UC4.3 -->
- **R72** (assumed) when the Council names a feature to deprecate and the feature does not exist, the Council is told
  and nothing changes.
  <!-- ail sdd.from: UC4.4 -->
- **R73** (derived) when the Council deprecates a feature, the result is a complete change (K9).
  <!-- ail sdd.from: UC4, G4, K9 -->

#### UC5

- **R35** (derived) when the Council deletes a feature, the result is a complete change (K9) in which the
  feature's spec, implementation, and tests are gone.
  <!-- ail sdd.from: UC5, G5 -->
- **R36** (derived) after a feature is deleted, no other spec or implementation refers to the deleted
  feature's spec, implementation, or tests.
  <!-- ail sdd.from: UC5, G5 -->
- **R37** (derived) when a settled statement of another feature depends on a feature being deleted, the
  conflict goes to the Council.
  <!-- ail sdd.from: UC5.1, G7 -->
- **R38** (derived) when only an unsettled statement or an implementation of another feature depends on a
  feature being deleted, the agent revises that unsettled statement as K7 allows, records that it did, and it is reconciled as an implementation edit is
  (R22).
  <!-- ail sdd.from: UC5.2, UC3 -->
- **R39** (derived) when the Council deletes a feature that was not deprecated first, the Council is warned,
  and the deletion goes ahead.
  <!-- ail sdd.from: UC5.3 -->
- **R40** (derived) when part of a deleted feature's implementation is shared with another feature, only the
  part no other feature uses is removed.
  <!-- ail sdd.from: UC5.4 -->
- **R74** (assumed) when the Council names a feature to delete and the feature does not exist, the Council is told and
  nothing changes.
  <!-- ail sdd.from: UC5.5 -->

#### UC*: every use case

- **R54** (derived) when a gate fails, the agent revises unsettled statements (as K7
  allows) or the implementation, and a fix that needs a settled statement changed goes to the Council; once the
  revisions reach R78's, R258's, or R275's cap, it stops revising (UC1.7). It revises an
  unsettled statement only with evidence that the statement, not the code, was wrong, and lists each such revision in
  the hand-off (UC1.4).
  <!-- ail sdd.from: UC1.4, UC1.7, UC2.6, G7 -->
- **R78** (approved) when a gate still fails after four failed revisions of the same test failure, the failure goes to the Council with the failing lines.
  <!-- ail sdd.from: UC1.7, G7; sdd.decided-by: Council 2026-12-13 {Q67, O13}, cyber-sdd#314 {Q32, O44} -->
- **R275** (decided) when a gate still fails after four failed revisions on the same criterion, for a failure that is neither a test failure (R78) nor a judge finding (R258), the failure goes to the Council with the failing lines.
  <!-- ail sdd.from: UC1.7, G7; sdd.decided-by: Council 2026-12-14 {Q26, O67}, cyber-sdd#314 {Q32, O44} -->
- **R258** (approved) when a gate still fails after four failed rounds on the same judge finding (R251), the finding goes to the Council with the failing lines.
  <!-- ail sdd.from: UC14.2, G13; sdd.decided-by: Council 2026-12-13 {Q67, O13}, cyber-sdd#314 {Q32, O44} -->
- **R59** (approved) In a run of UC1, UC2, or UC3, each part of the Council's words becomes a
  statement placed, cited, and reconciled as the parent's R1 to R4 say, and the result lists it as R5 says.
  <!-- ail sdd.from: UC1, UC2, UC3, G11 -->
- **R308** (approved) After two failed tries at the same failure, or after each second failed round of a spec's review (R309) while more may fail, the agent rethinks before the next: it writes down in one sentence the assumption its fixes shared, tests that assumption with an observation that would come out differently if it were false, and changes approach when it was wrong. A script refuses the next try until the assumption and what the test showed are written down.
  <!-- ail sdd.from: UC1.7, UC14.2, G7, cyber-sdd#413, R309; sdd.decided-by: cyber-sdd#314 {Q29, O41, Q32, O44}, Council 2026-12-26, cyber-sdd#445 {Q210, O456, Q211, O451} -->

How changes are managed, the procedure behind these outcomes, is in the code specs beside the skills, in
cyber-truss's terms: `skills/sdd/sdd.spec.md` for the entry point, `skills/implement-workflow/implement-workflow.spec.md` for the
workflow, and `skills/spec-controller/spec-controller.spec.md` and `skills/code-controller/code-controller.spec.md` for the controllers of the spec set and the
implementation set.

## Open questions

- Q215: When the harness cannot run a judge on a different model than the producer's (R249), does the judge run on the same model and record that, or does the gate wait? Recommended: run and record it. It is assumed.
- Q216: Does a script refuse a finding of a spec's review that has no label, or a case that does not say whether data is at risk (R337)? Recommended: yes. It is assumed.
- Q217: Does a `cyber-sdd.workflows` name that does not resolve leave that workflow unrun, with no default in its place and the request's other workflows running, and tell the Council (R260, UC15.6)? Recommended: yes, as for the controllers. It is assumed.
- Q218: Do the protected matters and the signs of low confidence still send a question to the Council after a build-along, unless the build's evidence answers the sign (R353), and does readiness stay as K14 has it while a question is open (R354)? Recommended: yes to both. It is assumed.
- Q230: Do these stand as the agent wrote them: a fact a build-along settles is recorded `assumed` (R364); a requested build-along is aimed at what you name and may repeat (R365); the agent asks at once where no build could help (R366); ruling out a destructive case says so (R367); questions are sent once no independent work is left (R368); a change to instructions is not wording-only (R369); and a new assumption may be built (R370)? Recommend: yes. It is assumed.
- Q231: Do these stand as the agent wrote them: a spike's worktree goes once its finding is written and a kept build's once its changes are brought over and checked present in the Council's files, where they arrive as uncommitted edits, the build making no commit, branch, or ref (R380); the agent asks about kept worktrees once, for all together, and keeps each until answered, or names it in the save or hand-off when nobody can be asked (R381); and only a worktree a build made is ever removed (R382)? Recommend: yes. It is assumed.
- Q235: Do these stand as the agent wrote them: building again on a resume elsewhere does not count toward the once-per-question limit (R383); git-ignored files a build needs are copied into its worktree and recorded in its base (R384); and a copy in a project without git has a base and is kept and removed as a worktree is (R386)? Recommend: yes. It is assumed.
- Q238: In a project without git, is a changed local file that is not project source left in the copy, with you told before the copy is removed (R388), and where the agent cannot tell, named and the copy kept until you answer (R387)? Recommend: yes, since a wrong guess can overwrite your settings or data. It is assumed.
- Q239: In a project without git, does the question before bringing a build over cover every file the build deletes or rewrites, since none has history (R390)? Recommend: yes. It is assumed.
- None open of the parent's own besides Q215 to Q218, Q230, Q231, Q235, Q238, and Q239, numbered in this list; Q211 was answered by R227: no verb keeps a home as a route.

These moved from [implement](implement/README.md) with the use cases (the Council 2026-12-09, Q226 O346):

- Q65: (kept open by the Council's choice, 2026-11-30, O362) The
  assumed statements (G4, A4, UC2.5, UC2.7, UC3.6 to UC3.9, UC4.1 to UC4.4, UC5.2, UC5.4, UC5.5, R71, R72, R74
  to R77, R276, R252, UC15.6, UC16.3, R260, R262, R270, R271, R273, R274, R277, the Inputs and Extensions of UC9 and UC10, and the realization key of the plugin's use cases, and the
  criteria derived only from them) are kept unconfirmed by the
  Council's choice, to see how far the plugin gets with the least input (2026-11-30). The result of each change lists
  the ones it rests on (R7).
- Q66: (kept open by the Council, O362, 2026-12-09) Statements placed before the parent's R3 do not cite where the Council's words are. They are known-failing against
  R3, not charged to a later change (R13).
- Q69: Is telling the Council and changing nothing right when the named feature does not exist (UC2.7, UC3.6, UC4.4,
  UC5.5, R71, R72, R74, R75)? It is assumed.

## References

Feature specs:

- [sdd](sdd/README.md), [implement](implement/README.md), [session](session/README.md), [spec](spec/README.md), [code](code/README.md),
  [steer](steer/README.md), [hone](hone/README.md), [init](init/README.md), [config](config/README.md), [spec-integrity](spec-integrity/README.md)

Code specs:

- [`skills/sdd/sdd.spec.md`](../../skills/sdd/sdd.spec.md), the entry point
- [`skills/implement-workflow/implement-workflow.spec.md`](../../skills/implement-workflow/implement-workflow.spec.md), the workflow
- [`skills/spec-controller/spec-controller.spec.md`](../../skills/spec-controller/spec-controller.spec.md), the spec set's controller
- [`skills/code-controller/code-controller.spec.md`](../../skills/code-controller/code-controller.spec.md), the implementation set's
  controller

Realization of the plugin's use cases: [realization.md](realization.md).

Work in another repository: [cyber-agentkit#449](https://github.com/cyber-uni/cyber-agentkit/issues/449) asks that
cyber-agentkit's SHP-3 check require unit tests for the script it calls for (R194).

Research behind the plugin's use cases, moved with them from implement/:
[ADR-0038](../../../../docs/adr/0038-sdd-v2-absorbs-sdd-v1-by-porting-the-loop-and-gates.md),
[ADR-0037](../../../../docs/adr/0037-sdd-v2-keeps-project-spec-and-code-spec.md),
[project-spec-criteria](../../../../.research/project-spec-criteria/conclusion.md),
[pstack](../../../../.research/pstack/conclusion.md), and
[open-ontologies](../../../../.research/open-ontologies/conclusion.md).

Research behind G8, which moved from implement: the statement form (R199, R279 to R289, R291 to R295, and R299) rests on the Council's decisions on [cyber-sdd#289](https://github.com/cyberuni/cyber-sdd/issues/289) and on the earlier
[deterministic-extraction](../../../../.research/deterministic-extraction/conclusion.md) research; the tests of the `ail` 2.29.0 behavior it uses are recorded in
[the comment that holds them](https://github.com/cyberuni/cyber-sdd/issues/289#issuecomment-7819633751).

Research behind this spec's own goals:

- For G13: [ADR-0038](../../../../docs/adr/0038-sdd-v2-absorbs-sdd-v1-by-porting-the-loop-and-gates.md),
  [impl-judge-independence](../../../../.research/impl-judge-independence/conclusion.md), and
  [cyber-sdd#268](https://github.com/cyberuni/cyber-sdd/issues/268).
- For G14: Research: skipped, the customization reuses the layering of `cyber-agentkit`'s `reference` skill and the
  plugin's config files (R175), so it adds no idea of its own to survey.
- For G15: Research: skipped, the tracker transitions and obligations are the Council's decisions (Q205 O299, Q208,
  Q210 O304), and no survey of how trackers follow agent work was run.
- For G16: [ADR-0039](../../../../docs/adr/0039-sdd-v2-workflows-are-narrow.md) covers the workflows a developer tests.
  Research: skipped, testing a workflow apart from its controllers is the Council's decision (O38, Q259 O420), made
  without a survey.
- The `spec-integrity` feature (goals 17 to 23): [spec-integrity](../../../../.research/spec-integrity/conclusion.md), the
  traceability tools Doorstop, StrictDoc, Sphinx-needs, and OpenFastTrace, and LSP rename, on
  [cyber-sdd#289](https://github.com/cyberuni/cyber-sdd/issues/289) Q272 O469.
