<!-- ail 1.0 -->

# Branch tools

(approved) Branch tools keep every branch recoverable.
  <!-- ail -->

## Goals

- **G1** (approved) No command loses a branch the Council has not chosen to delete.
  <!-- ail -->
- **G2** (approved) No command moves a branch that is not merged.
  <!-- ail -->

## Architecture

- **AR1** (approved) Commands are pure functions in `src/` that touch no file system.
  <!-- ail -->
