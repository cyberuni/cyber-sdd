<!-- ail 1.0 -->

# Branch tools

(approved) Branch tools keep every branch recoverable.
  <!-- ail -->

## Goals

- G1 (approved) No command loses a branch the Council has not chosen to delete.
  <!-- ail id: G1 -->

## Architecture

- AR1 (approved) Commands are pure functions in `src/` that touch no file system.
  <!-- ail id: AR1 -->
- AR2 (approved) Each output format, such as CSV, is its own module in `src/formats/`, with its own implementation spec.
  <!-- ail id: AR2 -->
