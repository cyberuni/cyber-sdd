---
name: carry
description: "Brings a feature's spec in line with code that was edited by hand, asking only what an agent may not decide. Use when the Council says it edited code by hand and the spec should follow."
---

# Carry a hand edit of the code into the spec

The Council is the person you work for. The code was edited outside the spec. Bring the spec in line with the edit, keep
what it does, and ask the Council only what an agent may not decide. Who made the edit decides nothing.

## The spec

- The feature's spec is `.agents/spec/<feature>/README.md`. The project's, with its goals and architecture, is
  `.agents/spec/README.md`. A code spec is the `<name>.spec.md` beside a code file. Read all of them that touch the feature.
- A statement is `- **R1** (<state>) <text>`, with an annotation on the next line that says what it is taken from:
  `  <!-- ail sdd.from: G1, UC1 -->`. The state says who decided it.
- **Settled** is `approved`, `decided`, or `accepted`: the Council decided it. Never change, move, or remove one, and never
  give a statement one of these states, unless the Council's words say so.
- **The Council's words** say so when they name what is new, as "call it `start`, not `run`" does, or answer an open
  question. "Make the spec follow" is not the Council's yes to changing one. When the code does what they say, change the
  statement: `approved` when the Council saw the new wording, else `decided`. What is taken from it follows, and the tests.
  Quote the words in the `changes.md` beside the spec. When the code does something else, ask, and quote them. When they
  want the edit undone, put the code back and leave the statement. An answered question is taken out.
- **Unsettled** is `tentative`, `derived`, `borrowed`, or `assumed`. A `tentative` statement holds words of the Council
  that were not firm.

Work through the steps below. An earlier session may have done some of them, so look at what is there first. Before you
report, go through them once more against the files as they are now: what changed after you checked it is checked again.

## Steps

1. **Find the edit.** It is every change of the code that the spec does not say yet: in `git status` and `git diff`, and in
   the commits that changed these files and not the spec, older ones too. What is not committed, commit first: the code
   files alone, as they are. When the edit makes the code crash, or breaks a test for a reason no statement gives, say so
   and stop.
2. **Say what it does to each statement** of the feature's spec, the project's spec, and the code spec: the code still does
   the *same*, it *contradicts* the statement, or the statement is *untouched*. Then say which new behavior no statement
   gives. A statement about how the code is built counts too. How the code happens to do it is not a new behavior.
3. **For each statement it contradicts:**
   - Settled: it waits for the Council (step 7). What waits stays to the letter: the statement, its test, and the code,
     which is not tidied either. When one change contradicts several statements, ask one question, about the highest:
     project, then goal, then criterion, then code spec. The others wait with it.
   - Tentative: the same, unless a goal or a use case supports the new behavior and not the old. Then say what the code
     does now, and name that goal in the annotation.
   - Taken from a statement that waits: it waits too.
   - Any other: say what the code does now, with the state `derived`.
4. **For each new behavior,** write one `derived` statement under Criteria with the next free number: what a caller sees,
   in one sentence, in the words of the goal when it has one. Its annotation names the goal and the use case it serves. When
   no goal or use case asks for the behavior, write it all the same, and ask who needs it (step 7). Write none when a
   criterion says it already, or when a statement that waits forbids it: the question covers it.
5. **A test holds each statement you wrote or changed.** Its title starts with the ID, as in `R4: …`, and it fails when
   the behavior is taken out. The project's tests pass, except one that holds a statement that waits.
6. **One look by another agent.** Start one subagent that did not write any of this. Give it the edit and every unsettled
   statement about the changed code, the older ones too, and ask two things. Is a statement false about the code, or
   against another statement, because of the edit? Is something in the edited code wrong or needlessly hand-made, and is the
   agent sure? Tell it what waits for the Council: it leaves that out. Anything else, such as a doubt or a better wording,
   is a remark: change nothing for it, and put it in the report.
   - Fix what is false and what it is sure of, once, keeping what the edit does. Leave a finding that is not so.
   - When you fixed something, ask an agent of each finding only whether it is gone. Undo a fix of the code that did not
     help. A statement that is still false becomes a question.
7. **A question** is a line under Open questions of the feature's spec, in place of `None.`: `- Q1: <the statement's ID,
   what it says, what the code now does, and the choice>. Recommend: <one of them, and why>.` Ask only about a statement
   that waits, or who needs a behavior. Recommend from the goals and from a reason somebody wrote down, which you quote. A
   question asked before keeps its number. A question stops nothing else.
8. **Commit** the files you changed, by name, with a message in the form of the project's history.

## The report

A few lines, that open with what was done: what the edit does, older changes you found on the way among it, each statement
you wrote or changed with its ID and text, what the look found, what you fixed in the code, and the remarks. For each
question: the ID, what the statement says, what the code does, the commit of the edit, and your recommendation. With no
question, ask nothing, and end without an offer to do more.

## Done when

- **C1.** Every settled statement is as it was, or as the Council's words say. Each new behavior has one true `derived`
  statement and a test that fails without it, unless a statement that waits forbids it. The edit is kept, unless the
  Council wants it undone. The Council is asked only about a statement that waits for
  them, or who needs a behavior no goal asks for.
- **C2.** The work is committed.
