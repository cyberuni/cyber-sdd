---
'cyber-sdd': patch
---

A spec review now settles, and the `sdd` skill states the rules it uses ([#492](https://github.com/cyberuni/cyber-sdd/issues/492)).

- `sdd` says what the leash is and which matters stay yours, the limit on failed rounds, and your choices at a stop. Your answers to a review go back word for word, with where you said them.
- You can ask for more rounds or a change of direction in any open review, not only once it stopped. Answers are still recorded only at a stop, and before one they are written into the spec.
- The independent reader is called for only when the purpose or a goal changes, or a non-goal is reworded, taken out, or added without your settling it. A non-goal you settled calls for no new run. `rounds` prints `readerDue`, and the reader's record holds one hash for each item it covers, which makes an earlier version run the reader again.
- A test about a non-goal nobody settled, where a goal calls for the behavior, is put to you. Gaps no goal needs come to you as one question that proposes non-goals.
- A case on a settled statement is answered or asked as any other. A statement that narrows or excepts a settled one is asked.
- A new feature spec starts with every section, and `sdd` asks before creating a project's first root spec.
