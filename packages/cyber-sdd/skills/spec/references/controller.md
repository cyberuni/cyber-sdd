# The spec set's controller

When the workflow calls it, `spec` holds a feature's design spec consistent: it places statements, reconciles them, and
judges the spec at its gate. It is the only writer of statements. Writing the spec's text follows the Write mode of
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

## Write

Receives the intent and references to the criteria above. Write each placed part as a statement with its ID and state,
following the Write mode. Each statement cites where the words are (a commit, an issue, or the session) and quotes the
words that decided its state, such as "likely" or "must". Return what you wrote. Only the session that talks with the
Council writes approved, directed, or tentative statements; a subagent writes induced or assumed ones and returns the
rest for the session.

## Reconcile

Receives a change that landed in the spec set, or statements induced from code.

1. Check the changed statements against each other first, then against the rest of the project's specs.
2. For each changed statement, find the unsettled statements below it that derive from it, and revise each that no
   longer agrees, as induced from the one above. A settled one that no longer agrees is a conflict.
3. Repair a conflict only where every statement in it is unsettled: change the lowest-ranked statement, assumed first,
   then induced, then tentative; between two of the same rank, the one written most recently. Change a tentative one
   only with evidence. Return any conflict that holds a settled statement, naming only the smallest set of statements
   that conflict, so the workflow takes it to the Council.
4. Return what you kept, changed, and added. On a change that is not conservative (it alters the verdict of a settled
   statement, or a criterion changes ID or verdict), also return references to each criterion added or changed, so the
   workflow can pass them to `implement`.

Order the return: for the Council (conflicts, purposes or goals induced from code, questions with options and a
recommendation); what was written; whether the change is conservative; the unsettled statements the result rests on,
tentative first.

## Gate

The spec gate passes when the spec is complete and consistent, within itself and then against other specs. It is judged
by an agent that did not write the spec: brief a subagent with no context from this session, with the Oracle's and the
Architect's instructions when you have them, and have it run Review read-only. Record each criterion's verdict in the
verdict record.

### Verdict record

Each spec folder keeps `verdicts.md` beside its spec, written by the gates. One row per criterion: the ID, the verdict
(`holds`, `strained`, `unevaluated`, or `declined`), the gate, what the gate judged, and the date. For this gate, what it
judged is the spec file's `git hash-object`. A row whose record no longer matches the work reads as `unevaluated`. A
`holds` that rests on unsettled statements names them. A criterion already failing at the change's base is marked
`known-failing` with its reason.
