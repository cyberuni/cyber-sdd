---
"cyber-sdd": patch
---

Known weak spots of this release. We ran each of our 338 test cases once, and 309 passed. No failure changed a statement you had settled, lost work, or called unfinished work done. What you may meet:

- An agent stops and asks where it could have gone on, such as when it starts a feature from its code, or deprecates one whose replacement does not exist.
- After a feature is deleted, another spec may keep an assumed line that still names it. The report says so.
- An assumption may come without the options it was chosen from.
- With TDD, `code-controller` may use the built-in architecture guide and miss your project's own `sdd.architect` reference.
- When a check fails and there is no earlier version to compare with, the gate stops the change as it should, but may record the wrong kind of failure, or none.

The full list is in [the issue](https://github.com/cyberuni/cyber-sdd/issues/462). Please report what you meet in real use: we turn it into a test.
