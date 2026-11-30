---
name: reconcile
description: "By name only"
---

# Reconcile

Brings one change to a consistent state: the Council's words placed as statements, the statements below them and the
implementation agreeing with them, and each conflict either repaired or returned for the Council. `feature`, `spec`,
and `implement` load this skill by name after they edit a spec or an implementation, and act on its report.

The caller passes the change: the Council's words, if any, each statement it edited, and each implementation file it
edited, plus the spec the change belongs to. Work only on that change and what it reaches.

## States

Every statement carries exactly one state. Two are settled.

| State | Comes from | Settled | Who may change it |
| --- | --- | --- | --- |
| approved | the Council wrote, edited, or approved it | yes | the Council |
| directed | an agent, from the Council's firm words about a goal or a done check | yes | the Council |
| tentative | an agent, from the Council's hedged words, or a cause or method the Council named | no | an agent, with evidence |
| induced | an agent, from the implementation or another statement, naming the source | no | an agent, by a newer induction |
| assumed | an agent, with nothing behind it | no | an agent, freely |

Only the session that talks with the Council writes approved, directed, or tentative statements. On a subagent, write
induced or assumed ones only, and return everything else in the report.

## Steps

1. **Place the Council's words.** Skip when the change carries none. Split the words into parts, and place each by
   what it is:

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

   Hedged words are a lean, such as "likely", "probably", or "I think". A cause or a method is tentative however
   firmly it is worded. When words fit either intent or a statement below it, place them as intent. Each placed
   statement cites where the words are (a commit, an issue, or the session) and quotes the words that decided its
   state, such as "likely" or "must".

2. **Run down.** For each placed or edited statement, find the statements below it that derive from it: a goal's use
   cases, a use case's extensions and criteria. Revise each unsettled one to agree, as induced from the statement
   above. Leave a settled one as it is; if it no longer agrees, it is a conflict (step 4).

3. **Run through the implementation.** When the change edited the implementation, induce statements from the edited
   code, naming each source as a file and a symbol. Match each induced statement to the spec's statements: it is the
   same statement while it serves the same use case and judges the same thing. A purpose or goal induced from the
   implementation goes into the report for the Council's approval before the spec gate.

4. **Check and resolve conflicts.** Check the changed statements against each other first, then against the rest of
   the project's specs. For each conflict, name the smallest set of statements that conflict.
   - The set holds a settled statement: do not resolve it. Put the set in the report for the Council.
   - Every statement in the set is unsettled: change the lowest-ranked one, assumed first, then induced, then
     tentative; between two of the same rank, the one written most recently. Change a tentative statement only with
     evidence, such as a test run, research, or a settled statement it contradicts.
   - You cannot tell whether an edit keeps a statement the same: treat it as a conflict with the Council.

   Record each change you make to an unsettled statement, with a pointer to its evidence. Keep a statement's ID
   through any edit that keeps it the same statement; give it a new ID only when it no longer is.

5. **Decide the hand-off.** The change is conservative when it alters the verdict of no settled statement: for a spec
   edit, every criterion keeps its ID and its verdict; for an implementation edit, the induction of step 3 agrees with
   every settled statement. A conservative change stays in its half. Any other change hands off: a spec change to the
   implementation, an implementation change to the spec.

## Report

Return to the caller, in this order:

1. **For the Council:** each conflict set holding a settled statement, each purpose or goal induced from the
   implementation, and each question from step 1, with its options and a recommendation.
2. **Changed:** each statement placed, revised, or overridden, with its old and new state and its evidence pointer.
3. **Hand-off:** conservative, or the half that must follow.
4. **Rests on:** each unsettled statement the change rests on, tentative ones first, for the Council to confirm at
   review.

## Done when

- **C1.** Every statement the run wrote or changed has exactly one state, and none on a subagent is approved,
  directed, or tentative.
- **C2.** No settled statement changed without the Council's answer, and each conflict involving one is in the report.
- **C3.** Each change to an unsettled statement is in the report with its evidence pointer.
- **C4.** The report says whether the change is conservative, and if not, which half follows.
- **C5.** A question from the Council changed no statement and no implementation.
