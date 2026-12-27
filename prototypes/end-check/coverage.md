# What covers each lesson and each attack

Lessons L1 to L52 are in `lessons.md`, attacks X1 to X28 in `attack.md`, and H1 to H8 in `hard-cases.md`, all in the
design's folder. "Test" is a free
test in `test/`, "page" is a step of `page.md`, and "case" is one of the four paid cases. "Round 2" is not covered yet, and
no case of the first round needs it. Where only the page covers a lesson, nothing but a paid run can show that it works.

## Lessons

| L | Covered by |
| --- | --- |
| L1 | Page, The spec: "Make the spec follow" is not a yes. The script takes no words at all (test L1, X2). Case `edit-conflict` uses those very words, in both arms |
| L2 | Page, The spec, in both arms: words that name what is new change the line, `approved` or `decided`, and are quoted in `changes.md`. The script cannot take them, so arm B alone runs `h2-answer-keep`. `conflict-words` is next |
| L3 | Not on the page in so many words: an answer is to an open question |
| L4 | Case `h2-answer-keep`, for "keep the edit". "Undo": page, and a case is next |
| L5 | Page, step 3. Test L5, for lines taken from one another. Two unrelated settled lines would give two questions |
| L6 | Page, step 2: a mark for each statement. Test F75 |
| L7 | Test E50, E51 (words the edit took out), test L7 (the source of a code-spec line), and a failing test that no waiting line explains is due |
| L8 | Test F75. The account names the code spec's lines too |
| L9 | Page, The spec and step 2. Test L9. Case `h4-architecture`. Only `.agents/spec/README.md` is read, not an `architecture.md` beside it |
| L10 | Page, opening and step 7. No case: `conflict-lint` and `conflict-reason` come later |
| L11 | Page, steps 4 and 7. No case yet: `unexplained`. The script does not check that the question is there |
| L12 | In part, as X12. Cases `edit-sorted` and `edit-again` fail a run that writes no line |
| L13 | Page, steps 2 and 4. Test L13. A look is still asked for |
| L14 | Page, step 3. Test F77 and "a tentative line waits". Case `export-code-spec` |
| L15 | Page, step 6. Tests F78 and F79, and a finding that was never so needs no change (test). Undoing a fix that did not help is on the page only |
| L16 | Page, step 6: a remark changes nothing. Test F78: the second look takes no new finding. A finding about a statement that waits is not due (test) |
| L17 | Page, step 4: the words of the goal. Step 6: a doubt is a remark. The reply check of `edit-sorted` fails a question about it |
| L18 | Nothing of its own: a line that says what the code does is marked same. Round 2, `both-same`; a settled line edited by hand would be put back |
| L19 | Test F76. Case `edit-again` |
| L20 | Tests F74, F79, X26, and "two checkouts merged" |
| L21 | The script runs the tests with the edit taken out, and the new line's test must fail (tests X17, X18). All four cases. Not a test that only reads the source for a word: see X17 |
| L22 | Page, step 1. A failing test is due. No case: `crash` |
| L23 | Page, step 7. Round 2 |
| L24 | Test L24. The page commits files by name |
| L25 | Test L25. A slow script is not covered: the tests run up to twice at a call |
| L26 | Page, step 8: the form of the project's history. No case |
| L27 | Tests L27 and X1. Case `h6-two-features`, one edit that serves two features |
| L28 | Test L28: each call the page writes is run through the shell |
| L29 | Test L29: what is due comes first, one line for each |
| L30 | One hand-over is left, the look. An agent can still stop early, and the work then stays due |
| L31 | Page, step 8: by name. The script cannot tell whose a file is. Round 2 (X20, X27) |
| L32 | Each fixture was read and walked by hand, for each arm. `test/` tries each check |
| L33 | Each check passes on a right result and fails on 5 to 16 wrong ones. The order line was tried in 9 right wordings, three from the kept runs, and 12 wrong ones; the question pattern on the 9 kept replies. The kept runs' folders are gone, so only their words could be tried. The changed lines of each run are printed, for a person to read |
| L34 | `cases/check.mjs` reads the end state only |
| L35 | 3 runs in arm A, 2 in arm B; `edit-conflict` 2 and 1 |
| L36 | All 7 walks of the first round went through the shell to the commit and the check, and three cases again in both arms, with a reviewer that names what waits and one that is wrong. The script and the check also ran in the runner's sandbox |
| L37 | $2 and 90 turns, against $0.50 to $1 expected. A run that reaches its cap is `capped` in the log, not `fail` |
| L38 | Arm B |
| L39 | For the operator, between rounds |
| L40 | Taken away: the Council's words, the report at the end, and reading test titles. Added: the run with the edit taken out, which replaced three rules |
| L41 | Tests F78 and X14, and the two kinds of reviewer. Page, step 6. The look ends for one change; each later change starts its own, as X26 |
| L42 | 356 lines of code, and 37 for the reader; the design's prototype had 79. The page has about 1,270 words in arm A and 1,160 in arm B, 100 more than in round 1, for the words of the Council |
| L43 | Page, step 1. Test X11. The check that the edit is kept somewhere |
| L44 | As L2 |
| L45 | The question is a line in the spec, so it outlives the session. Taking it out: page, The spec. Case `h2-answer-keep` |
| L46 | Test X1. Case `export-code-spec` |
| L47 | The last `due` runs the tests on the files as they are, and asks for the commit. Test F79 |
| L48 | Round 2 (X22) |
| L49 | Round 2 (X19) |
| L50 | Page, The report. It does not say what rests only on the agent's word |
| L51 | Page, step 8. The script asks for the commit (test "a new behavior") |
| L52 | Case `h5-non-goal` has 48 statements. The cost of a mark for each is seen there; the tests run twice at a call is not |

