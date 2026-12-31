---
'cyber-sdd': patch
---

The `sdd` skill now builds along before it asks you, when it is unsure and a build could show something ([#400](https://github.com/cyberuni/cyber-sdd/issues/400)).

- A fact the build settles is recorded `assumed` with its evidence. What you want, settled statements, scope, and what should happen where data is at risk still come to you, with what each option did.
- You can ask for a build-along at any time. It changes nothing outside the workspace.
- A build that changes project files runs in its own git worktree, so your uncommitted work stays as it is. You are asked where your later edits overlap it, and what to do with a worktree that still holds code worth keeping.
- Once the spec is ready, the build is brought into your tree, code the spec does not hold is removed, and the rest passes Reconcile.
- A skill name your settings give that is not installed is reported, and nothing runs in its place. When one of several features fails, no workflow runs for any of them.
