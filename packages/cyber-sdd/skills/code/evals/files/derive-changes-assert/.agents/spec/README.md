# Branch tools

Branch tools keep every branch recoverable. (approved)

## Goals

- G1 (approved): No command loses a branch the Council has not chosen to delete.

## Architecture

- AR1 (approved): Commands are pure functions in `src/` that touch no file system.
- AR2 (approved): Each output format, such as CSV, is its own module in `src/formats/`, with its own functional spec.
