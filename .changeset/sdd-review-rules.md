---
'cyber-sdd': patch
---

A spec review now settles, and the `sdd` skill states the rules it uses ([#492](https://github.com/cyberuni/cyber-sdd/issues/492)).

- `sdd` says what the leash is, the limit on failed rounds, the choices at a stop, and how your answers are passed on.
- `record round --council ... --as answers` is accepted once no more rounds may fail, before the closing read that stops the review.
- The independent reader is called for again only when the purpose or a goal changes, or a non-goal is taken out. Adding or rewording a non-goal no longer reopens a passed review. `rounds` prints `readerDue`.
- A case on a settled statement with no data at risk is answered by the agent, not put to you.
- A new feature spec starts with every section, and `sdd` asks before creating a project's first root spec.
