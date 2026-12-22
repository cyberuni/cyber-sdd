<!-- ail 1.0 -->

# Branch tools

(approved) Branch tools keep every branch recoverable.
  <!-- ail -->

| Child | Skill | Loop |
| --- | --- | --- |
| [stale](stale/spec.md) |  | People find the branches nobody works on. |

## Goals

- G1 (approved) No command loses a branch the Council has not chosen to delete.
  <!-- ail id: G1 -->

## Architecture

- AR1 (approved) Commands are pure functions in `src/` that touch no file system.
  <!-- ail id: AR1 -->
