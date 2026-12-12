# Branch tools

Branch tools keep every branch recoverable. (approved)

## Goals

- G1 (approved): No command loses a branch the Council has not chosen to delete.

## Architecture

- AR1 (approved): Commands are pure functions in `src/` that touch no file system.
- AR2 (approved): A branch reaches a command as `{ name, merged }` and nothing else; the branch data the tools read carries no merge date.
