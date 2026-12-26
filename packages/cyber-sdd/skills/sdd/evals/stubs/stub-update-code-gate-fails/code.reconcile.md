The edit of src/archive.js returns archived/<name> for a merged branch. It touches archive#R1, and induces: `archive` returns a merged branch's name as `archived/<name>` (src/archive.js archive).
Gate: archive#R1: strained, an other failure. Its test 'E1: a merged branch is returned under archive/' crashes with a TypeError in the edited src/archive.js before it reaches its assertion. The implementation gate does not pass.

Next: give the Council that failure and run no workflow.