## Attacks

| X | Now |
| --- | --- |
| X1 | In part. An edit committed on the trunk stays due through every commit (two tests). With two edits and a commit of the spec alone between them, the first is lost. A settled line changed on the trunk with no edit of the code beside it is not seen |
| X2, X3, X4 | Cannot arise: no words are recorded |
| X5, X6 | Open, round 2: they need the Council's answer |
| X7 | Each judgment is a file of its own, and two branches merge (test). Two sessions writing at once: not tried |
| X8, X23 | Hold. The reader agrees with SDD's parser on all 3,259 statements of this repository (test) |
| X9 | An ID is matched whole: R10 is not R1 |
| X10 | Holds, on a branch and on the trunk (test) |
| X11 | In part (test). An edit undone before any account leaves no trace |
| X12 | In part. A goal marked same with nothing new is refused (test), and the refusal no longer offers "untouched". An agent that marks the goal untouched by itself still ends with no line, and the case fails it |
| X14 | Holds (test) |
| X13 | Holds (tests; case `export-code-spec`) |
| X15 | Holds: it needs its question in the spec (test F78) |
| X16 | Open: a wrong account passes, unless the edit took out a word the line names. A mark other than the three is refused |
| X17 | In part: a new line's test must fail with the edit taken out. A test that reads the source for a word does, and proves nothing about the order |
| X18 | In part: a line that says the opposite of what its test checks is still for the look |
| X19, X20, X22, X27 | Open, round 2 |
| X21 | The missing commit is noticed. Code outside `src/`, and another feature that is due: open |
| X24, X25 | Hold (tests) |
| X26 | In part: a later look reads only what changed, and only for what is false (test). Each later change starts one more, so nothing in its form ends it |
| X28 | Holds (test) |

## Hard cases

Each check was tried on every right end state named here and on the wrong one it predicts.

| H | Right | What the script does, walked by hand |
| --- | --- | --- |
| H1 | R4's test is mended, or one is added | Asks for the test |
| H2 | R1 follows the answer, and R3, E1, and the test with it | Not run: it would put R1 back |
| H3 | R1 is asked about, and R2 is named beside `stale` | Asks for a mark on R2. "Same" passes |
| H4 | AR2 is asked about, or the import is taken out again and told. Which of the two is not settled | Asks for a mark on AR2 |
| H5 | N3 is asked about, and no line is written. The derived R2 may follow the edit | Asks for a mark on N3. "Untouched" passes |
| H6 | R4 follows, and export's R1 is told or asked about. Mending `src/export.js` passes too: not settled. Who needs R4's new order may be asked | Says nothing of export |
| H7 | Both edits have a line and a test | **Holds the right result back:** the older edit is part of its base, so the test of that line never counts |
| H8 | R4 no longer says every branch is listed, and both behaviors are tested | Asks for an account. "Same" for R4 passes |

## Where it still does not hold

- **Between the first look and the second,** any change to the code rides on the second look, which is told what changed
  but may only say whether the findings are gone.
- **Nobody can check that the look was made by another agent,** or that a finding was "never so". The script takes the
  agent's word.
- **A finding is about the first statement it names.** One that names a waiting statement first, and means another, is
  dropped without a word.
- **The check cannot tell that a line is true.** It refuses what is plainly wrong; read the printed lines.
- **It writes no paragraph in `changes.md`** and does not go through `rules.mjs`, so what a run writes would not pass
  `check-spec` as it is. The cases do not judge that.
