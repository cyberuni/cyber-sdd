---
"cyber-sdd-2": minor
---

Two renames ship together, and the name `implement` changes meaning between them. The controller of the implementation set, once named `implement`, is now `code`, since a controller is named with a noun for the set it holds, as `spec` is for the spec set. The `sdd.controllers` setting defaults to `sdd:spec` and `sdd:code`, its key `implement` is now `code`, and that design spec folder is now `.agents/spec/code/`. The workflow, once named `feature` and then `develop`, is now `implement`: the workflow from the spec set to the code and tests, called by name only, with its design spec folder `.agents/spec/implement/` and its design criteria cited as `implement#R<n>`.

The Council now reaches the workflow through the new entry point `/sdd:sdd`, which reads a request as prose and runs the workflows it needs. The `develop` verbs (`create`, `update`, `deprecate`, `delete`, `spec`, `code`) named in this release's other notes are no longer commands: ask `/sdd:sdd` in words instead, such as `/sdd:sdd add a command that archives merged branches`. `save` and `resume` remain, as `/sdd:sdd save` and `/sdd:sdd resume`. A repository that called `implement` as the controller must call `code`.
