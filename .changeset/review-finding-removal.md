---
"cyber-sdd": minor
---

A finding of a spec's review can no longer make its statement disappear. While the review holds a finding to answer on a statement, `rules.mjs remove` refuses to remove it, unless `--successor` names the statement that keeps its outcome, `--unneeded` quotes the words of the finding that say no goal needs it, or `--decided-by` names where you decided that the statement goes. That decision is kept on the finding, in the review's record.

`record round` now takes each finding with the statement it is on, as `--case "R3: <the finding>"`, or `none:` when it is on none, and refuses one without it. A review an earlier version recorded goes on as it is.

`rounds` and `record round` print `todo`, what each finding calls for, with the whole question of one that waits for the user. A request to act on what a review recorded now goes to the steps of the review.

`renumber` carries the new ID into the findings of an open review.
