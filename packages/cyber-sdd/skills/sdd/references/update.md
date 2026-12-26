<!-- ail 1.0; depends: ../SKILL.md#steps, ../SKILL.md#done-when, create.md -->

# A change to an existing feature

Read when the controllers' returns show the intent changes a feature the project has: the Council states the change
in prose, or edited the feature's statements or its code beforehand and asks for the rest to follow.

## Every reply

Every reply this change gives the Council, wherever the run stops (a question, a conflict, a failed check, or the
hand-off), lists the feature's known issues for the Council to pick up. When the feature has a spec folder, run `node
<this skill's folder>/scripts/rules.mjs known-issues <path>...` over its verdict records, its spec's folder and
the folders of its code specs (`src/verdicts/read.spec.md` E5 to E8) before the first reply, and list each
criterion it prints, with its reason; list none when it prints none (`sdd.spec.md` E98, E99). A hand-off (`SKILL.md`
step 9) also gives each criterion's verdict from the gate beside each statement the Council edited (E32).

## Find the feature

1. **Take the feature.** With no feature named, ask the Council which feature, and stop.
2. **Find the feature.** The project is the nearest package, or the repository root. The feature is the folder
   `<project>/.agents/spec/<feature>/`, and its implementation is what the feature's code specs and
   `realization.md` point at, which you do not open. When the feature has no spec folder and no implementation, tell
   the Council, write no file, and stop (`sdd.spec.md` E43). When it has an implementation and no spec folder, its
   first statements come from the implementation through `code-controller`'s Reconcile, placed as derived, and its purpose and
   goals go to the Council (E44).

## Find which end changed

Run `node <this skill's folder>/scripts/rules.mjs changes <feature>` (`src/sdd/changes.spec.md` E1 to E5). It lists
the files changed since the feature's spec last changed, each by kind and end, and each statement added, removed, or
changed in the spec files; `ends` and `both` say which end changed, and `unmatched` lists the changed files no edge of
the feature's realization stands on, for you to place.

- Call `code-controller`'s Reconcile on the code files it lists, as its own call (never folded into an Ask) followed by its `Gate:` over the criteria the edit touches, both before any stop for the Council (`sdd.spec.md` E141, E144), and compare the statements it induces with the spec's. Only that return says
  what the code now does: never derive a statement from your own reading of the change (E165), and say in the call that
  carries its statements to `spec-controller` that they come from the Council's edit of the code. An edit
  the Council made to code, a test included, is a code edit: what it induces is placed as derived, and a conflict with
  a settled statement goes to the Council, even though the Council made the edit.
- Take as the Council's edits the statements named in its words, and those the script lists as changed in the
  feature's spec since its last commit.
- When the code induces no statement the spec lacks or contradicts and no statement was edited, tell the Council,
  send `spec-controller` nothing, and change no spec (E46). The code still changed, so run the workflows as `SKILL.md`'s steps 6
  and 7 say: `code-controller`'s Reconcile and its gate first (`sdd.spec.md` E144), then the workflows, which run only the
  implementation gate.
- When statements were edited, the spec end changed (E47); when the code derived one the spec lacks or contradicts,
  the code end changed (E48); when both, run both, and send `spec-controller` every statement the code induces that the spec
  lacks, not only those that conflict (E49).

## Check the edit against what exists

Send the edit to `spec-controller`'s Ask, and send no Write until the Council has answered every question below. Ask the Council
and stop, writing no file, when any of these holds:

- The edit conflicts with another settled statement of the same feature: name both and ask which holds. Check other
  features only after the Council answers, and raise no question about them until then (E50). One exception: when the
  Council says the feature passes every criterion and still misses its need, its words are edits to the statements
  they change, not a conflict; repair the spec first, as [create](create.md) says for a missed need. A criterion you
  expect the code cannot meet is no conflict either: its check decides.
- The edit conflicts with a settled statement of another feature: name both and ask which holds (E51).
- The return says the edit changes the purpose so far that it no longer describes the feature: ask whether to update
  this feature or create a new one, and follow [create](create.md) if the Council picks a new one (E52).

Then send `spec-controller` the Write: each statement the Council edited in the spec itself is approved, what it states in
a message is placed as `SKILL.md`'s step 5 says, and `spec-controller` revises each unsettled
statement derived from it and records the override; a settled one goes to the Council (E53). When the Council answers
that nobody needs a behavior it added by hand, send the answer to `spec-controller`'s Write, and name to the workflows
the behavior to take out of the code. Run the workflows as
`SKILL.md`'s steps 6 and 7 say: once the `Ready:` call returns the spec ready (`sdd.spec.md` E142).

## Done when

- **C11.** When the named feature has no spec folder and no implementation, the reply tells the Council, and no
  file changed.
- **C12.** The edit went to `spec-controller`'s Ask before any Write, and when the edit changed the purpose so far that it no
  longer describes the feature, the reply asked whether to update this feature or create a new one and wrote no file.
- **C13.** The reply gives each statement the Council edited, with its state, and what the result does, beside
  each criterion's verdict.
- **C80.** Each statement derived from a direct edit of the code came from `code-controller`'s Reconcile, went to
  `spec-controller` as from the Council's edit, and one no goal pays for reached the Council as a question of who needs
  it, with neither the statement nor the behavior dropped before it answered.
- **C14.** When the code derived no statement the spec lacks or contradicts, the reply says so and the spec files
  are unchanged.
- **C15.** When an edit conflicted with a settled statement of the same feature, the reply put that conflict to
  the Council and asked nothing about another feature's statements until the Council answered, and no settled
  statement changed without the Council's answer.
- **C40.** A purpose or goal derived from code went to the Council for approval before the spec's readiness check, and was not
  recorded as settled without its answer; a feature with code and no spec folder took its first statements from its
  code, as derived.
- **C44.** When the feature has a spec folder, the reply lists each of its known issues with its reason for the
  Council to pick up, and lists none when it has none.
