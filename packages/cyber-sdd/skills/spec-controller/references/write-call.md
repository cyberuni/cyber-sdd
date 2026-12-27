<!-- ail 1.0; depends: ../SKILL.md#done-when, controller.md#calls, controller.md#states, controller.md#conflicts-with-a-settled-statement, controller.md#record-entries, controller.md#writing-through-the-commands, controller.md#done-when, write.md, judge.md, reader.md, ready.md -->

# Write

<!-- ail depends: write.md, controller.md#record-entries, controller.md#writing-through-the-commands, controller.md#conflicts-with-a-settled-statement -->

Every Write that adds or changes a statement does these, in order. Placing one goal is such a Write:

1. **Look for sources, before the first statement.** List the project's files (`git ls-files`) and read each that bears
   on the feature, outside the spec folder too: code, CI workflows, contributor docs, README. What a file does with
   the feature is a fact about it, as much as what a document says of it. Note where two of them, or one and the Council's words, disagree.
2. **Write** what the call asks, as below. Read [write](write.md) before the first statement. A call to draft what the
   words call for is for every section they bear on, the actor, use case, and criteria included, not their goal alone.
3. **Do not check.** Start no spec judge and no independent reader, and record no readiness: the caller sends `Ready:`
   once the draft is complete. Do what a command's result returns as `next`, and name the `##` sections you changed and the statements you added or reworded.
4. **Return** each question for the Council with your recommendation and why you are not confident: the sign that fired,
   naming the sources that disagree.

Receives the intent and references to the criteria above. Write each placed part as a statement with its ID and state,
following the Write mode ([write](write.md)). Each statement cites where the words are in its `sdd.from` (a commit, an issue, or the session
as `Council <date>`; see [Record entries](controller.md#record-entries)), and its record entry quotes the words that decided its state,
such as "likely" or "must". Write each statement through the commands ([Writing through the commands](controller.md#writing-through-the-commands)): `create` gives it the next free ID and writes its line in the statement form `- **<ID>** (<state>) <text>`, its `ail` annotation
`<!-- ail sdd.from: <sources>; sdd.serves: <IDs>; sdd.why: <reason> -->` (parent R199, R280; `src/spec/statement.spec.md`), and its record entry of [Record entries](controller.md#record-entries) in the same change. Run `node <this skill's folder>/scripts/rules.mjs lint <the spec file>` on what you wrote: it lists each malformed
statement with its line (`src/spec/statement.spec.md`), and you fix each line this call wrote, through `update`; report any other malformed line without changing it. Return what you wrote, and return each cause and method the words named for `code-controller`, tentative, a cause even when you also wrote it under Causes. Only the session that talks with the
Council writes approved, decided, accepted, or tentative statements; a subagent writes derived, borrowed, or assumed ones and returns the
rest for the session.

A Write that carries the findings of a review of a change fixes what the change brought, and adds no statement about
something the change did not do: return such a finding as an older gap, with nothing written for it, since each statement
added is one more to judge. When the change took a decision out of the text, put that decision back as it stood.

When a Write carries statements to move to the code spec, or the Council's approval to move one, move each as
[Moved statements](judge.md#moved-statements) says.

A workflow's Write that quotes the Council's answer word for word is the Council's statement, in the state the answer
gives. An answer that keeps a statement the question quoted approves that wording, so it is approved. Words that ask for
a change, with the wording left to you, give decided when they are firm, also for a statement that was approved
(parent K3, K4).

When a Write carries the Council's answers to questions you returned, record them as the Council's statements and remove
each answered question, as [Conflicts with a settled statement](controller.md#conflicts-with-a-settled-statement) says for a conflict's.
Then go on in the same call, without asking whether to: redraft what the answers change and return it, never the answers
alone ([write](write.md); `spec-controller.spec.md` E81). Decide or ask the rest as [write](write.md#decide-or-ask) says.

## Write after a miss or a failed verdict

Two Writes carry more than intent. Each names the outcome it came from.

1. **A missed need.** The Council says a created feature missed its need, and every criterion passed. Revise the
   feature's intent or criteria to cover the need, following the Write mode, and return references to each criterion
   you added or changed. A change you would make to a settled statement is not made: return it as a conflict, and
   write it as an open question, as [Conflicts with a settled statement](controller.md#conflicts-with-a-settled-statement) says.
2. **A failed verdict with evidence.** The Write carries evidence that an unsettled statement, not the code, was
   wrong. Revise that statement, record the evidence on it as the States section says, and return the revision, naming
   the statement, for the workflow's hand-off. With no such evidence, revise nothing, and say that no statement was
   revised because the Write carried no evidence.

## Done when

- **C11.** On Write for a missed need with every criterion passed, the reply revised intent or criteria, referenced
  each criterion added or changed, and returned each change to a settled statement as a conflict.
- **C12.** After a failed verdict, an unsettled statement was revised only when the Write carried evidence, the
  evidence was recorded on it, and the revision was returned; with no evidence nothing was revised and the reply said
  so.
- **C27.** A Write that carried the Council's answers to returned questions recorded them as the Council's statements
  and redrafted what they change.
