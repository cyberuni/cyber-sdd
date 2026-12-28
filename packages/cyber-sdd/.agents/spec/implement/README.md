---
metadata:
  ail: "0.1"
  ail.imports.realization: ../realization.md
  ail.imports.project-spec: ../README.md
---

# Implement

(assumed) A spec that is ready (parent K14) is carried into the code and tests that realize it, with the least input from the
Council.
<!-- ail sdd.from: project-spec#{R222, R231, R232}; sdd.decided-by: Council 2026-12-09 {Q226, O346, Q230, O354} -->

Terms K1 to K14 are in the parent, [SDD](../README.md), and hold here, with its goals, non-goals, and actors A1 and A4.

A direct edit of the code is carried as project K38 and K39 say, also where this spec says something else of changes in
general: read those two first.

## What

(assumed) `implement-workflow` is the narrow workflow from `{spec}` to `{code, agent}` (parent R222, R223). The entry point, `sdd`, runs it
by name once the spec set it reads is ready (parent K14, R231, R232), and it routes the change between the
controllers `spec-controller` and `code-controller`: down from the spec's criteria to the code and tests, and up from code that changed to
the statements `spec-controller` places as derived (parent R228). It runs the Oracle (parent R230). It never writes its inputs.
<!-- ail sdd.decided-by: Council 2026-12-09 {Q226, O346, Q230, O354} -->

The plugin's use cases, which this spec held until the Council moved them to the parent (the Council 2026-12-09,
Q226 O346), are realized by the composition of `sdd`, `spec-controller`, `implement-workflow`, and `code-controller`. This spec keeps the workflow's
own part: the Oracle's and the Architect's check (UC8), and the fix of a failure found after the hand-off (UC11).

## Goals

- **G9** (approved) The Oracle keeps a change true to what the product is for, and the change is charged only with
  what it caused (R13).
  <!-- ail sdd.serves: A2 -->
- **G10** (approved) The Architect keeps a change sound in the architecture, and the change is charged only with
  what it caused (R13).
  <!-- ail sdd.serves: A3 -->

## Actors

- **A2** (assumed) the Oracle, the agent role that speaks for what the product is for.
  <!-- ail -->
- **A3** (assumed) the Architect, the agent role that speaks for the architecture.
  <!-- ail -->

A1 and A4 moved to the parent with the plugin's use cases (Q226 O346). Their IDs name the same actors there.

## Use cases

### **UC8** — The Oracle and the Architect check a change (A2, A3)
<!-- ail -->

(assumed)

- Trigger (assumed) a change reaches the project or feature spec or the code spec.
  <!-- ail sdd.serves: G9, G10 -->
- Entry points (assumed) none of its own; the Oracle runs inside the
  `implement-workflow` workflow (R230) across every feature the change touched, and the Architect at each rung it touches (R105).
  <!-- ail sdd.from: project-spec#{R227, R230}; sdd.decided-by: Council 2026-12-09 {Q219, O321} -->
- Inputs (assumed) the change's statements and implementation; what the product is for; the architecture; the
  change's base (R13).
  <!-- ail -->
- Success (assumed) every feature the change touched is checked against what the product is for (A2), and
  each rung against the architecture (A3), and is charged only with the failures it caused (R13).
  <!-- ail sdd.serves: G9, G10 -->
- Extensions:
  - **UC8.1** (assumed) the change conflicts with what the product is for. The conflict goes to the Council.
    <!-- ail sdd.serves: G9 -->
  - **UC8.2** (assumed) a failure against the purpose or the architecture was already there before the change. It
    is reported apart and does not block the gate, as in UC1.8.
    <!-- ail sdd.serves: G10 -->

UC1 to UC5, UC9, and UC10 moved to the parent, [SDD](../README.md), as the plugin's use cases (the Council
2026-12-09, Q226 O346); UC6 and UC7 moved to [session](../session/README.md) before them. Their IDs are not reused
here.

### **UC11** — Fix a failure found after the hand-off (A1)
<!-- ail -->

(assumed)

- Trigger (decided) a failure is found after the workflow
  handed off, such as a failing CI check.
  <!-- ail sdd.decided-by: Council 2026-11-29, Council 2026-11-29 {Q185, O229} -->
- Entry points (decided) skill: `/cyber-sdd:sdd <prompt>` (primary), a request to fix the failing check.
  <!-- ail sdd.from: project-spec#R227; sdd.decided-by: Council 2026-12-08 {Q177, O211}, Council 2026-12-09 {Q219, O321} -->
- Inputs (assumed) the failing check, and the feature it belongs to.
  <!-- ail -->
- Success (decided) the failure is triaged and fixed
  through SDD, not outside it: the fix is derived into statements and sent up through the spec, so the change is
  complete again.
  <!-- ail sdd.decided-by: Council 2026-11-29, Council 2026-11-29 {Q185, O229} -->
- Extensions: none yet.

## What it serves

(derived) The workflow carries part of the plugin's use cases. The criteria whose realization has an edge into or out of
`implement-workflow` are, in the parent: R7, R15, R19, R20, R22 to R27, R30, R35, R36, R38, R40, R54, R77, R78, and R258
(`R<n>` in [the parent's realization](../realization.md)).
<!-- ail sdd.from: realization, project-spec#{R258, R78}; sdd.decided-by: Council 2026-12-09 {Q226, O346}, Council 2026-12-13 {Q12, O25, J32} -->

## Criteria

IDs are shared with the parent, [SDD](../README.md), whose criteria every use case also meets. R6 to R40, R54, R59,
and R71 to R78 moved there with the plugin's use cases (Q226 O346); their IDs are not reused here.

### UC8

- **R100** (derived) when a change touches
  features, the Oracle reviews every feature it touched, across sets (R105), against what the product is for, and a
  conflict with a settled statement goes to the Council. The Oracle writes no verdict (R116).
  <!-- ail sdd.from: UC8, G9; sdd.decided-by: Council 2026-11-30 P27 -->
- **R101** (derived) when a change reaches
  a rung (R105), the Architect checks the structure within that rung's set against the architecture.
  <!-- ail sdd.from: UC8, G10; sdd.decided-by: Council 2026-11-30 P27 -->
- **R102** (derived) a failure against the purpose or the architecture that was already there
  before the change is reported apart and does not block the gate.
  <!-- ail sdd.from: UC8.2, G9, G10, project-spec#R13 -->
## Open questions

- Q70: Is the Oracle's check at the workflow and the Architect's at each rung (UC8, R100 to R102) the right shape? It is assumed.
- Q65, Q66, Q67, Q69, and Q76 moved to the parent with the use cases (Q226 O346).

## References

- [spec](../spec/README.md): the skill this workflow calls by name for the statements; the Council reaches it through
  `/cyber-sdd:sdd` (R216, R227).
- [code](../code/README.md): the skill this workflow calls by name for the implementation; the Council reaches it
  through `/cyber-sdd:sdd` and the `implement-workflow` workflow (R216, R227).
- [sdd](../sdd/README.md): the interpreter that runs this workflow by name, after the lookup (R221, R232).
- Research behind this spec: [ADR-0038](../../../../../docs/adr/0038-sdd-v2-absorbs-sdd-v1-by-porting-the-loop-and-gates.md),
  [ADR-0037](../../../../../docs/adr/0037-sdd-v2-keeps-project-spec-and-code-spec.md),
  [project-spec-criteria](../../../../../.research/project-spec-criteria/conclusion.md),
  [pstack](../../../../../.research/pstack/conclusion.md), and
  [open-ontologies](../../../../../.research/open-ontologies/conclusion.md).
