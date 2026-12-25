<!-- ail 1.0; depends: ../SKILL.md#done-when, controller.md#calls, controller.md#states, controller.md#conflicts-with-a-settled-statement, controller.md#record-entries, controller.md#writing-through-the-commands, controller.md#done-when, write.md, judge.md, ready.md -->

# Write

<!-- ail depends: write.md, controller.md#record-entries, controller.md#writing-through-the-commands, controller.md#conflicts-with-a-settled-statement -->

Receives the intent and references to the criteria above. Write each placed part as a statement with its ID and state,
following the Write mode ([write](write.md)). A call that
drafts any section does all of that mode, not only the placement of the words: it reads the project's sources, has the
draft graded by the cold spec judge, runs the independent reader where [write](write.md) says, and returns each question
[decide or ask](write.md#decide-or-ask) leaves for the Council with its recommendation and the sign that fired. Each statement cites where the words are in its `sdd.from` (a commit, an issue, or the session
as `Council <date>`; see [Record entries](controller.md#record-entries)), and its record entry quotes the words that decided its state,
such as "likely" or "must". Write each statement through the commands ([Writing through the commands](controller.md#writing-through-the-commands)): `create` gives it the next free ID and writes its line in the statement form `- **<ID>** (<state>) <text>`, its `ail` annotation
`<!-- ail sdd.from: <sources>; sdd.serves: <IDs>; sdd.why: <reason> -->` (parent R199, R280; `src/spec/statement.spec.md`), and its record entry of [Record entries](controller.md#record-entries) in the same change. Run `node <this skill's folder>/scripts/rules.mjs lint <the spec file>` on what you wrote: it lists each malformed
statement with its line (`src/spec/statement.spec.md`), and you fix each line this call wrote, through `update`; report any other malformed line without changing it. Return what you wrote, and return each cause and method the words named for `code-controller`, tentative, a cause even when you also wrote it under Causes. Only the session that talks with the
Council writes approved, decided, accepted, or tentative statements; a subagent writes derived, borrowed, or assumed ones and returns the
rest for the session.

When a Write carries the Council's answers to questions you returned, record them as the Council's statements and remove
each answered question, as [Conflicts with a settled statement](controller.md#conflicts-with-a-settled-statement) says for a conflict's.
Then go on in the same call, without asking whether to: redraft what the answers change and return it, never the answers
alone ([write](write.md); `spec-controller.spec.md` E81), and run the readiness step after that. Start the cold spec
judge for the draft yourself. Decide or ask the rest as [write](write.md#decide-or-ask) says.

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
