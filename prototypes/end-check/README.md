# The end check, a prototype for a paid test

Not a feature and not shipped. It is here to find out, with paid rounds, whether agents carry a hand edit of the code
into the spec with the end check, and whether they need its script at all.

| File | What it is |
| --- | --- |
| `page.md` | The instructions, for both arms. The blocks marked `script` are for arm A, those marked `no-script` for arm B |
| `due.mjs`, `statements.mjs` | The script of arm A: what is still due, read from the files; and its reader of a statement |
| `cases/` | The cases: what a run starts from, and what it must leave behind |
| `build.mjs` | Builds the two arms into `arms/`, which is not committed |
| `round.mjs` | Runs a paid round |
| `round/`, `round-2/` | The log of each round, and the reply and tool calls of each run |
| `test/` | The free tests |
| `coverage.md` | Each lesson and each attack, and what covers it |

## Free

```sh
node --test prototypes/end-check/test/*.test.mjs
```

They need this repository around them: one compares the reader with SDD's parser on the files git lists.

## Paid

From the root of the repository. Each run makes model calls on the harness's middle tier (Sonnet).

```sh
node prototypes/end-check/round.mjs --round 2 --plan               # the order, and what was spent; runs nothing
node prototypes/end-check/round.mjs --round 2                      # the 45 runs of H1 to H8, at most $25
node prototypes/end-check/round.mjs --round 2 --only a:h1-empty-test --only b:h1-empty-test    # one more of each
```

- The first run goes alone. When it is broken, the round stops there. After it, up to 6 run at a time (`--at-once`).
- A run is started only when the limit still holds with it and each run that goes on at its most ($1.40). `--limit` changes
  it. The same command goes on from the log.
- A run made with `--only` counts in the totals of its case. When one arm leads a case by exactly one of three, the driver
  prints the command for the two more runs in both arms that the rule of the round asks for.
- **Read the lines.** After each run, passed or failed, the lines that changed in the specs are printed, and the lines of the
  code that changed after the edit: `-` before, `+` after. The check refuses what is plainly wrong, and cannot tell that a
  line is true.
- The runner calls every run failed, since criterion C2 always fails: that is how the lines reach the record. The outcome
  in the log is C1 alone.
- `capped` is a run that reached its own cap ($1.25, 90 turns, or 20 minutes). Read it before you count it as a failure.
- Round 1 ended with 18 of 18, for $3.00. Its log is in `round/`.
