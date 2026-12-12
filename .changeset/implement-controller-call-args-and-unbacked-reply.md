---
"cyber-sdd-2": patch
---

The `implement` workflow now passes each controller call's text (its mode word, intent, and references) as the Skill tool's args, never empty args, and reports a controller's reply that the files do not back, such as a file said to have changed that did not, then stops that step instead of making the change itself.
