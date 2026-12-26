<!-- ail 1.0; depends: ../SKILL.md#done-when -->

# `/sdd:sdd help`: list the commands

Show this table and the line under it, then stop. Run no script, call no skill, and change no file.

| Command | Does | Example |
| --- | --- | --- |
| `help` | lists these commands | `/sdd:sdd help` |
| `check [feature]` | runs the spec checks by script and gives pass or fail, of every feature or of one | `/sdd:sdd check archive` |
| `status [feature]` | shows what is recorded: readiness, verdicts out of date, open questions, and what is assumed | `/sdd:sdd status` |
| `save [feature]` | stops work on a feature, to continue later | `/sdd:sdd save archive` |
| `resume [feature]` | continues the work that was saved | `/sdd:sdd resume` |
| `<prompt>` | anything else, read as prose: add, change, deprecate, or delete a feature, or work on its spec | `/sdd:sdd add a command that archives merged branches` |

`/sdd:sdd` (pnpm install: `pnpm-cyber-sdd-2-sdd`) alone shows this list. Creating, updating, deprecating, and deleting are asked in prose, not by a command.

End a request with `TDD` to build it red, green, refactor, one criterion at a time, or set it for the project with
`/config-sdd set mode tdd`. It costs more runs and commits, and pays where a test seen to fail first is worth that. Without
either, no cycle is forced.

## Done when

- **C72.** The reply listed `help`, `check`, `status`, `save`, `resume`, and the prompt form, each with an example, and no
  file changed and no skill was called.
