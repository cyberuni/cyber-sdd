# Changes

The record of the statements of `sdd.spec.md` (parent R292).

## A1

Record before 2026-12-18: (induced, from `SKILL.md`)

## UC1.1

Record before 2026-12-18: (induced, from `SKILL.md`; revised by an agent from the Council's decision Q231 O357, 2026-12-09; was: the Council is asked, and nothing is written)

## UC1.2

Record before 2026-12-18: (induced, from `SKILL.md`)

## UC2.1

Record before 2026-12-18: (induced, from `SKILL.md`)

## UC2.2

Record before 2026-12-18: (induced, from `SKILL.md`)

## UC2.3

Record before 2026-12-18: (induced, from `SKILL.md`)

## UC3.1

Record before 2026-12-18: (induced, from `SKILL.md`)

## UC4.1

Record before 2026-12-18: (induced, from `SKILL.md`)

## UC4.2

Record before 2026-12-18: (induced, from `SKILL.md`)

## UC5.1

Record before 2026-12-18: (induced, from `SKILL.md`)

## UC6.1

Record before 2026-12-18: (induced, from `SKILL.md`)

## UC6.2

Record before 2026-12-18: (induced, from `SKILL.md`)

## UC8.1

Record before 2026-12-18: (assumed, from `references/spec.md` step 1; F80)

Spec-integrity unit 8 (CQ1, the Council's rule O55 d): removed F80 from sdd.from. No source names it, the statement's record entry gives no date, and no other record dates it. The record entry is kept. Updated through the command: removed sdd.from F80.

## UC8.2

Record before 2026-12-18: (directed, the Council 2026-12-08, Q184 O227; revised by an agent from the Council's decision Q219 O321, 2026-12-09, parent R227; was: `spec-controller` returns a section's open questions: the Council is asked each one, and the answers go back to `spec-controller` in the workflow's next call)

## UC14.1

Record before 2026-12-18: (assumed, from `references/code.md` step 1 of Before the loop; F80)

Spec-integrity unit 8 (CQ1, the Council's rule O55 d): removed F80 from sdd.from. No source names it, the statement's record entry gives no date, and no other record dates it. The record entry is kept. Updated through the command: removed sdd.from F80.

## UC14.2

Record before 2026-12-18: (assumed, from `references/code.md` step 2 of Before the loop; F80)

Spec-integrity unit 8 (CQ1, the Council's rule O55 d): removed F80 from sdd.from. No source names it, the statement's record entry gives no date, and no other record dates it. The record entry is kept. Updated through the command: removed sdd.from F80.

## UC14.3

Record before 2026-12-18: (directed, the Council 2026-12-09, Q224 O338, parent R232; revised by an agent from the Council's decision Q230 O354, 2026-12-09, parent R238; was: A set the change touched fails its gate, the spec set after `spec`'s Write or the implementation set after a direct edit of the code (`code`'s Reconcile, then its gate): its findings go to the Council, and no workflow runs (E142 to E144).). The Council approved O318 on 2026-12-26 ("o318 yes."): a code-quality finding at a hand edit does not stop it; it is fixed after the spec has the intent, keeping the behavior, and the final report says what changed, without asking. The Council said "yes" to the same change of UC14.3. The Council approved O319 on 2026-12-26 ("ok"): at a hand edit, code-controller derives the intent, runs the script, and marks each failure old spec or other; the judge and the verdict rows happen once, at the workflow build step. The Council, 2026-12-27, on this wording: "yes to all 33 rule texts" (Q180 O400). A direct edit is checked by its workflow and not before it.

## UC14.4

Council 2026-12-09 {Q224, O338} had this a spike outside any workflow. Reworded on the Council's words, "ok, update the UC14.4 wording" (2026-12-31): E145 now says build along.

## UC14.5

Record before 2026-12-18: (directed, the Council 2026-12-09, Q227 O353, sdd R237)

## E131

Record before 2026-12-18: (directed, the Council 2026-12-09, parent R227)

## E132

Record before 2026-12-18: (directed, the Council 2026-12-09, parent R227)

## E133

Record before 2026-12-18: (directed, the Council 2026-12-09, parent R227)

## E134

Record before 2026-12-18: (directed, the Council 2026-12-09, parent R227; revised by an agent from the Council's decision Q264 O451, 2026-12-11; was: the entry point works out the intent from the request and finds the sets it touches by asking each set's controller, `spec-controller` and `code-controller`, with an Ask that carries the intent.). Updated through the command: text. The Council approved D4 on 2026-12-26. The Council, 2026-12-27, on this wording: "yes to all 33 rule texts" (Q180 O400). The workflow works out what a direct edit implies, so neither controller is asked first.

## E135

Record before 2026-12-18: (directed, the Council 2026-12-08, parent R221)

## E136

Record before 2026-12-18: (assumed, from parent R221, R222, R223)

## E146

Record before 2026-12-18: (assumed, Q226 O346)

## E124

Record before 2026-12-18: (assumed, from `references/code.md` step 1 of Before the loop; F80; moved from `implement-workflow.spec.md`)

Spec-integrity unit 8 (CQ1, the Council's rule O55 d): removed F80 from sdd.from. No source names it, the statement's record entry gives no date, and no other record dates it. The record entry is kept. Updated through the command: removed sdd.from F80.

## E125

Record before 2026-12-18: (assumed, from `references/code.md` step 2 of Before the loop, and `update.md` step 2; F80; moved from `implement-workflow.spec.md`)

Spec-integrity unit 8 (CQ1, the Council's rule O55 d): removed F80 from sdd.from. No source names it, the statement's record entry gives no date, and no other record dates it. The record entry is kept. Updated through the command: removed sdd.from F80.

## E142

Record before 2026-12-18: (directed, the Council 2026-12-09, Q224 O338, parent R232; revised by an agent from the Council's decision Q230 O354, 2026-12-09, parent R238; was: the lookup runs only once each set the change touched passes its gate: after `spec`'s Write for a new feature, an update, a repair after a missed need, a deprecation, a deletion, or spec work, the spec set's gate, as `spec`'s return gives it.) The draft and its checking are separate calls: in eval runs of cyber-sdd#347 a Write returned without the judge or the independent reader. Asked on 2026-12-25 "Do you approve these five wording changes, W1 to W5?", the Council answered "yes, approve all five wording changes".

The Council approved D8 on 2026-12-26 ("d8 yes."): a workflow may carry a change up at any time, and builds only from a ready spec. It replaces the exception for both ends edited.

## E143

Record before 2026-12-18: (directed, the Council 2026-12-09, Q224 O338, parent R231, R232; revised by an agent from the Council's decision Q230 O354, 2026-12-09, parent R238; was: a set whose gate fails stays as it is: its findings go to the Council, and no workflow runs. E138 is this edge for spec work.) Ready's findings go back to Write before the set counts as failed. Asked on 2026-12-25 "Do you approve W6 (the new E145 sentence), W7 (the new E143 text) and P1 (the added grader line)?", the Council answered "ok.". The Council approved D1 on 2026-12-26. The Council approved O318 on 2026-12-26 ("o318 yes."): a code-quality finding at a hand edit does not stop it; it is fixed after the spec has the intent, keeping the behavior, and the final report says what changed, without asking. The Council, 2026-12-27, on this wording: "yes to all 33 rule texts" (Q180 O400). A direct edit is checked by its workflow and not before it.

## E144

Parent R232; directed by the Council 2026-12-09, Q224 O338. The Council approved O319 on 2026-12-26 ("ok"): at a hand edit, code-controller derives the intent, runs the script, and marks each failure old spec or other; the judge and the verdict rows happen once, at the workflow build step. The Council, 2026-12-27, on this wording: "yes to all 33 rule texts" (Q180 O400): the lookup names the workflow that owns the code, and nothing runs before it. Council 2026-12-31 Q31 O21 ("o21"): a hand edit that conflicts with unfinished work is asked about first, as R583 has it, so the wording names that exception.

## E145

Decided. Parent R232 and the Council, 2026-12-09, Q224 O338: "spikes are fine, especially to resolve conflicts in the spec". The current wording is the Council's of 2026-12-31, "agree with all your recommendations for build-along" (Q12): build-along starts on uncertainty, and a spike is the build that answers one unknown.

Reworded: a build-along runs in its own worktree (project-spec#R374, R376), so a spike is dropped by removing the worktree, not by deleting files.

## E147

Record before 2026-12-18: (directed, the Council 2026-12-09, Q227 O353, sdd R237)

The Council approved D2 on 2026-12-26.

## E148

Record before 2026-12-18: (directed, the Council 2026-12-09, Q227 O353, sdd R237)

## E149

Record before 2026-12-18: (assumed, from Q227 O353 and parent R231)

## E139

Record before 2026-12-18: (assumed, from `implement-workflow.spec.md` E3, parent R227; renumbered from E3, 2026-12-09, so an ID names one statement in either spec)

## E140

Record before 2026-12-18: (assumed, from `implement-workflow.spec.md` E4, E6; renumbered from E4, 2026-12-09)

## E141

Record before 2026-12-18: (assumed, from parent R221; renumbered from E5, 2026-12-09; revised by an agent from F220, 2026-12-11; was: a direct edit the Council made to a set goes to that set's controller as a Reconcile, which checks it within the set and returns what it kept, changed, and added.)

The Council approved D4 on 2026-12-26.

The paid round U1 on PR 440 skipped the separate Gate call in every hand edit of code, so the Reconcile gates the edit itself. R231 and E144 keep their words: the Reconcile, then the gate.

The Council approved O319 on 2026-12-26 ("ok"): at a hand edit, code-controller derives the intent, runs the script, and marks each failure old spec or other; the judge and the verdict rows happen once, at the workflow build step.

The page of a direct edit, 2026-12-27: K38 has one agent carry it, and K39 says how it is checked.

## E115

Record before 2026-12-18: (directed, the Council, O181, from parent R213, R70, R128; shared with `implement-workflow.spec.md` E115)

## E6

Directed and approved (Q61), from R84 and R94, under parents R1 and R3. The undated Q61 was removed by a cleanup, then restored, since the Council allows an undated Council source (2026-12-20). The Council on 2026-12-24 adopted cyber-agentkit's seven states (cyber-sdd#388, Q57 O120): "q57 yes." Only that session places a state the Council's answer gives, accepted among them.

The Council approved D3 on 2026-12-26.

## E7

Approved (Q61), from R94. The undated Q61 was removed by a cleanup, then restored, since the Council allows an undated Council source (2026-12-20). The Council on 2026-12-24 adopted cyber-agentkit's seven states (cyber-sdd#388, Q57 O120): "q57 yes." Borrowed needs nothing the owner said, so a subagent may place it.

## E11

Record before 2026-12-18: (directed, from R85, parent R53, R67) The Council on 2026-12-24 adopted cyber-agentkit's seven states (cyber-sdd#388, Q57 O120): "q57 yes." An ok to a proposed answer is accepted, not approved.

## E16

Record before 2026-12-18: (directed, from parent R25; revised by an agent from the Council's decision Q230 O354, 2026-12-09, parent R238; was: ... approval before the spec gate.)

## E31

Record before 2026-12-18: (induced, from parent R7, R59, parent R5, R57)

Spec-integrity unit 8 (the Council's decision O60): the content of the table row that also declared this label (its reply cell, "tentative first") is merged into this statement, and the row is taken out of the table; the duplicate is followed up in cyberuni/cyber-sdd#307. Updated through the command: text.

## E32

Record before 2026-12-18: (induced, from R129, parent R16)

Spec-integrity unit 8 (the Council's decision O60): the content of the table row that also declared this label (its reply cell, "each criterion's verdict from the gate (`references/update.md` Every reply)") is merged into this statement, and the row is taken out of the table; the duplicate is followed up in cyberuni/cyber-sdd#307. Updated through the command: text.

## E35

Record before 2026-12-18: (induced, from R125, parent R8, G7)

## E36

Record before 2026-12-18: (directed, from R85, parent R9; revised by an agent from the Council's decision Q231 O357, 2026-12-09, parent R238; was: goes to the Council, and nothing is written)

## E37

Record before 2026-12-18: (induced, from R125, parent R10; revised by an agent from F222, 2026-12-11; was: an intent that states no single purpose goes to the Council, to narrow it or split it into several features.)

## E38

Record before 2026-12-18: (induced, from R125, parent R6; revised by an agent, from parent R221: the workflows run, not a loop of the entry point; revised by an agent from the Council's decision Q224 O338, 2026-12-09, parent R232; was: with none of these, the Write follows, and the workflows the lookup lists run, to a complete change; revised by an agent from the Council's decision Q230 O354, 2026-12-09, parent R238: "passes its gate" now "is ready")

Restored the revising decision lost in the 815dba59 migration (cyber-sdd#289 Q144). Updated through the command: added sdd.decided-by Council 2026-12-09 Q230; added sdd.decided-by Council 2026-12-09 O354.

## E39

Record before 2026-12-18: (induced, from R126, parent R12)

## E40

Record before 2026-12-18: (induced, from R126; revised by an agent, from parent R221, R222: `implement-workflow` now carries the criteria to `code-controller`; revised by an agent from the Council's decision Q224 O338, 2026-12-09, parent R232; was: `implement-workflow` runs with only the references to the criteria the spec controller returns; revised by an agent from the Council's decision Q230 O354, 2026-12-09, parent R238: "passes its gate" now "is ready")

Restored the revising decision lost in the 815dba59 migration (cyber-sdd#289 Q144). Updated through the command: added sdd.decided-by Council 2026-12-09 Q230; added sdd.decided-by Council 2026-12-09 O354.

## E41

Record before 2026-12-18: (induced, from R126; revised by an agent, from parent R221)

## E42

Record before 2026-12-18: (induced, from parent R11, UC1.5)

## E43

Record before 2026-12-18: (induced, from R131, parent R71, R75)

## E44

Record before 2026-12-18: (induced, from parent R77)

## E45

Record before 2026-12-18: (approved, F16, from R104)

## E46

Record before 2026-12-18: (induced, from R132, R104, parent R76)

## E47

Record before 2026-12-18: (approved, F16, from R104, parent R14)

## E48

Record before 2026-12-18: (approved, F16, from R104, parent R22)

## E49

Record before 2026-12-18: (directed, from R63, parent R28)

## E50

Record before 2026-12-18: (induced, from parent R17, G7)

## E51

Record before 2026-12-18: (induced, from R85, parent R18)

## E52

Record before 2026-12-18: (induced, from R130, parent R21)

## E53

Record before 2026-12-18: (induced, from parent R15, R19)

## E57

Record before 2026-12-18: (induced, from R139, parent R72)

## E58

Record before 2026-12-18: (induced, from R138, parent R34)

## E59

Record before 2026-12-18: (induced, from R136, parent R32)

## E60

Record before 2026-12-18: (induced, from R138, R134)

Spec-integrity unit 8 (the Council's decision O60): the content of the table row that also declared this label (its outcome cell, "spec's Write changes the recorded replacement") is merged into this statement, and the row is taken out of the table; the duplicate is followed up in cyberuni/cyber-sdd#307. Updated through the command: text.

## E61

Record before 2026-12-18: (induced, from R134, parent R29, R31, R73)

## E62

Record before 2026-12-18: (induced, from R137, parent R33)

## E63

Record before 2026-12-18: (induced, from R137)

## E66

Record before 2026-12-18: (induced, from R147, parent R74)

## E67

Record before 2026-12-18: (induced, from R144, parent R37, G7; revised by an agent from the Council's decision Q231 O357, 2026-12-09, parent R238; was: and no Write is sent until it answers)

## E69

Record before 2026-12-18: (induced, from R145, parent R39)

## E70

Record before 2026-12-18: (induced, from R145)

## E151

Record before 2026-12-18: (directed, the Council 2026-12-11, Q261 O425, F193, sdd R237, E142)

## E98

Record before 2026-12-18: (directed, the Council 2026-12-01, Q98, from parent R173; revised by an agent from the Council's decision Q219 O321, 2026-12-09, parent R227; was: when work on a feature resumes, by `/develop resume` or by `/develop update` of a feature that has a spec folder, each of its known issues is listed, with its reason, for the Council to pick up)

## E99

Record before 2026-12-18: (induced, from parent R173)

## E116

Record before 2026-12-18: (directed, the Council 2026-12-08, Q177 O211, from parent R216, R70; replaces retired `spec-controller.spec.md` E67; revised by an agent from the Council's decision Q219 O321, 2026-12-09, parent R227, and from the Council's decision Q222 O335, 2026-12-09, parent R222, and from the Council's decision Q240 O384, 2026-12-09, parent R241: deriving tests writes tests, which each set of `implement-workflow` carries (parent R241), so it is no longer spec work; was, in the earlier revision: deriving tests writes the test set, which `implement-workflow` owns, so it is no longer spec work; was: a request to write, revise, backfill, review, split, or preview a project spec, or to derive tests from one, runs the workflow's `spec-controller` verb, which calls `spec-controller` by name with the request, writes no statement itself, and gives the Council what `spec-controller` returned)

Updated through the command: text.

## E117

Record before 2026-12-18: (directed, the Council 2026-12-09, Q220 O330, parent R231; reworded; revised by the Council 2026-12-09, Q230 O354; was: spec work is gated within the spec set first. Only once the spec of a new feature passes its gate are the workflows that read the spec found by lookup (E135) and run with the references to its criteria (E136), so `implement-workflow` picks the spec up.)

## E138

Record before 2026-12-18: (directed, the Council 2026-12-09, Q220 O330, parent R231; revised by an agent from the Council's decision Q230 O354, 2026-12-09, parent R238; was: when the spec fails its gate in spec work, the change stays in the spec set: the gate's findings go to the Council, and no workflow runs.)

## E121

Record before 2026-12-18: (assumed, from `references/spec.md` step 1; F80)

Spec-integrity unit 8 (CQ1, the Council's rule O55 d): removed F80 from sdd.from. No source names it, the statement's record entry gives no date, and no other record dates it. The record entry is kept. Updated through the command: removed sdd.from F80.

## E122

Record before 2026-12-18: (directed, the Council 2026-12-08, Q184 O227, parent R216; revised by an agent from the Council's decision Q219 O321, 2026-12-09, parent R227; was: `spec-controller` asks the Council nothing: it returns each section's open questions to its caller, and the workflow puts each to the Council and writes no statement itself)

## E123

Record before 2026-12-18: (directed, the Council 2026-12-08, Q184 O227; revised by an agent from the Council's decision Q219 O321, 2026-12-09, parent R227; was: the Council's answers go back to `spec-controller` in the workflow's next call, in the Council's words, and `spec-controller` records them)

## E76

Record before 2026-12-18: (induced, from R152, R153, the session spec's R42, R43)

## E77

Record before 2026-12-18: (directed, the Council 2026-12-01, Q101, from R152)

## E78

Record before 2026-12-18: (induced, from R152, the session spec's R42)

## E79

Record before 2026-12-18: (induced, from R154, the session spec's R44)

## E80

Record before 2026-12-18: (induced, from R152)

## E81

Record before 2026-12-18: (induced, from R153, R156, the session spec's R43, R46)

## E82

Record before 2026-12-18: (induced, from R155, the session spec's R45)

## E83

Record before 2026-12-18: (induced, from R151, the session spec's R41)

## E84

Record before 2026-12-18: (induced, from R162, the session spec's R52)

## E85

Record before 2026-12-18: (induced, from R161, the session spec's R51)

## E86

Record before 2026-12-18: (induced, from R160, the session spec's R50)

## E87

Record before 2026-12-18: (induced, from R157, R158, the session spec's R47, R48, parent K7)

## E88

Record before 2026-12-18: (induced, from R157, the session spec's R47; revised by an agent from the Council's decision F34 O158, 2026-12-16; was: the work continues from the checkpoint's next step.)

## E89

Record before 2026-12-18: (induced, from R159, the session spec's R49, parent K9)

The page of a direct edit, 2026-12-27: K38 has one agent carry it, and K39 says how it is checked.

## E90

Record before 2026-12-18: (induced, from R159)

## E153

Directed by the Council 2026-12-15, O111. The plugin-level owner this departure waited for is in place, so the test src/references/copies.test.ts is gone (cyber-sdd#288, approved by the Council 2026-12-22, Q14, P6).

## E154

Directed by the Council's decision cyber-sdd#289 Q140 O351, 2026-12-18, on the cold judge's SHP-11 finding at revision 1 of the gate repair: `sdd.changes.md` and `sdd.verdicts.md` stay beside the spec they record (`src/spec/record.spec.md` E4, `src/verdicts/record.spec.md` A1), as `code-controller.spec.md` E131, `spec-controller.spec.md` E144, and `implement-workflow.spec.md` E155 accept for those skills.

## Section: SDD: the plugin's entry point

Record before 2026-12-18: (directed, the Council 2026-12-08, parent R221) (directed, the Council 2026-12-09, parent R227) (assumed, from parent R216, R221, R227; revised by an agent from the Council's decision F45, cyber-sdd#294, 2026-12-17) on the line "`sdd` is the plugin's main entry point, `/sdd:sdd` (pnpm install: `pnpm-cyber-sdd-2-sdd`)…"

cyber-sdd#390: `help`, `check`, and `status` join the words it routes by.

## Section: UC8 — Author or review a project spec (A1)

Record before 2026-12-18: (directed, the Council 2026-12-08, Q177 O211) on the line "**Trigger:** the Council asks to write, revise, backfill,…"

## Section: UC14 — Read a request and run the workflows it needs (A1)

Record before 2026-12-18: (assumed, from parent R221, R227) on the line "**Success:** the intent is worked out from the…"

## Section: The check before the workflows

Record before 2026-12-18: (directed, the Council 2026-12-09, Q224 O338, parent R232; revised by an agent from the Council's decision Q230 O354, 2026-12-09, parent R238; was: Every workflow lookup runs only after the gate of each set the change touched has passed) on the line "Every workflow lookup runs only after each set…"

## Section: Calls

Record before 2026-12-18: (assumed, from parent R227) on the line "The entry point talks to a controller through…"

## Section: Hand-off

Record before 2026-12-18: (assumed, from parent R227) on the line "The entry point gives the Council the hand-off…"

## Section: Save

Record before 2026-12-18: (induced; from R151, the session spec's R41) on the line "`/sdd:sdd save` saves through `repobuddy:checkpoint` and adds the…"

## Section: Resume

Record before 2026-12-18: (induced; from R157) on the line "`/sdd:sdd resume` reads the checkpoint through `repobuddy:checkpoint` and…"

State changed from induced to assumed by the migration, as the Council decided (cyber-sdd#289 Q130 O327): its old parenthesis above is the record of what it was.

## SDD: the plugin's entry point

Spec-integrity unit 8c, the decisions of sdd.from move to sdd.decided-by. Updated through the command: removed sdd.from Council 2026-12-08; removed sdd.from Council 2026-12-09; removed sdd.from cyber-sdd#294; added sdd.decided-by Council 2026-12-08; added sdd.decided-by Council 2026-12-09; added sdd.decided-by cyber-sdd#294.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from project-spec#R221; added sdd.from project-spec#R227; added sdd.from project-spec#R216; removed sdd.from parent R221; removed sdd.from parent R227; removed sdd.from parent R216.

Spec-integrity unit 8c, the decisions of sdd.from move to sdd.decided-by. The source of `F45` is named from the dated record: rule a: record: "the Council's decision F45, cyber-sdd#294, 2026-12-17"; #304 F45 is a later, other finding (b). Updated through the command: removed sdd.from F45; added sdd.decided-by cyber-sdd#294 F45.

## The check before the workflows

Spec-integrity unit 8c, the decisions of sdd.from move to sdd.decided-by. The source of `Q224 O338`, `Q230 O354` is named from the dated record: Council 2026-12-09 (dated records that quote it). Updated through the command: removed sdd.from Q224 O338; removed sdd.from Q230 O354; added sdd.decided-by Council 2026-12-09 Q224; added sdd.decided-by Council 2026-12-09 O338; added sdd.decided-by Council 2026-12-09 Q230; added sdd.decided-by Council 2026-12-09 O354.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from project-spec#R232; added sdd.from project-spec#R238; removed sdd.from parent R232; removed sdd.from parent R238.

## UC8 — Author or review a project spec (A1)

Spec-integrity unit 8c, the decisions of sdd.from move to sdd.decided-by. The source of `Q177 O211` is named from the dated record: Council 2026-12-08 (dated records that quote it). Updated through the command: removed sdd.from Q177 O211; added sdd.decided-by Council 2026-12-08 Q177; added sdd.decided-by Council 2026-12-08 O211.

## UC14 — Read a request and run the workflows it needs (A1)

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from project-spec#R221; added sdd.from project-spec#R227; removed sdd.from parent R221; removed sdd.from parent R227.

## Calls

The middle sentence under Calls was changed by hand, since no command writes it: the gate runs inside the Reconcile of a direct edit of the code.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from project-spec#R227; removed sdd.from parent R227.

## Hand-off

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from project-spec#R227; removed sdd.from parent R227.

## Save

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from session#R41; removed sdd.from .agents/spec/session/README.md R41.

## UC1

Record before 2026-12-21: the heading `### UC1 — Create a feature (A1)`, now `### **UC1** (induced) — Create a feature (A1)`.

Record before 2026-12-21: the bullet `- **serves:** project-spec#R6, project-spec#R7, project-spec#R8, project-spec#R9, project-spec#R10, project-spec#R11, project-spec#R12, project-spec#R59`, whose items moved to sdd.serves.

## UC2

Record before 2026-12-21: the heading `### UC2 — Update a feature (A1)`, now `### **UC2** (induced) — Update a feature (A1)`.

Record before 2026-12-21: the bullet `- **serves:** project-spec#R14, project-spec#R15, project-spec#R16, project-spec#R17, project-spec#R18, project-spec#R21, project-spec#R22, project-spec#R23, project-spec#R24, project-spec#R25, project-spec#R28, project-spec#R71, project-spec#R75, project-spec#R76, project-spec#R77`, whose items moved to sdd.serves.

## UC3

Record before 2026-12-21: the heading `### UC3 — Deprecate a feature (A1)`, now `### **UC3** (induced) — Deprecate a feature (A1)`.

Record before 2026-12-21: the bullet `- **serves:** project-spec#R29, project-spec#R31, project-spec#R32, project-spec#R33, project-spec#R34, project-spec#R72, project-spec#R73`, whose items moved to sdd.serves.

## UC4

Record before 2026-12-21: the heading `### UC4 — Delete a feature (A1)`, now `### **UC4** (induced) — Delete a feature (A1)`.

Record before 2026-12-21: the bullet `- **serves:** project-spec#R35, project-spec#R37, project-spec#R39, project-spec#R74`, whose items moved to sdd.serves.

## UC5

Record before 2026-12-21: the heading `### UC5 — Save the work on a feature (A1)`, now `### **UC5** (induced) — Save the work on a feature (A1)`.

Record before 2026-12-21: the bullet `- **serves:** session#R41, session#R42, session#R43, session#R44, session#R45, session#R46`, whose items moved to sdd.serves.

## UC6

Record before 2026-12-21: the heading `### UC6 — Resume the work on a feature (A1)`, now `### **UC6** (induced) — Resume the work on a feature (A1)`.

Record before 2026-12-21: the bullet `- **serves:** session#R47, session#R48, session#R49, session#R50, session#R51, session#R52`, whose items moved to sdd.serves.

## UC8

Directed use case from `sdd`, resting on Council 2026-12-08 Q177 O211. Its heading and Trigger field were rewritten to the bold-label form before 2026-12-21.

Updated through the command: text.

## UC14

Record before 2026-12-21: the heading `### UC14 — Read a request and run the workflows it needs (A1)`, now `### **UC14** (assumed) — Read a request and run the workflows it needs (A1)`.

Record before 2026-12-21: the field bullet `- (assumed) **Success:**`, now `- Success (assumed)`.

Record before 2026-12-21: the bullet `- **serves:** project-spec#R6, project-spec#R14, project-spec#R22, sdd#R233, sdd#R234, sdd#R236, sdd#R237`, whose items moved to sdd.serves (sdd#R233 re-keyed to sdd-design#R233, sdd#R234 re-keyed to sdd-design#R234, sdd#R236 re-keyed to sdd-design#R236, sdd#R237 re-keyed to sdd-design#R237).

## E155

Council 2026-12-22, Q11 O10 (cyber-sdd#326): starting from existing code produces a project spec, a code spec, and the links between them. The order of the calls is the agent's, chosen so that no workflow runs before the spec is ready (project spec R238).

The Council approved D2 on 2026-12-26.

The paid round U1 on PR 440 skipped the separate Gate call in every hand edit of code, so the Reconcile gates the edit itself. R231 and E144 keep their words: the Reconcile, then the gate.

## UC4.3

Follows spec-controller E163: the entry point goes on with a marked spec, and the workflow finishes it.

## E156

Derived from spec-controller E82 (Council 2026-12-25).

cyber-sdd#445, from the cold judge of the spec: a case that waits for the Council fails no round (parent R309), so the loop had no end when nothing else was left.

cyber-sdd#445, from the second round of the cold judge: ending the loop on a case that waits read as a failed check (E143). What waits is a question for the Council, and no finding to send back.

## E157

Created through the command (derived), from project-spec#R320.

## UC15

cyber-sdd#390, approved by the Council 2026-12-25 (Q60).

## UC16

cyber-sdd#390, approved by the Council 2026-12-25 (Q60).

## UC17

cyber-sdd#390, approved by the Council 2026-12-25 (Q60).

## E158

cyber-sdd#390, approved by the Council 2026-12-25 (Q60).

## E159

cyber-sdd#390, approved by the Council 2026-12-25 (Q60).

## E160

cyber-sdd#390, approved by the Council 2026-12-25 (Q60).

## E161

cyber-sdd#390, approved by the Council 2026-12-25 (Q60).

## E162

cyber-sdd#390, approved by the Council 2026-12-25 (Q60).

## E163

cyber-sdd#413 follow-up: a statement held in for-code.md reaches code-controller's Write, or the Council is told it waits.

cyber-sdd#413 follow-up, review: a stop before the hand-off said nothing, and a deprecated feature's statements were promised a Write that never comes.

## E164

Created through the command (decided), from cyber-sdd#414.

## E166

The Council approved D2 on 2026-12-26.

The page of a direct edit, 2026-12-27: K38 has one agent carry it, and K39 says how it is checked.

## E167

Follows the paid round on cyber-sdd#466 at 7093f4d8, F2: of six runs, three ended on the return of `spec-controller`, one sent Ready before the edit of the code, and one left what Ready wrote uncommitted.

## E168

skills/sdd/SKILL.md, Roles. In the paid check of 2026-12-27 a change asked of a code spec went to spec-controller, since no skill said where it goes.

## E169

Round 3 on cyber-sdd#468, 2026-12-27: none of three runs of `i3-nobody-needs` took the answer to a question that a hand edit left to the page for hand edits.

## E170

cyber-sdd#492 F6: the first Write of a repository's first feature spec stopped with missing-parent. The project's purpose is the Council's (R314).

Updated through the command: text.

## E171

cyber-sdd#492 F3: a coordinator sent every answer as a plain Write and told the Council that answering starts a new count.

cyber-sdd#492 design (2026-12-30): the entry point cannot see the count the first wording had it branch on (F3).

## E172

Parent R348 to R373, the build-along rules; the entry point states them once, in its build-along reference.

## E173

Parent R232: once the spec is ready, unheld code is removed and the rest passes Reconcile and the script.

Review of cyber-sdd#400: nothing recorded which code was built along, so a later session could not name it.

Updated through the command: text.

Reworded: with each build in its own worktree (project-spec#R374, R376), built code no longer mixes with earlier work, so committing it apart to protect that work is unneeded.

## E174

Sdd R583, accepted by the Council 2026-12-31.

R583 covers a direct edit of the code too; the hand-edit path of sdd did not ask. Reconcile of 7478c882

## E175

Sdd R582 and R584.

## E176

Sdd R585.

## E177

Parent R260, UC15.6.

## E178

The entry point states the build worktree rules once, in its build-along reference.

## E179

Created through the command (derived), from init.

Updated through the command: text.

Updated through the command: text.
