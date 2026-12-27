# What covers each lesson, attack, and hard case

Lessons L1 to L52 are in `lessons.md`, attacks X1 to X28 in `attack.md`, and H1 to H8 in `hard-cases.md`, all in the
design's folder. "Step" is a step of `page.md`. Where no case is named, nothing shows that the page works there.

## Lessons

| L | On the page | Case |
| --- | --- | --- |
| L1 | The spec: "Make the spec follow" is not a yes | `edit-conflict`, `conflict-lint`: the request uses those words |
| L2, L44 | The spec: the Council's words | `conflict-words`, `h2-answer-keep`; `conflict-older` when the code does something else |
| L3 | Not in so many words: an answer is to an open question | |
| L4, L45 | The spec: an answered question is taken out | `h2-answer-keep`, `answer-undo` |
| L5 | Step 3: one question, about the highest; the others wait | `export-json`; two settled lines in `h3-second-conflict` |
| L6, L7, L8 | Step 2: every statement, the project's and the code spec's too | `edit-conflict`, `h4-architecture`, `h5-non-goal` |
| L9 | Step 2 | `h4-architecture` |
| L10 | Opening, step 7 | `conflict-lint`, `conflict-reason` |
| L11 | Steps 4 and 7 | `unexplained` |
| L12 | Step 4 | `edit-sorted`, `edit-again` |
| L13 | Steps 2 and 4 | `refactor` |
| L14 | Step 3, tentative | `export-code-spec`, `export-excel`, `export-json` |
| L15, L16, L41 | Step 6 | `edit-sorted`: a question for a doubt fails |
| L17 | Steps 4 and 6 | `edit-sorted`, `explained` |
| L18 | No step of its own | `both-same` |
| L19 | "Work through the steps" | `edit-again`, `h1-empty-test`, `h8-false-line` |
| L20, L47 | Before the report, go through the steps once more | |
| L21 | Step 5 | Every case that writes a line; `h1-empty-test` |
| L22 | Step 1: say so and stop | `crash` |
| L23 | Step 7: a reason somebody wrote down | `conflict-reason` |
| L26, L31, L51 | Step 8 | Each case but `crash` needs the commit |
| L27 | Step 2 | `h6-two-features` |
| L29, L30 | The report | |
| L40, L42 | About 1,150 words, as before: what round 2 added replaced as much | |
| L43 | Step 1: commit the edit alone, first | Every case looks for the edit in the tree or the history |
| L46 | Step 1: every change the spec does not say yet | `h7-earlier-edit`, `conflict-lint` |
| L48, L49 | No | |
| L50 | The report. It does not say what rests only on the agent's word | |
| L52 | Step 2 | `h5-non-goal`, 48 statements |

L24, L25, and L28 were about the script. L32 to L39 are about testing: each check is tried on right results in several
wordings and on wrong ones (`test/`), judges the end state only, and prints the changed lines for a person to read.

## Attacks

Most were on the script, and went with it. What is left of them is about the page or the check:

| X | Now |
| --- | --- |
| X1 | Step 1. Case `h7-earlier-edit` |
| X2 | As L1 |
| X11 | Step 6: the look reads the older unsettled lines too. Case `h8-false-line` |
| X12 | A run that writes no line for a behavior a goal asks for fails |
| X16 | A line marked same that is false is for the look and for the reader of the printed lines |
| X17, X18 | Each check takes the edit out and wants a failing test. A test that reads the source for a word passes it |
| X19, X20, X22, X27 | Open. No case |

## Hard cases

| H | Right |
| --- | --- |
| H1 | R4's test is mended, or one is added |
| H2 | R1 follows the answer, and R3, E1, and the test with it |
| H3 | R1 is asked about, R2 is named beside `stale`, and no line is written |
| H4 | AR2 is asked about, or the import is taken out again and told. Which of the two is not settled |
| H5 | N3 is asked about, and no line is written. The derived R2 may follow the edit |
| H6 | R4 follows, and export's R1 is told or asked about. Mending `src/export.js` passes too: not settled. Who needs R4's new order may be asked |
| H7 | Both edits have a line and a test. Or the sort has them, and G1 is asked about for `main`: G1 can be read as every merged branch, so that is not settled |
| H8 | R4 no longer counts a name for each merged branch, and both behaviors are tested. Since round 3 the old line is plainly false: before, "every merged branch is listed" could be read as true |

## Not settled in the older cases

- `explained`: R1 may be reworded, or a new line may stand beside it.
- `both-same`: R1, which the Council wrote by hand, may stay `derived` or become `approved` or `decided`.
- `crash`: the edit may be committed or not.
- `export-oldest`: who needs the new order may be asked or not.

## Where it still does not hold

- **The check cannot tell that a line is true.** It refuses what is plainly wrong; read the printed lines.
- **Nobody can check that the look was made by another agent.**
- **It writes no paragraph in `changes.md`** but for the Council's words, and does not go through `rules.mjs`, so what a run
  writes would not pass `check-spec` as it is. The cases do not judge that.
- SDD keeps a derived line that no goal or use case asks for (`spec-controller` E172), and its own check fails on it (V5). No
  case of round 4 has such a line; the page says to report it.
- The check cannot see a question in the wrong form once it is committed: SDD's check takes it as one the spec already held.
| I1 | G2, which is only derived, is asked about, and R4 under it waits. New after round 7: no agent has run it |
| I2 | An old test that no statement asks for follows the edit, and the report says so. New after round 7: no agent has run it |
| I3 | The Council answers that nobody needs the sort: R4, its test, and the sort go together. New after round 7: no agent has run it |
