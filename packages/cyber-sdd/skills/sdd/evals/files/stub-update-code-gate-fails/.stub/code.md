## Reconcile

The edit of src/archive.js returns archived/<name> for a merged branch. It touches archive#R1, and induces: `archive` returns a merged branch's name as `archived/<name>` (src/archive.js archive).

## Ask

archive#R1: strained. Its test 'E1: a merged branch is returned under archive/' fails on the edit. The implementation gate does not pass.
