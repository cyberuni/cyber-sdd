---
"cyber-sdd": minor
---

`rules.mjs update` and `cyber-sdd spec update` now refuse new words for an unsettled statement that rests on a settled one, until told that the settled one still holds: the code still does what it says, or for words written before their code, the words agree with it. The refusal shows up to three settled statements in full and the `--still-true '<file>#<ID>'` flags to give; `update --batch` takes them as `stillTrue`. A script that rewords statements needs the flags too.
