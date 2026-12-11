# Branch tools

Branch tools keep every branch recoverable. (approved)

## Goals

- G10 (approved): No command loses a branch the Council has not chosen to delete.

## Architecture

- AR1 (approved): Commands are pure functions in `src/` that touch no file system.
