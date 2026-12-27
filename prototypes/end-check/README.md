# The end check, a prototype for a paid test

Not a feature and not shipped. It is here to find out, with one paid round, whether agents carry a hand edit of the code
into the spec with the end check, and whether they need its script at all.

| File | What it is |
| --- | --- |
| `page.md` | The instructions, for both arms. The blocks marked `script` are for arm A, those marked `no-script` for arm B |
| `due.mjs`, `statements.mjs` | The script of arm A: what is still due, read from the files; and its reader of a statement |
| `cases/` | The four cases: what a run starts from, and what it must leave behind |
| `build.mjs` | Builds the two arms into `arms/`, which is not committed |
| `round.mjs` | Runs the paid round, one run at a time |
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
node prototypes/end-check/round.mjs --plan                 # the order, and what was spent; runs nothing
node prototypes/end-check/round.mjs                        # the 18 runs of the first round, at most $16
node prototypes/end-check/round.mjs --only b:edit-sorted   # one more run of any case, in either arm
```

- The first run is `a:export-code-spec`, the cheapest case before. When it does not pass, the round stops: read its reply,
  then run the same command with `--go-on`. A run that could not start stops the round at any time.
- A run is started only when $2.25 more still fits the limit, so the round ends at $16 or less. `--limit 40` raises it. The
  same command goes on from the log.
- The arms take turns: one of each case in both arms, then the same again without `edit-conflict` in arm B, then arm A's
  third runs. A round cut short after an even number of runs, up to the 14th, has as many of each arm, on the same cases.
- **Read the lines.** After each run, passed or failed, the lines that changed in the specs are printed, `-` before and `+`
  after. The check refuses a line that is plainly wrong, and cannot tell that one is true.
- The runner calls every run failed, since criterion C2 always fails: that is how the lines reach the record. The outcome
  in the log is C1 alone.
- `round/log.json` holds each outcome, cost, time, and model, and `round/<n>-<arm>-<case>.json` each reply and its calls.
- `capped` is a run that reached its own cap ($2, 90 turns, or 20 minutes). Read it before you count it as a failure.
