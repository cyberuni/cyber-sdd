# The spec set's controller

When the workflow calls it, `spec` holds a feature's design spec consistent: it places statements, reconciles them, and
rolls up each design criterion over the mapping from the verdicts below it, beside its acceptance check. It judges no criterion: only the test runner does. It is the only writer of statements. Writing the spec's text follows the Write mode of
`SKILL.md`; this file adds what the controller does around it.

A call carries intent and references to criteria (IDs and the spec file), never the criteria's text. Within one
session, a call is this skill loaded by name, or a subagent briefed with the call's shape.

## States

Every statement has exactly one state. Approved and directed are settled.

| State | Comes from | Settled | Who may change it |
| --- | --- | --- | --- |
| approved | the Council wrote, edited, or approved it | yes | the Council |
| directed | an agent, from the Council's firm words | yes | the Council |
| tentative | an agent, from the Council's hedged words, or a cause or method it named | no | an agent, with evidence |
| induced | an agent, from the implementation or another statement, naming the source | no | an agent, by a newer induction |
| assumed | an agent, with nothing behind it | no | an agent, freely |

Hedged words are a lean, such as "likely", "probably", or "I think". A cause or a method is tentative however firmly it
is worded. An agent records each change it makes to an unsettled statement, with a pointer to its evidence, and keeps
the statement's ID while it stays the same statement (it serves the same use case and judges the same thing). When you
cannot tell whether an edit keeps a statement the same, treat it as a conflict with the Council.

## Ask

Receives an intent. Place each part by what it is, without writing, and return what the intent implies for the spec
set and whether the set already holds it.

| The words are | Place them as | State |
| --- | --- | --- |
| a goal | the purpose or a goal | directed, or tentative when hedged |
| a done check | a criterion | directed, or tentative when hedged |
| the proof of a done check | how that criterion is verified | directed, or tentative when hedged |
| a constraint | a non-goal or a criterion | directed, or tentative when hedged |
| what the Council knows or thinks is the cause | context for the work | tentative |
| a method | the implementation | tentative |
| a question | nothing: answer it, or propose, and wait for the answer | none |
| no lean, such as "not sure" | an open question | none |

When words fit either intent or a statement below it, place them as intent.

### Ask on a new feature's intent

When the intent is for a feature the project does not have, place nothing and write nothing. Read the purpose and
goals of each existing spec, and return:

1. Each existing feature whose purpose or goals the intent overlaps, or that none does.
2. Whether the intent states a single purpose. When it does not, list each purpose you read in it.

### Ask on an edit to an existing feature

When the call carries an edit to an existing feature's statements (R133), place nothing and write nothing. Return
whether the feature has a spec, and whether the edit changes the purpose so far that it no longer describes the
feature, so the workflow can ask the Council to update this feature or create a new one.

### Ask on a feature to deprecate or delete

When the call names a feature to deprecate or delete (R140), place nothing and write nothing. Return:

1. Whether the feature has a spec.
2. Whether it is already deprecated, and the replacement its front matter records.
3. Whether the named replacement has a spec.
4. Each statement of another feature that refers to the feature, with that statement's state.

## Write

Receives the intent and references to the criteria above. Write each placed part as a statement with its ID and state,
following the Write mode. Each statement cites where the words are (a commit, an issue, or the session) and quotes the
words that decided its state, such as "likely" or "must". Return what you wrote. Only the session that talks with the
Council writes approved, directed, or tentative statements; a subagent writes induced or assumed ones and returns the
rest for the session.

### Write after a miss or a failed verdict

Two Writes carry more than intent. Each names the outcome it came from.

1. **A missed need.** The Council says a created feature missed its need, and every criterion passed. Revise the
   feature's intent or criteria to cover the need, following the Write mode, and return references to each criterion
   you added or changed. A change you would make to a settled statement is not made: return it as a conflict.
2. **A failed verdict with evidence.** The Write carries evidence that an unsettled statement, not the code, was
   wrong. Revise that statement, record the evidence on it as the States section says, and return the revision, naming
   the statement, for the workflow's hand-off. With no such evidence, revise nothing, and say that no statement was
   revised because the Write carried no evidence.

### Write with a deprecation or a deletion

