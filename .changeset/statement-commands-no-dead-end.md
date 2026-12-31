---
'cyber-sdd': patch
---

`rules.mjs` no longer leaves a statement it gives no way to keep or change:

- `check` passes a `derived` criterion that names no use case while an open question of the spec names its ID ([#454](https://github.com/cyberuni/cyber-sdd/issues/454)).
- `update --remove-why` takes a statement's `sdd.why` out ([#433](https://github.com/cyberuni/cyber-sdd/issues/433)).
- `update "<spec>#UC1 Success" --state <state>` gives a use-case bullet with no state one, and a command that changes a statement, given such a bullet by that name, now says it has no state ([#431](https://github.com/cyberuni/cyber-sdd/issues/431)).
