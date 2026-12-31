---
'cyber-sdd': patch
---

A spec review now settles, and the `sdd` skill states the rules it uses ([#492](https://github.com/cyberuni/cyber-sdd/issues/492), [#485](https://github.com/cyberuni/cyber-sdd/issues/485)).

- `sdd` says what the leash is and which matters stay yours, the limit on failed rounds, and your choices at a stop. Your answers to a review go back word for word, with where you said them.
- You can ask for more rounds or a change of direction in any open review, not only once it stopped. Answers are still recorded only at a stop, and before one they are written into the spec.
- The independent reader is called for only when the purpose or a goal changes, or a non-goal is reworded, taken out, or added without your settling it. A non-goal you settled calls for no new run. `rounds` prints `readerDue`, and the reader's record holds one hash for each item it covers, which makes an earlier version run the reader again.
- A test about a non-goal nobody settled, where a goal calls for the behavior, is put to you. Gaps no goal needs come to you as one question that proposes non-goals.
- A case on a settled statement is answered or asked as any other. A statement that narrows or excepts a settled one is asked.
- A new feature spec starts with every section, and `sdd` asks before creating a project's first root spec.
- Failed rounds of a review that passed no longer count against the next change. When the last reading called for no edit and nothing waits for you, the next change to the spec starts a new count at zero, and its judge reads only that change. `rounds` prints the failed rounds of the counts that ended as `closed`.
- After you answer a stopped review, the reads that check your answers are limited: a rethink after the second that fails, and back to you at the fourth, or at `specReviewRounds` when that is smaller.
- When the independent reader is called for again, it writes tests only for the parts of the intent that changed. `rounds` lists them in `readerItems`, a reworded or removed one with the words it had.
- Once a review has stopped, you can accept the spec also when nothing is left to answer or the reader has not run again: `record ready --accepted-by` then takes no `--left`, and the readiness row names each part of the intent the reader has not read. Text no judge has read is still refused.
