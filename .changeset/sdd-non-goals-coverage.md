---
'cyber-sdd': patch
---

Fixes from [#492](https://github.com/cyberuni/cyber-sdd/issues/492):

- A rule that a non-goal states for a piece being changed is now built, or returned as unmet. The gate's judge reads the spec's non-goals and fails a piece that breaks one.
- `rules.mjs uncovered` says where it looked for a test, and the instructions say how a test is matched to a criterion: list a test file named for something else under `tests:` in the code spec's front matter.
- The instructions say how a realization names a file that has no code spec.
- A spec review makes a closing read that is due without asking you first.
- A `skill check` failure a skill already had before a change is reported apart and no longer blocks the change.
