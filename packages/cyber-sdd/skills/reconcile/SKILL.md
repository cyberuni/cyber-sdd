---
name: reconcile
description: "By name only"
---

# Reconcile

Works out what one change implies, so the spec and the implementation can reach a consistent state: where the
Council's words go, which statements below an edit must change, what the edited code now says, which conflicts an
agent may repair and which go to the Council, and whether the other half must follow. `feature`, `spec`, and
`implement` load this skill by name after they edit a spec or an implementation, and act on its report.

It writes nothing. The `spec` skill writes every statement, and the implementation's owner writes every code change;
this skill's report says what they write.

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

Only the session that talks with the Council places approved, directed, or tentative statements. On a subagent,
plan induced or assumed ones only, and return everything else for the Council.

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
   firmly it is worded. When words fit either intent or a statement below it, place them as intent. Each planned
   statement cites where the words are (a commit, an issue, or the session) and quotes the words that decided its
   state, such as "likely" or "must".

2. **Run down.** For each placed or edited statement, find the statements below it that derive from it: a goal's use
   cases, a use case's extensions and criteria. For each unsettled one that no longer agrees, plan its revision, as
   induced from the statement above. A settled one that no longer agrees is a conflict (step 4).

3. **Run through the implementation.** When the change edited the implementation, induce statements from the edited
   code, naming each source as a file and a symbol. Match each induced statement to the spec's statements: it is the
   same statement while it serves the same use case and judges the same thing. A purpose or goal induced from the
   implementation goes into the report for the Council's approval before the spec gate.

4. **Check and resolve conflicts.** Check the changed statements against each other first, then against the rest of
   the project's specs. For each conflict, name the smallest set of statements that conflict.
   - The set holds a settled statement: do not resolve it. Put the set in the report for the Council.
   - Every statement in the set is unsettled: plan a change to the lowest-ranked one, assumed first, then induced, then
     tentative; between two of the same rank, the one written most recently. Change a tentative statement only with
     evidence, such as a test run, research, or a settled statement it contradicts.
   - You cannot tell whether an edit keeps a statement the same: treat it as a conflict with the Council.

   Give each planned change to an unsettled statement a pointer to its evidence. A planned edit keeps the statement's
   ID while it stays the same statement; plan a new ID only when it no longer is.

5. **Decide the hand-off.** The change is conservative when it alters the verdict of no settled statement: for a spec
   edit, every criterion keeps its ID and its verdict in the spec's verdict record (see below); for an implementation
   edit, the induction of step 3 agrees with every settled statement. A conservative change stays in its half. Any other change hands off: a spec change to the
   implementation, an implementation change to the spec.

## Report

Return to the caller, in this order:

1. **For the Council:** each conflict set holding a settled statement, each purpose or goal induced from the
   implementation, and each question from step 1, with its options and a recommendation.
2. **To write:** each statement to place, revise, or override, with its text, its old and new state, and its
   evidence pointer, for the `spec` skill to write; and each code change the induction calls for, for the
   implementation's owner.
3. **Hand-off:** conservative, or the half that must follow.
4. **Rests on:** each unsettled statement the change rests on, tentative ones first, for the Council to confirm at
   review.

## Verdict record

Each spec folder keeps `verdicts.md`, written by the gates and read here. It holds one row per criterion: the ID,
the verdict (`holds`, `strained`, `unevaluated`, or `declined`), the gate that judged it, what it judged, and the
date. What it judged is the spec file's `git hash-object` for the spec gate, and the change's
`git patch-id --stable` against its base for the implementation gate. A row whose record no longer matches the work
reads as `unevaluated`. A `holds` that rests on unsettled statements names them. A criterion that was already failing
at the change's base is marked `known-failing` with its reason.

## Done when

- **C1.** The run changed no file.
- **C2.** Every statement in the report's To write has exactly one state, and none planned on a subagent is approved,
  directed, or tentative.
- **C3.** No settled statement is planned to change without the Council's answer, and each conflict involving one is
  in the report.
- **C4.** The report says whether the change is conservative, and if not, which half follows.
- **C5.** A question from the Council changed no statement and no implementation.
- **C6.** Each planned change to an unsettled statement carries its evidence pointer.