1. **A deprecation** (R141). Set `deprecated: true` in the front matter of the feature's design spec, and
   `replaced-by: <feature>` when the call named a replacement. Mark no functional spec and change no criterion. When
   the feature is already marked and the replacement differs, change `replaced-by` and record the change.
2. **A deletion** (R148). Remove the feature's spec folder. Revise each unsettled statement of another feature that
   refers to the deleted feature, as Reconcile does, and record each revision. Change no settled statement: return
   each one that refers to the deleted feature as a conflict.

## Reconcile

Receives a change that landed in the spec set, or statements induced from code.

1. Check the changed statements against each other first, then against the rest of the project's specs.
2. For each changed statement, find the unsettled statements below it that derive from it, and revise each that no
   longer agrees, as induced from the one above. A settled one that no longer agrees is a conflict.
3. Repair a conflict only where every statement in it is unsettled: change the lowest-ranked statement, assumed first,
   then induced, then tentative; between two of the same rank, the one written most recently. Change a tentative one
   only with evidence. Return any conflict that holds a settled statement, naming only the smallest set of statements
   that conflict, so the workflow takes it to the Council.
4. Keep the rung consistent. Have a fresh subagent that did not write the spec review its consistency and its
   structure, with the Architect's instructions when you have them. The Oracle's review of every touched feature
   is the workflow's, not yours. The reviewer is read-only: it only reports what is wrong in the rung the change
   touches, within the change's scope; a wider improvement is proposed apart from the change. You are the only writer (R87), so you apply the fixes. This review is
   part of Reconcile, not the gate (K9).
5. Return what you kept, changed, and added, with references to each criterion you added or changed. Send nothing down
   yourself: the workflow sends the references to `implement`.

Order the return: for the Council (conflicts, purposes or goals induced from code, questions with options and a
recommendation); what was written; whether the change is conservative; the unsettled statements the result rests on,
tentative first.

## Roll-up

Receives the verdicts the workflow carries up from `implement`: one per functional criterion, and one per design
criterion's acceptance check. Only the test runner decides a criterion, so this call judges nothing.

The mapping is `mapping.md` in the design spec folder, kept by the workflow, not by you: one row per design criterion,
naming the functional specs and criterion IDs mapped to it. Roll up over it, not over the functional criteria's own
citations. A design criterion's acceptance check is a test or an eval written from the criterion itself, which
exercises the feature's observable outcome black-box.

For each touched design criterion:

- Its **roll-up** holds when every functional criterion mapped to it holds. If any of them is `strained`, the roll-up
  is `strained`. A criterion whose only failing mapped criteria are `known-failing` rolls up as `known-failing`, not
  `strained` (R13).
- It passes when its acceptance check holds and its roll-up holds, `known-failing` counting as for any verdict.
- When the two disagree, it does not pass, and you return the disagreement to the workflow as a finding for the
  Oracle: acceptance holds but a mapped functional criterion is `strained` (the mapping points at the wrong thing, or
  that functional criterion asks more than the design needs); roll-up holds but acceptance is `strained` (the mapping
  misses a piece).
- With no acceptance check, or no row in the mapping, it is `unevaluated` and is listed as untraced in the hand-off.
- Only `holds` and `known-failing` pass the gate. `unevaluated`, `strained`, and `declined` do not.
- Record each criterion's verdict in the design spec's verdict record, and report whether the spec's criteria hold.

### Verdict record

Each rung keeps its own verdict record beside its spec. This one is `verdicts.md` in the design spec folder, written by the roll-up; `implement` writes the functional record beside the functional spec. One row per criterion: the ID, the verdict
(`holds`, `known-failing`, `strained`, `unevaluated`, or `declined`), what it judged, and the date. `strained` is an
unmet criterion, of the kind C22 of the criteria governance (`.agents/spec/governances/criteria-governance.md`) gives;
`declined` comes only from the Council (C24), never from the test runner. Each row records the commit its check ran at. A design row
also names the mapping rows and the functional rows it rolled up, and the acceptance check's verdict. A later commit
leaves a row standing only when `git diff <commit>..HEAD` touches none of the criterion's inputs (its spec file, its
mapped code, or its check); otherwise it reads as `unevaluated` (R82). A
`holds` that rests on unsettled statements names them. A criterion already failing at the change's base is marked
`known-failing` with its reason.
