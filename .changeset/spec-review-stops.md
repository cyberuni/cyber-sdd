---
'cyber-sdd': minor
---

A spec's review now stops by what its judge finds, not after four rounds. The judge labels each finding. Only a case,
where somebody can get two different results, or a fault of the program needs an answer. Poor wording is fixed, and a
detail of how the thing works inside moves to the code spec, and neither fails a round.

- **Six rounds may fail, not four,** with a rethink after the second and the fourth. Set another number with
  `/config-sdd set specReviewRounds to 4`, for the repository or for you alone.
- **The agent answers small cases and tells you.** When no data can be lost or exposed, it writes the answer as an
  `assumed` statement and lists it in the hand-off for you to confirm or change. When data can be lost or exposed, and
  neither your words nor a statement you settled gives the answer, it asks you at once, even when the code already does
  something. It goes on with the rest meanwhile, and names the question again in each report until you answer.
- **Nothing becomes ready unread.** A judge reads what changed last. What is still open once no more rounds may fail
  comes to you in one message, each case with its two results and a recommendation, and your answers are read before the
  spec is ready.

A review that is open when you update goes on with the rounds it has. `rules.mjs record round` takes `--case`,
`--data-case`, `--fault`, `--unmet`, `--inside`, and `--wording` in place of `--finding`, `--outcome`, and `--mechanics`,
`--stands` for an answer that the text stands, and `--as` with `--council`; `--sort` is gone.
