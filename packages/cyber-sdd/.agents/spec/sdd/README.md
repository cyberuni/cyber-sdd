---
metadata:
  ail: "0.1"
  ail.imports.sdd: ../../../skills/sdd/sdd.spec.md
  ail.imports.project-spec: ../README.md
  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd
---

# SDD: the interpreter

(decided) `/cyber-sdd:sdd` is the interpreter. It processes the prose to identify and extract the changes from the user. Then the changes are sent to the corresponding controllers, and the workflow is triggered.
<!-- ail sdd.decided-by: Council 2026-12-09 {Q226, O346} -->

Terms K1 to K14 are in the parent, [SDD](../README.md), and hold here, with its goals, non-goals, and actors. The
plugin's use cases (UC1 to UC5, UC9, UC10) are the parent's, realized by the composition of `sdd`, `spec-controller`,
`implement-workflow`, and `code-controller` (Q226 O346). This spec holds the interpreter's own part of them: turning what the Council says
or edits into changes for the controllers, and letting the lookup trigger the workflows. How it does so is in its
code spec, [`skills/sdd/sdd.spec.md`](../../../skills/sdd/sdd.spec.md).

A direct edit of the code is carried as project K38 and K39 say, also where this spec says something else of changes in
general: read those two first.

## What

(assumed) The Council states what it wants in its own words, or edits a set by hand, and has no command to learn (parent R227).
The interpreter is the one place that reads those words: every controller and workflow behind it is called by name
only (parent R216). It writes no statement itself; the controllers hold the sets, and the workflows carry
a change between them (parent R221).
<!-- ail sdd.from: project-spec#{R216, R221, R227}; sdd.decided-by: Council 2026-12-09 {Q226, O346} -->

## Goals

- **G12** (decided) the interpreter's evals can focus on `/cyber-sdd:sdd` and rely on stubs, so the tests are separated into manageable sizes and their tokens are better managed.
  <!-- ail sdd.decided-by: Council 2026-12-09 {Q226, O346} -->

## Use cases

### **UC12** — Interpret a request (A1)
<!-- ail -->

(assumed)

- Trigger (assumed) the Council runs `/cyber-sdd:sdd` with prose, or after editing a set by hand.
  <!-- ail sdd.from: project-spec#R227 -->
- Entry points (assumed) skill: `/cyber-sdd:sdd <prompt>` (primary).
  <!-- ail sdd.from: project-spec#R221 -->
- Inputs (assumed) the Council's words; the files it edited; the controllers'
  returns; the workflows' declarations.
  <!-- ail sdd.from: sdd#UC14 -->
- Success (decided) the changes in the Council's prose or edits are identified and
  extracted, each is sent to the controller of the set it changes, and the workflows the lookup lists are triggered.
  <!-- ail sdd.decided-by: Council 2026-12-09 {Q226, O346} -->
- Extensions:
  - **UC12.1** (derived) A set the change touched fails its check, the spec set its readiness (parent K14) or the implementation set its gate: its findings go to the Council, and no workflow is triggered. A direct edit of the code is checked by its workflow (parent K39).
    <!-- ail sdd.from: project-spec#{R232, R231}, sdd#UC14.3; sdd.decided-by: Council 2026-12-09 {Q230, O354} -->
  - **UC12.2** (assumed) The words leave a choice only the Council may make, such as which feature a
    change belongs to: the Council is asked, and nothing is sent until it answers.
    <!-- ail sdd.from: project-spec#G7 -->
  - **UC12.3** (assumed) The request changes no set, such as a request to implement criteria already in the spec or fix a failing
    check: the spec's readiness is checked only when it has no standing readiness record, and the lookup runs over the
    sets the controllers name.
    <!-- ail sdd.decided-by: Council 2026-12-09 {Q226, O346, Q227, O353} -->

### **UC13** — Test the interpreter apart from the workflows (A1)
<!-- ail -->

(assumed)

- Trigger (decided) an eval of `/cyber-sdd:sdd`.
  <!-- ail sdd.decided-by: Council 2026-12-09 {Q226, O346} -->
- Entry points (assumed) the eval runner, with a case's setup.
  <!-- ail -->
- Inputs (assumed) the case's prompt, its files, and canned replies for the stub controllers and stub workflows.
  <!-- ail -->
- Success (decided) the case checks what the interpreter sent to which controller
  and which workflow it triggered, with stubs standing in for both, so its tokens stay within a manageable size.
  <!-- ail sdd.decided-by: Council 2026-12-09 {Q226, O346} -->
- Extensions:
  - **UC13.1** (assumed) The case's point is the whole composition, one of the parent's use cases end to end:
    it runs on the real controllers and workflows, is marked as end-to-end, and can be run apart from the stubbed
    cases.
    <!-- ail sdd.decided-by: Council 2026-12-09 {Q226, O346} -->

## Criteria

IDs are shared with the parent, [SDD](../README.md), whose criteria every use case also meets.

### UC12

