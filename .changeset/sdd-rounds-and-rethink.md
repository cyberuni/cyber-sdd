---
"cyber-sdd-2": minor
---

A spec review and a failing check now follow one rule: two tries, a rethink, two more tries, then the Council ([cyber-sdd#280](https://github.com/cyberuni/cyber-sdd/issues/280)).

- After two failed tries the agent writes down the assumption its fixes shared and what a test of it showed, and changes approach when it was wrong. A script refuses the third try until then.
- A spec review runs up to four rounds, counted by `rules.mjs rounds` and `record round` in the spec's `verdicts.md`, so a later session goes on from there. Later rounds grade only the text that changed. After the fourth with findings left, the Council accepts the spec as is, keeps going, or changes direction.
- `rules.mjs record ready` needs a recorded round that left nothing, or `--accepted-by` and `--left` when the Council accepted the findings left; the readiness row then says so.
- `rules.mjs revisions` stops at four revisions for every kind of failure (it was two, and three for a judge finding), and fails with `rethinkDue` until the rethink is committed.
