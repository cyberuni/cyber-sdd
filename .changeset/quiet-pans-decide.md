---
"cyber-sdd-2": minor
---

SDD v2 has a leash: an agent decides what it may change when it is confident of its answer and result, records the decision as `assumed` with its options and reason, and asks the Council about protected matters and about anything with a sign of low confidence. A project spec is drafted whole and returns its questions once, and each question is asked as the spec holds it, with its recommendation and reason.

Checking a spec is now apart from writing it. A Write drafts and returns. A Ready call, sent once a draft is complete, runs the script checks, the spec judge, and, where it is called for, a second agent that writes the tests it expects from the purpose, goals, and non-goals alone. `rules.mjs record reader` records that run, and `record ready` refuses without it.

The Council's firm words are recorded `decided`, reworded to the project's vocabulary or not, but never with anything added; `approved` is only for text the Council wrote or approved.

`rules.mjs validate` now fails a new or reworded open question for the Council that gives no `Recommend:` and `Unsure:`, and a new or reworded `assumed` statement that no open question ending `It is assumed.` names. With `--ready`, it fails a standalone or parent spec with no Goals, Non-goals, or Actors. `rules.mjs --help`, or no command, lists the commands.