- **R233** (decided) the changes the interpreter sends are the ones it identified and
  extracted from the Council's prose or edits, each sent to the controller of the set it changes.
  <!-- ail sdd.decided-by: Council 2026-12-09 {Q226, O346} -->
- **R234** (decided) the workflows a request triggers are the ones the lookup lists for the sets it touched (parent R221), and none is triggered before each set the change touched passed its check (parent R232): the spec set its readiness (parent K14), except that a workflow may carry a change up at any time and builds only from a ready spec (parent R231), the implementation set the gate of its code spec. A direct edit of the code triggers its workflow at once (parent K38).
  <!-- ail sdd.decided-by: Council 2026-12-09 {Q226, O346, Q230, O354}, Council 2026-12-26 {D1, D2, D3, D4, D5, D6, D8, R234}, Council 2026-12-27 {Q180, O400} -->
- **R237** (decided) when a request changes no set, such as a request to implement criteria already in the spec or to fix a failing check, the interpreter runs `spec-controller`'s readiness check only when the spec has no standing readiness record for its current statements, and otherwise goes straight to the lookup. Starting a feature from its code is not such a request: what `code-controller` induces is not in the spec yet, so `implement-workflow` places it and gets the spec ready before building. Fixing a failing check is a code change inside `implement-workflow`, covered by `code-controller`'s gate.
  <!-- ail from: project-spec#R232; sdd.decided-by: Council 2026-12-09 {Q227, O353}, Council 2026-12-26 {D1, D2, D3, D4, D5, D6} -->
- **R580** (assumed) the interpreter writes no statement itself, and no code except what a build-along builds (parent R232, R352).
  <!-- ail from: UC12, project-spec#R221 -->
- **R581** (assumed) when the words leave a choice only the Council may make, the interpreter asks the Council and sends nothing until it answers.
  <!-- ail from: UC12 -->
- **R582** (accepted) when one request changes two features, and one feature's controller fails, cannot start, or returns a question, the interpreter holds every workflow of the request, and tells the Council which changes were placed and which were not.
  <!-- ail from: UC12, cyber-sdd#400; sdd.decided-by: Council 2026-12-31 {Q14, O10} -->
- **R583** (accepted) when a new request or edit touches a feature with pending or interrupted work, the interpreter carries only the new change from the sets as they stand, names the pending work to the Council, and asks when the two conflict.
  <!-- ail from: UC12, cyber-sdd#400; sdd.decided-by: Council 2026-12-31 {Q15, O12} -->
- **R584** (assumed) when one request changes more than two features, and one feature's controller fails, cannot start, or returns a question, the interpreter holds every workflow of the request, and tells the Council which changes were placed and which were not.
  <!-- ail from: UC12 -->

### UC13

- **R235** (assumed) a case of the interpreter runs on stub controllers and stub workflows unless it
  is marked as end-to-end, and at most one end-to-end case is kept for each of the parent's use cases.
  <!-- ail sdd.from: G12; sdd.decided-by: Council 2026-12-09 {Q226, O346} -->
- **R236** (assumed) the skill a workflow runs as is read from the `cyber-sdd.workflows` setting, `cyber-sdd:<workflow>` by default, so a test redirects it to a stub the way `cyber-sdd.controllers` redirects a controller. A name that is not installed is covered by parent R260.
  <!-- ail sdd.decided-by: Council 2026-12-09 {Q226, O346} -->

Each criterion's collaboration graph is in [realization.md](realization.md).

## Open questions

- Q4: Do these say what the interpreter should do: a workflow name that is not installed is handled by parent R260 (R236), the interpreter writes no statement, and no code outside a build-along (R580), it holds every workflow also when more than two features change and one feature's controller fails, cannot start, or returns a question (R584), and it sends nothing until the Council answers (R581)? Recommended: yes. It is assumed.
- Q5: R237 is recorded `decided` from Q227 O353, but its record entry holds none of your words for two parts: readiness is checked only when no standing record exists, and fixing a failing check is a code change inside `implement-workflow`. Do both stand as decided (they bind as written), or are they an agent's additions (they may be changed without you)? Recommend: they stand as decided. Unsure: data at risk, since the words that would settle it are not recorded.
- Q6: when a new change conflicts with pending or interrupted work (R583), does the interpreter first send the new change and then ask, or ask first and send nothing of it until you answer? Recommend: ask first, and send nothing of the new change for that feature until you answer. Unsure: data at risk, since sending first can overwrite the pending work, and neither your words nor a settled statement says the order.
- Q7: when a request changes one feature and its controller fails or cannot start, is the Council told that the change was not placed, or can the request end with no word of it? Recommend: told, and no workflow is triggered. Unsure: data at risk, since the Council may think the change was recorded, and neither your words nor a settled statement answers it for one feature.

## References

- [SDD](../README.md): the parent, which holds the plugin's use cases this interpreter starts.
- [implement](../implement/README.md): the workflow the lookup triggers today.
- [`skills/sdd/sdd.spec.md`](../../../skills/sdd/sdd.spec.md): the interpreter's code spec.
