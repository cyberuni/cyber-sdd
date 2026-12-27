---
"cyber-sdd": patch
---

A `carry` run is safer to share and harder to leave half done:

- `code-controller`'s Reconcile opens the run, or the workflow that owns code when it is called without one, and only the workflow that owns code is told to do the steps that call another skill. Each such call carries the line its return ends with.
- Several sessions can use one checkout: `carry start` with a run open says whose features it holds and when it was last touched, and to leave it unless this job started it. `carry drop` takes the features by name and keeps the dropped run. A run written by a newer version is refused.
- `/cyber-sdd:sdd resume` goes on with the saved work's open run.
- The Council's words on a tentative statement now change it, and a written reason is weighed for a statement asked about in the report only.
- A judge's `strained` row with no finding, and a fix that changed nothing, are refused.
- An edit carried to the end is not taken again until it changes, and the report says what the workflow still has to do.
