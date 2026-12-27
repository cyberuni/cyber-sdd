# The end check, a prototype for a paid test

Not a feature and not shipped. It is here to find out, with paid rounds, whether a page alone gets agents to carry a hand
edit of the code into the spec. Rounds 1 and 2 also tried a script that says what is still due. It won no case and lost
two, so it was taken out: it is in the history at 171d251f.

| File | What it is |
| --- | --- |
| `page.md` | The instructions of round 3, unchanged since |
| `page-sdd.md` | The instructions as they would read inside SDD, writing through `rules.mjs`. Round 4 runs them |
| `cases/` | The cases: what a run starts from, and what it must leave behind |
| `statements.mjs` | How the check reads a statement |
| `build.mjs` | Builds the page and its cases into `built/`, which is not committed |
| `round.mjs` | Runs a paid round |
| `reply.mjs` | What is judged or printed of a run's reply |
| `round/`, `round-2/`, `round-3/` | The log of each round, and the reply and tool calls of each run |
| `test/` | The free tests |
| `coverage.md` | Each lesson, attack, and hard case, and what covers it |

## Free

```sh
node --test prototypes/end-check/test/*.test.mjs
```

They need this repository around them: one compares the reader with SDD's parser on the files git lists.

## Paid

From the root of the repository. Each run makes model calls on the harness's middle tier (Sonnet).

```sh
node prototypes/end-check/round.mjs --plan               # the order, and what was spent; runs nothing
node prototypes/end-check/round.mjs                      # 14 cases, three times each, at most $20
node prototypes/end-check/round.mjs --only edit-sorted         # one more run of a case
```

- To try the whole round for free first, with a known right result in place of the agent, which takes some minutes:
  `ROUND_DIR=<an empty folder> AGENTKIT=prototypes/end-check/test/dry-run.mjs node prototypes/end-check/round.mjs`.
- Every spec passes SDD's own checks before the agent starts, and must pass them at the end.
- `WRITTEN WITHOUT THE SCRIPT` names each line that no call of `rules.mjs` gave. It does not fail the run by itself: the
  script of a run notes its calls beside itself, and `check.mjs` compares.
- The first run goes alone. When it is broken, the round stops there. After it, up to 6 run at a time (`--at-once`).
- A run is started only when the limit still holds with it and each run that goes on at its most ($1.40). `--limit` changes
  it. The same command goes on from the log. Every case runs once before any runs twice.
- **Read the lines.** After each run, passed or failed, the lines that changed in the specs are printed, then those of the code
  after the edit, of the tests, and of `changes.md`: `-` before, `+` after. The runner keeps 2,000 characters; what is cut is said. The check refuses what is plainly wrong, and cannot tell that a
  line is true.
- The runner calls every run failed, since criterion C2 always fails: that is how the lines reach the record. The outcome
  in the log is C1 alone.
- `capped` is a run that reached its own cap ($1.25, 90 turns, or 20 minutes). Read it before you count it as a failure.

## Add a case

Give it the same name in four places: `CASES` in `build.mjs`, which names the project it starts from, a function in
`cases/setup.mjs`, an entry in `cases/evals.yaml`, and one in `cases/check.mjs`. `test/older-results.mjs` holds what its
check must pass and fail, and a free test fails for a case that has none there.
