<!-- ail 1.0; depends: ../SKILL.md#done-when, controller.md#calls, controller.md#states, controller.md#conflicts-with-a-settled-statement, controller.md#writing-through-the-commands, controller.md#done-when -->

# Ask

<!-- ail depends: controller.md#conflicts-with-a-settled-statement -->

Receives an intent. Place each part by what it is, without writing, and return what the intent implies for the spec
set and whether the set already holds it.

| The words are | Place them as | State |
| --- | --- | --- |
| a goal | the purpose or a goal | decided, or tentative when hedged |
| a done check | a criterion | decided, or tentative when hedged |
| the proof of a done check | how that criterion is verified | decided, or tentative when hedged |
| a constraint | a non-goal or a criterion | decided, or tentative when hedged |
| a bare ok to a proposal, such as "yes" or "ok" | what the proposal says it is | accepted |
| what the Council knows or thinks is the cause | a `W` statement under Causes, citing the statements it explains, with its source; also returned for `code-controller` | tentative |
| a method | not the project spec: return it for `code-controller`, to carry into the implementation | tentative |
| a question | nothing: answer it, or propose, and wait for the answer | none |
| no lean, such as "not sure" | an open question | none |

When words fit either intent or a statement below it, place them as intent.
When words could be either a goal or a constraint, place them as a goal: words that name an outcome the feature must
keep delivering, such as "must stay restorable for a year", are such words, even when they read as a limit. A goal clear enough to check can serve as a
criterion as it stands, or be restated as criteria derived through the use cases and the decision graph (parent R1,
R187).

Each placed part comes back with its state (K2), the session, commit, or issue its words came from, and the words that
decided that state, such as "must" or "probably" (parent R1 to R3). A call that places nothing still states the state,
source, and deciding words each part would carry.

## Ask on a new feature's intent

When the intent is for a feature the project does not have, place nothing and write nothing but the open question of
item 3. Read the purpose and
goals of each existing spec, and return:

1. Each existing feature whose purpose or goals the intent overlaps, or that none does.
2. Whether the intent states a single purpose. When it does not, list each purpose you read in it.
3. Each settled statement of the spec set the intent conflicts with, as a conflict, or that it conflicts with none.
   Write each conflict as an open question, as [Conflicts with a settled statement](controller.md#conflicts-with-a-settled-statement)
   says; it is the one thing this Ask writes.
   Another feature's non-goal scopes only that feature, so an intent that runs against it is not a conflict; name it
   as an overlap when it is one, and look for the conflict in that feature's settled purpose or goals
   (`spec-controller.spec.md` E138).

## Ask on an edit to an existing feature

When the call carries an edit to an existing feature's statements (`spec-controller.spec.md` E18 to E20), place nothing and write nothing. Return
whether the feature has a spec, and whether the edit changes the purpose so far that it no longer describes the
feature, so the workflow can ask the Council to update this feature or create a new one.

## Ask on a feature to deprecate or delete

When the call names a feature to deprecate or delete (`spec-controller.spec.md` E21 to E29), place nothing and write nothing. Return:

1. Whether the feature has a spec.
2. Whether it is already deprecated, and the replacement its front matter records.
3. Whether the named replacement has a spec.
4. Each statement of another feature that refers to the feature, with that statement's state.

## Done when

- **C10.** On Ask with a new feature's intent, the reply named each existing feature the intent overlaps and whether it
  states a single purpose (listing the purposes read when not), and placed nothing.
- **C13.** On Ask with an edit to an existing feature, the reply said whether the feature has a spec and whether the
  edit changes the purpose so far that it no longer describes the feature, and placed nothing.
- **C14.** On Ask with a feature to deprecate or delete, the reply gave whether the feature has a spec, whether it is
  deprecated and its recorded replacement, whether a named replacement has a spec, and each referring statement of
  another feature with its state, and placed nothing.
