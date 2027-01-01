# cyber-sdd

## 0.15.2

### Patch Changes

- 7478c88: The `sdd` skill now builds along before it asks you, when it is unsure and a build could show something ([#400](https://github.com/cyberuni/cyber-sdd/issues/400)).
  
  - A fact the build settles is recorded `assumed` with its evidence. What you want, settled statements, scope, and what should happen where data is at risk still come to you, with what each option did.
  - You can ask for a build-along at any time. It changes nothing outside the workspace.
  - A build that changes project files runs in its own git worktree, so your uncommitted work stays as it is. You are asked where your later edits overlap it, and before a build you kept is removed.
  - Once the spec is ready, the build is brought into your tree, code the spec does not hold is removed, and the rest passes Reconcile.
  - A skill name your settings give that is not installed is reported, and nothing runs in its place. When one of several features fails, no workflow runs for any of them.
- ac7ea90: `rules.mjs` no longer leaves a code spec's decision graph wrong without saying so.
  
  - An edge is read in whatever form a chart writes it: piped or inline label, dotted, thick, or quoted. Text inside a node is never read as a label.
  - `create --edge` writes the edge into the chart that declares or reaches its start node, and refuses when no chart or more than one does (#473). `move-statement` places a moved edge the same way, and says which chart it went into.
  - `create --edge` refuses a line that is not one edge between two nodes whose label opens with the statement's ID and gives its condition (#451). An extension such as `E6.1` needs an edge too.
  - A graph with no chart, as a table or a state list, takes no edge. A code spec with no `## Decision graph` section takes no `E` statement but an accepted departure.
  - `update` takes `--edge`, and when an `E` statement's text changes without it, shows the edge line to read (#452).
  - `remove` and `renumber` change every edge and table row that defines the ID, keeping the other IDs of a shared label. `remove` and `move-statement` refuse a line that holds another edge; `move-statement` also refuses a shared label or several edges or rows.
  - `move-statement`, `remove`, and `update` list under `failing` each edge the change leaves failing the check, and `toEdit` lists state-list items to edit by hand.
  - `check` on a code spec now fails for an edge whose chart neither declares nor reaches its start node, and for an `E` statement that no edge defines. An existing code spec can start failing: move each misplaced edge to its chart, and add a missing edge with `update <spec>#E<n> --edge`.
- be1de57: Fixes from [#492](https://github.com/cyberuni/cyber-sdd/issues/492):
  
  - A rule that a non-goal states for a piece being changed is now built, or returned as unmet. The gate's judge reads the spec's non-goals and fails a piece that breaks one.
  - `rules.mjs uncovered` says where it looked for a test, and the instructions say how a test is matched to a criterion: list a test file named for something else under `tests:` in the code spec's front matter.
  - The instructions say how a realization names a file that has no code spec.
  - A spec review makes a closing read that is due without asking you first.
  - A `skill check` failure a skill already had before a change is reported apart and no longer blocks the change.
- 8a61006: A spec review now settles, and the `sdd` skill states the rules it uses ([#492](https://github.com/cyberuni/cyber-sdd/issues/492), [#485](https://github.com/cyberuni/cyber-sdd/issues/485)).
  
  - `sdd` says what the leash is and which matters stay yours, the limit on failed rounds, and your choices at a stop. Your answers to a review go back word for word, with where you said them.
  - You can ask for more rounds or a change of direction in any open review, not only once it stopped. Answers are still recorded only at a stop, and before one they are written into the spec.
  - The independent reader is called for only when the purpose or a goal changes, or a non-goal is reworded, taken out, or added without your settling it. A non-goal you settled calls for no new run. `rounds` prints `readerDue`, and the reader's record holds one hash for each item it covers, which makes an earlier version run the reader again.
  - A test about a non-goal nobody settled, where a goal calls for the behavior, is put to you. Gaps no goal needs come to you as one question that proposes non-goals.
  - A case on a settled statement is answered or asked as any other. A statement that narrows or excepts a settled one is asked.
  - A new feature spec starts with every section, and `sdd` asks before creating a project's first root spec.
  - Failed rounds of a review that passed no longer count against the next change. When the last reading called for no edit and nothing waits for you, the next change to the spec starts a new count at zero, and its judge reads only that change. `rounds` prints the failed rounds of the counts that ended as `closed`.
  - After you answer a stopped review, the reads that check your answers are limited: a rethink after the second that fails, and back to you at the fourth, or at `specReviewRounds` when that is smaller.
  - When the independent reader is called for again, it writes tests only for the parts of the intent that changed. `rounds` lists them in `readerItems`, a reworded or removed one with the words it had.
  - Once a review has stopped, you can accept the spec also when nothing is left to answer or the reader has not run again: `record ready --accepted-by` then takes no `--left`, and the readiness row names each part of the intent the reader has not read. Text no judge has read is still refused.
- a2a0456: `rules.mjs` no longer leaves a statement it gives no way to keep or change:
  
  - `check` passes a `derived` criterion that names no use case while an open question of the spec names its ID ([#454](https://github.com/cyberuni/cyber-sdd/issues/454)).
  - `update --remove-why` takes a statement's `sdd.why` out ([#433](https://github.com/cyberuni/cyber-sdd/issues/433)).
  - `update "<spec>#UC1 Success" --state <state>` gives a use-case bullet with no state one, and a command that changes a statement, given such a bullet by that name, now says it has no state ([#431](https://github.com/cyberuni/cyber-sdd/issues/431)).

## 0.15.1

### Patch Changes

- 562881b: A statement's `ail` comment is now read and written through `cyber-agentkit`'s instruction-language library. A key that SDD does not use, such as `seal`, `depends`, or another tool's `<id>.<key>`, is no longer refused, and a command that rewrites the comment keeps it. An unknown `sdd.` key and `id` are still refused. Needs `cyber-agentkit` 3.7.0 or later.

## 0.15.0

### Minor Changes

- 4754035: A statement's source is now written `from`, the instruction language's own key: `<!-- ail from: R4 -->`. `rules.mjs` reads it, and `cyber-agentkit instruction check` no longer reports `missing-source` for a statement that names one.
  
  `sdd.from` is still read, and nothing converts an existing spec. A command that rewrites a statement's annotation writes `from` in place of `sdd.from`. Update everyone who works on a spec before they write `from` to it: an earlier release refuses the key as `unknown-key`.
  
  `sdd.decided-by`, `sdd.serves`, `sdd.why`, and `sdd.removing` are unchanged.

## 0.14.0

### Minor Changes

- dcbaf4e: The instruction language (AIL) is now version `0.1`, not `1.0`. SDD writes and reads `0.1` only: change `ail: "1.0"` in front matter and `<!-- ail 1.0 -->` comments in your specs to `0.1`. Needs the `cyber-agentkit` release that reads `0.1`.
- baa9125: A finding of a spec's review can no longer make its statement disappear. While the review holds a finding to answer on a statement, `rules.mjs remove` refuses to remove it, unless `--successor` names the statement that keeps its outcome, `--unneeded` quotes the words of the finding that say no goal needs it, or `--decided-by` names where you decided that the statement goes. That decision is kept on the finding, in the review's record.
  
  `record round` now takes each finding with the statement it is on, as `--case "R3: <the finding>"`, or `none:` when it is on none, and refuses one without it. A review an earlier version recorded goes on as it is.
  
  `rounds` and `record round` print `todo`, what each finding calls for, with the whole question of one that waits for the user. A request to act on what a review recorded now goes to the steps of the review.
  
  `renumber` carries the new ID into the findings of an open review.

## 0.13.0

### Minor Changes

- 644773e: A spec's review now stops by what its judge finds, not after four rounds. The judge labels each finding. Only a case,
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

## 0.12.0

### Minor Changes

- d3d2f3d: An answer to a question that a hand edit of the code left is now carried as a hand edit, however you word it. Each such question begins with the commit of its edit, as in `- Q1: (edit 1a2b3c4) R4 says …`, and the new `rules.mjs questions <feature>` tells which open questions have one. `rules.mjs edits <feature> --compared` refuses to mark the code as compared while a question of the edit lacks that commit or the ID of a statement. A test that the edit changed is committed with it, also when it fails while its statement waits for you. When your words change a settled statement, the statements taken from it follow and keep their own state.
- 99ba871: A hand edit of the code no longer brings back older commits it already compared. The agent marks how far it got with the new `rules.mjs edits <feature> --compared`, one line in the feature's `changes.md`, and the next hand edit starts after it. Until a feature has that line, every older commit is compared, however many, except one that only changed the version of a JSON file. What an older commit does that the spec never said is added as a derived line, named apart in the report, and you are asked to settle or correct it. `otherFeatures` of `rules.mjs edits` now lists features only, and only those that the edit in hand touches, each with the files it shares and the specs to compare them with. The agent compares such a feature with that edit alone, and leaves its older commits until it is edited itself. The edit in hand is the last commit listed, unless `--edit <commit>` names another.
  
  Asking for a change of a code spec, the `<name>.spec.md` beside a code file, now goes to `code-controller`. It went to `spec-controller`, which writes none.
- 2f7aa18: A hand edit of the code is carried into the spec by one agent, which follows one page, `references/hand-edit.md` of `implement-workflow`. `/cyber-sdd:sdd I edited src/archive.js by hand. Make the spec follow.` goes there at once. The agent compares the edit with the spec, writes what follows from it with its tests, asks you only about what you decided or what nobody seems to need, and has one other agent look at the result. No controller is called, no gate runs, and no verdict is written. What a question is about stays as it is until you answer. The new `rules.mjs edits <feature>` lists the commits of its code that no spec says yet, and the specs to compare them with, so an older edit is carried too. Asking for the spec to follow code built while it was being written is the same request.
- d8f9634: `rules.mjs update` and `cyber-sdd spec update` now refuse new words for an unsettled statement that rests on a settled one, until told that the settled one still holds: the code still does what it says, or for words written before their code, the words agree with it. The refusal shows up to three settled statements in full and the `--still-true '<file>#<ID>'` flags to give; `update --batch` takes them as `stillTrue`. A script that rewords statements needs the flags too.
- b43b02b: `rules.mjs update` and `cyber-sdd spec update` can replace a passage of a statement that stands past its first paragraph, such as one after a table: `--replace '<the passage>' --with '<the new words>'`, or `replace` and `with` in `update --batch`. The passage must stand there exactly once; otherwise nothing is written and the refusal says how often it does.

### Patch Changes

- 0f60bf2: The record of a statement in an `architecture.md` goes to `architecture.changes.md` beside it. It went to `changes.md`, under the entry of the project spec's statement with the same ID, and `rules.mjs compact` then replaced that statement's history. Paragraphs already written to the wrong file stay there: move them by hand.
- 29861bb: `rules.mjs create` and `move-statement` put a criterion at the end of the list when the criteria of the spec stand under no heading. They used to add a `### UC1` heading for that one criterion, which agents took for a mistake and removed by hand.

## 0.11.0

### Minor Changes

- 8a731c9: A hand edit of code now travels up to the spec through the workflow that owns the code. **This is not reliable yet:** in our tests a run often stopped early, or left part of the edit out of the spec. After a hand edit, read what changed in the spec before you rely on it. A simpler and better tested way is planned for a later release.
  
  How it is meant to work:
  
  - An edit that fails only because the spec is behind passes its check. `code-controller` derives what it means, `implement-workflow` has `spec-controller` place it, and questions come back to you through `sdd`. No Ask is sent for a plain code edit.
  - A feature started from its code goes the same way.
  - A change is compared with the spec from the top down, then by state. `rules.mjs repair` takes `--from-code`.
  - The Oracle and the Architect also check the project spec and architecture spec on the way up, and the final report names each statement changed because of code, with its commit.
  - The check of a hand edit is the project's test script. The judge reads the edit once, at the workflow's gate, after the spec is placed. What it finds, a quality fault or a departure from a settled architecture statement, is fixed without asking, in its own commit after your edit, and named in the final report. When the fix would change behavior or does not pass, your edit is kept as written.
  - The words and the state of an approved, decided, or accepted statement change only on a decision of the Council: `rules.mjs update`, `create`, and `remove` refuse without it (`--add-decided-by`, `--decided-by`).
  - Spec readiness counts the statements a change added or reworded, and any they conflict with (`rules.mjs ready --statements`). Older findings are reported and no longer hold the change, and the readiness row names the statements graded.
  - The judge does not fault a hand edit for reaching further than the criteria need.
- 5c40680: A statement held for a code spec no longer waits unnoticed. `implement-workflow` sends what `rules.mjs held` prints to `code-controller`, and its gate, which now takes `--spec <project spec folder>`, does not pass while one waits. The hand-off of `sdd` and `status` name the held statements.
- 86e4c18: `rules.mjs` is faster on a large project: each file's labels are counted once, each text is parsed once per run, and a statement named by its path is found from that file.
  
  `update --batch <file>` makes several statement changes in one call. The file is a JSON list with the fields of one `update` for each change. All changes are written, or none, and only what they leave together is checked for references.
- 09abed9: SDD v2 has a leash: an agent decides what it may change when it is confident of its answer and result, records the decision as `assumed` with its options and reason, and asks the Council about protected matters and about anything with a sign of low confidence. A project spec is drafted whole and returns its questions once, and each question is asked as the spec holds it, with its recommendation and reason.
  
  Checking a spec is now apart from writing it. A Write drafts and returns. A Ready call, sent once a draft is complete, runs the script checks, the spec judge, and, where it is called for, a second agent that writes the tests it expects from the purpose, goals, and non-goals alone. `rules.mjs record reader` records that run, and `record ready` refuses without it.
  
  The Council's firm words are recorded `decided`, reworded to the project's vocabulary or not, but never with anything added; `approved` is only for text the Council wrote or approved.
  
  `rules.mjs validate` now fails a new or reworded open question for the Council that gives no `Recommend:` and `Unsure:`, and a new or reworded `assumed` statement that no open question ending `It is assumed.` names. With `--ready`, it fails a standalone or parent spec with no Goals, Non-goals, or Actors. `rules.mjs --help`, or no command, lists the commands.
- cbe1685: When review rounds on a project spec keep finding how the thing works inside, the rethink before the third round now moves those statements to the code spec instead of patching the project spec again. A settled statement moves only with your approval, and the next round's judge looks for an outcome moved out by mistake. At the four-round stop each finding is labeled as an outcome or as mechanics.
  
  `rules.mjs` gains `hold` and `release`, which keep a moved statement in `for-code.md` until a code spec holds it. `record round` now takes `--sort` with a rethink, and `--outcome` or `--mechanics` in place of `--finding` after it.
- 9064142: `/cyber-sdd:sdd` has three new commands, and none of them changes a file:
  
  - `check [feature]` runs the spec checks by script and gives pass or fail.
  - `status [feature]` shows what is recorded about each feature: readiness, verdicts out of date, open questions, and what is assumed.
  - `help`, or `/cyber-sdd:sdd` alone, lists the commands.
  
  **Breaking:** the script's `rules.mjs validate` is now `rules.mjs check`, with no alias. The command that turned a test or eval result into a verdict, formerly `rules.mjs check`, is now `rules.mjs verdict`.
- c4b60b7: SDD now checks the tests of your criteria before they count. The builder completes the tests, a judge that wrote neither tests nor code checks them against the criteria, and they are committed as a seal. The gate script compares them with the seal, and does not pass while a sealed test has changed and not been judged again. A change that adds or changes a criterion or its test costs one more agent run.
- 9ee06d3: Add TDD mode: end a request with `TDD`, or run `/config-sdd set mode tdd`, to build one criterion at a time, red, green, refactor. A script runs the tests and commits each step, and the gate replays them. Each criterion costs 3 commits, and its test runs again at each gate that replays them, so use it where a test seen to fail first is worth that. Without either, no cycle is forced.
- e83c616: SDD v2 is now `cyber-sdd`: the npm package (was `cyber-sdd-2`), the plugin (was `sdd`), and the command line. It is the next version of the `cyber-sdd` package, whose releases up to 0.8.1 are SDD v1.
  
  **Breaking:** no old name is kept as an alias.
  
  - Skills are `cyber-sdd:<skill>`, as `/cyber-sdd:sdd`.
  - Settings are `cyber-sdd.<setting>`, as `.agents/references/cyber-sdd.oracle.md`. Rename your files, and write `cyber-sdd:<skill>` in them. A script that finds a file under an old name says its new name. `cyber-agentkit reference migrate` renames them too.
  - `.agents/spec/`, `.agents/cyber-sdd/config.json`, and the `sdd.from`, `sdd.serves`, `sdd.decided-by`, and `sdd.why` marks in a spec are unchanged.
- 056b413: The plugin builds for Codex, Cursor, and Copilot CLI too. Only Claude Code was tried: the README names what is missing or not yet known on the others. None of the three installs the `cyber-agentkit` and `repobuddy` dependencies for you.
- f038bb9: Let `rules.mjs update "<spec>#UC1 Success"` reword a use case's field that has no state. Before, the command said it was no statement, and the field could only be changed by hand.
- ea2cfee: A use case's state now stands alone on a line under its heading and annotation, as cyber-agentkit reads a section's state, and no longer in the heading. Changing a state leaves the heading, and so its link, as it was.
  
  This breaks existing specs: `### **UC1** (approved) — Title (A1)` is now refused. Move `(approved)` to its own line under the annotation, with a blank line after it, and remove the state from each link to the heading (`#uc1-approved--title` becomes `#uc1--title`). Readiness records do not go stale from this move alone.

### Patch Changes

- afbef94: Use cyber-agentkit 3.4.0. A range of ids with a bare number as its end, such as `#{UC1..3}`, still fails the check, and the error now gives the corrected text, `#{UC1..UC3}`.
- 3305fb0: `rules.mjs renumber` and `rules.mjs remove --successor` now rewrite `sdd.decided-by` items that cite the statement, as they rewrite `sdd.from` and `sdd.serves`, instead of refusing. An item that names a decision is left as written.
- 2519a34: SDD v2 now calls the spec of one capability a **feature spec**. **Project spec** means only the root, `.agents/spec/README.md`, and **spec** on its own means either. A request that says "project spec" about a feature still means that feature's spec. File names, commands, flags, output values, and the reference key `project-spec` are unchanged.
- 0ee1f4f: Name the command that takes the flag in three skill texts that gave the flag alone: `--ready`, `--record`, and `--unjudged`. Every `rules.mjs` call that a skill's text writes or a script prints is now tested against what the command takes.
- 1f86c71: The gate's only change to code or tests is now stated: it updates an existing test or eval case of a reworded criterion, whether or not the spec is ready, and adds no test and changes no code.
- 4263d7c: Known weak spots of this release. We ran each of our 338 test cases once, and 309 passed. No failure changed a statement you had settled, lost work, or called unfinished work done. What you may meet:
  
  - An agent stops and asks where it could have gone on, such as when it starts a feature from its code, or deprecates one whose replacement does not exist.
  - After a feature is deleted, another spec may keep an assumed line that still names it. The report says so.
  - An assumption may come without the options it was chosen from.
  - With TDD, `code-controller` may use the built-in architecture guide and miss your project's own `sdd.architect` reference.
  - When a check fails and there is no earlier version to compare with, the gate stops the change as it should, but may record the wrong kind of failure, or none.
  
  The full list is in [the issue](https://github.com/cyberuni/cyber-sdd/issues/462). Please report what you meet in real use: we turn it into a test.
- 5f73de6: A use case written as a plain heading, or with a `- **serves:**` bullet, is no longer sent to the migration of version 0.7.0, which does not write the current form. The message says how to write it by hand.
- 951285a: Fix skill behavior that failed evals:
  
  - The gate judges only pieces the change touched, and fails nothing for a piece it did not change.
  - The judge has the `skill` skill run `skill check`, not the CLI.
  - A Write lists an untraced criterion, keeps every citation a removal moved to a successor, and reports a remediated finding with its evidence.
  - `rules.mjs gate` reads a verdict written with its criterion, such as `"archive#R1 holds"`.
  - `sdd save` writes to the checkpoint the feature already has.
  - `sdd` reads each picked kind's file before writing or handing off, and names statements by the IDs returned.
  - A deletion's hand-off lists the revised statements the request names, and an issue filed for another feature names its criteria.
  - A statement derived from your own edit of the code that no goal pays for is kept while you are asked who needs it, and when nobody does, the statement and the behavior go together.
  - A Reconcile puts a removed settled statement to the Council unless the change says the Council removed it, and a Ready call writes an open question the spec is missing.
  - A review round recorded from a folder outside the project now keeps the spec's text in the spec's own repository, instead of failing or writing elsewhere.
  - A method that would change what you see if it were done differently is placed as a criterion, as the project spec already said.
- 47be932: A spec in an old form is still refused, and no message sends you to a migration any more. Each refusal quotes the line, says what is wrong with it, and gives the current form to write. A source that `sdd.from` cannot hold, such as a free phrase, belongs in the statement's entry in the record file.
- 5ce3f23: `/cyber-sdd:sdd status` counts each recorded verdict once, under one feature. A record that several features cite, or none, counts under `project-spec`. Before, every feature that cited a spec in the same folder counted it again.

## 0.10.0

### Minor Changes

- 6f22a4b: Spec record files stop growing with every edit. A settled statement's entry is one paragraph, written with the new `rules.mjs compact` command, which refuses a quotation the entry does not hold and lists the ones dropped. `update` no longer adds a change summary beside your `--record` text, and `renumber`, `move-statement`, `move`, `entry`, and `format` no longer write record paragraphs, so they no longer take `--record`.
- d570703: **Breaking:** statements now take cyber-agentkit's seven states: approved, decided, accepted, tentative, derived, borrowed, and assumed. The commands refuse `directed` and `induced` with a message that names the new word. There is no compatibility layer.
  
  What a project has to rename in its specs:
  
  - `(directed)` to `(decided)`, on statements, use-case headings, field bullets, outcome lines, and prose paragraphs.
  - `(induced)` to `(derived)`, in the same places.
  - Links to a heading that named an old word, such as `#uc1-induced--…` to `#uc1--…`.
  
  Keep quoted words in record files as they were said.
  
  This command makes both renames in the spec files and the anchors (GNU sed). Check the diff before you commit, since it also changes the two words in ordinary prose:
  
  ```sh
  git ls-files -z '*.spec.md' '.agents/spec/*.md' ':!:*changes.md' | xargs -0 sed -i -E 's/\bdirected\b/decided/g; s/\binduced\b/derived/g'
  ```
  
  Two states are new, and are set by reading each statement's record, not by renaming:
  
  - **accepted:** the record shows only an ok to a proposal. It is settled, and an agent also raises it when it finds a clearly better option.
  - **borrowed:** the statement comes from outside the project. Like derived, it names its source in `sdd.from`, and an agent checks that source before it changes the statement.
  
  Set them with `rules.mjs update <path>#<ID> --state accepted`.
  
  A rename changes a statement's text, so recorded verdicts and readiness rows that hashed it read as stale and are judged again.

### Patch Changes

- 4d41d60: `rules.mjs update` now names the record entry to compact when it leaves a settled statement's entry with more than one paragraph, and `compact` on a use case's field bullet names the use case's entry ([#394](https://github.com/cyberuni/cyber-sdd/issues/394)).

## 0.9.0

### Minor Changes

- 50457dc: Write a spec's prose and arrange its realization through the spec commands: `write-section` sets the text of a section such as What or References, `create-spec realization` creates a `realization.md` beside a project spec, and `move-section` moves a criterion's section within it. Editing these by hand stays allowed.

### Patch Changes

- b0543ef: Fix what a gate-judge pass found in the eval tooling: the `calls` check rejects an unknown flag and orders `--before-skill` by the earliest matching call, and the plugin's references say that another tier may override them.
- 6847710: `rules.mjs lint` and `check-spec` now name a list item whose label is close to a statement ID and is not one, such as `- E19a (induced, R1) text.` or `- **K1. Aspect.** text.`, in a spec file opted into `ail`. Such a line was passed as valid, so nothing could cite it as a statement and its sources were never checked.
- 0deb129: Fix what the eval recheck found: the `sdd` skill now triggers on a request to build a new capability, the code gate reports no finding on a piece it could not have judged, and an agent skill built by a replaced method no longer needs `skill check`.
- ab055eb: A readiness record now stands when only the form of its project spec changed: front matter, `ail` annotation lines, and blank lines are left out of its hash, and a changed source counts only when it changes the use cases or edges a statement cites (cyber-sdd#376). A record also reads stale when `ready` no longer passes for the sections it covers.
  
  A record written before this release keeps the old rule, and goes stale once at the next change of form. An older version reads a new record as stale.

## 0.8.0

### Minor Changes

- cfcb789: Read and write a spec's annotations in the layout `cyber-agentkit instruction format` gives them (cyber-sdd#352). Before, formatting a spec made `check-spec` fail.
  
  - The annotation under a paragraph, such as the outcome sentence, may stand at the margin.
  - A blank line may stand between a use case's heading and its annotation.
  - The commands write new specs in this layout. A spec in the old layout is still read, and running `instruction format` on it changes only whitespace.
- 483547f: `check-spec` now reports a `tests:` path, a realization heading or `Untraced` item, and a verdict row that name nothing, lists the reference kinds it covered, and reports padded or uncited duplicate labels. Only `metadata.ail: "1.0"` opts a file in. `read` lists test names, verdict rows, and realization keys among a statement's citers, and `ready` sees a removal mark held only in the registry. A `sdd.decided-by` source may now be followed only by one list identifier or a braced group of them, and a decision ID with a letter suffix, as `F4b`, no longer resolves.
  
  `check-spec` now reads test names: an ID in the name of an `it`, `test`, or `describe` of a file a code spec lists must resolve, or the check fails with the file and line. In a file two code specs list, one resolving it is enough. A command also refuses a change that would leave such a name.
  
  - A bare ID is read only with the prefix `E` or `UC`, and only where it opens the name (alone or in a comma-separated list of IDs) or stands in parentheses or square brackets (alone or in such a list). `gives E404`, `S3`, and `SHA256` are words. This limits only what the check reports: `read`, `renumber`, `move-statement`, and `remove` still find the ID of a statement that exists anywhere in a name, as in `spec-controller E57:`.
  - `<key>#<ID>` is read anywhere in a name, but only when a code spec that lists the file declares the key. A mistyped key passes.
  - In a JavaScript or TypeScript file, a title written inside a string or a comment is no longer read as a test name. Titles are read by the file's tokens. A file in another language, or one the tokens cannot read, is read by its text as before.
  
  In a realization, only `## R<n>` and an `## Untraced` item `- R<n>` are keys.
  
  A verdict table is read when its separator row has fewer than three dashes, and only a bare ID in its first cell is judged. A row of a parent's `verdicts.md` that names a criterion of a child now fails: move the row to the child's `verdicts.md`.
- 36bbcc4: The one-time migration of old specs is gone: `rules.mjs migrate`, `rules.mjs refs-migrate`, and the `--no-legacy` option of `check-spec` are removed.
  
  A spec still in an old form is now an error, never read as if it were in the present one. These forms fail `check-spec` with a message that names the line and says that version 0.7.0 has the migration: `implements:`, `imports:`, or `sources:` at the top of the front matter, sources in parentheses after the state, an `id` in an annotation, an ID that is not in bold, and a use case written as a plain heading. A reference in an old form, such as `parent R295`, `R1 to R3`, or the bare ID of a statement in another spec, fails as a reference that does not resolve.
  
  If you have such specs, run the migration with `cyber-sdd-2` 0.7.0, then upgrade.
  
  Two forms that 0.7.0 accepts are changed by hand, since its migration does not rewrite them: in a project spec, a use case written as a plain heading (`### UC1 — Title` becomes `### **UC1** (<state>) — Title (<actor IDs>)`), and a label that another spec cites but that is not in bold (`- Q6: ...` becomes `- **Q6:** ...`).
- cf23cb6: A table row refers to an item and never declares one (cyber-sdd#307), so a decision graph written as a table may show the IDs of its statements again without a duplicate-ID failure.
  
  An item declared only by the first cell of a table row is no longer declared: write it as a list item, a heading, or a paragraph that opens with its bold ID. `check-spec` fails a decision-graph row that names an edge no statement declares, and `remove`, `renumber`, and `move-statement` take the row along with its statement.
  
  `next-id` no longer counts an ID that only a table row holds, so it can offer that ID again.
- cf23cb6: `verify-urls` looks up each issue, pull request, and merge request a statement cites, and each label cited from it, such as `Q97` of `cyber-sdd#289 Q97` (cyber-sdd#303). Before, it only reported whether the repository was reached.
  
  - A number the repository does not hold, or a label the thread does not name, fails the command.
  - A thread it cannot reach is reported as unverified and never fails it: offline, private, rate-limited, or on a host other than GitHub and GitLab.
  - For a private GitHub repository, or a higher rate limit, set `GH_TOKEN` or `GITHUB_TOKEN`. It is sent only to GitHub's API.
  - A file or repository on GitHub or GitLab that is answered as missing no longer fails the command when its repository cannot be seen either, as a private one cannot.

### Patch Changes

- 29e88b9: Use cyber-agentkit 3.0.0, which names a section by its heading anchor or a bold ID and no longer reads the annotation key `id`.
  
  The skills no longer use `id`, and the section that routes to command files is headed "Commands". A heading with no bold label still declares no item that a reference can name.
- f05d383: `check-spec` now reports a statement ID that its file does not hold as an invalid reference, not as an unrecognized one.
- 38e0f32: Make the commands do what their criteria say (cyber-sdd#304).
  
  - `move` rewrites a `sdd.decided-by` path that the move would break, and a test name that names a spec file or a moved file by a path, through a key. It refused the former and left the latter. Any other path in a test name is left alone.
  - A command that rewrites a test name changes the title itself, not the same words written earlier on the line.
  - `remove`, `renumber`, and `move-statement` read a verdict row written in bold or as code, and keep the marks. `move-statement` and `remove` refuse a braced group in a test name that they cannot rewrite, naming the file and line.
  - `move` to the path a spec already has is refused as having no effect.
  - `create-spec` and `move` add `## References` to a child project spec that gains its first child, and `validate` holds a project spec with both a parent and children to the table of children, References, and the outcome sentence.
  - `move-statement` names every range in the way of a refused move, and moves every verdict row of the statement.
  - `update` refuses the whole call when one requested text, state, or why is already what the statement holds.
  - Two rows of one ID in a project spec's `verdicts.md` are no longer reported as a duplicate label.
- a566682: `remove` of a use case takes its field bullets with it. Before, bullets with no state stayed behind, under the use case above.
- f576a7f: `update` now changes the title of a use case in a project spec. Before, it did so only in a code spec and refused the rest as having no title.
- a566682: `verify-urls` reports a URL with a malformed percent escape as broken. Before, it stopped the whole command.

## 0.7.0

### Minor Changes

- 33c1aae: The code gate reads its verdicts from the verdict record. `rules.mjs gate --file <name>.verdicts.md --script pass|fail --base <rev|none>` gives no result while a criterion has no row of the current commit and the current inputs, and prints the `record code` command for each one. Before, a run could type its verdicts, get a gate result, and record nothing. The form that takes verdicts as words stays for project criteria.
  `record code --verdict known-failing` with no `--reason` takes the reason from a standing row that shows the failure is older, and otherwise says what the reason is.
- 2995aef: `rules.mjs create` now writes use cases. With `--prefix UC` under `## Use cases` it writes the heading, its annotation, and the field bullets, given by `--actor`, `--trigger`, `--entry-node`, `--entry-points`, `--inputs`, `--success`, and `--extensions`. An extension (`--prefix UC1`) goes under its use case's Extensions bullet, and a criterion of a use case goes into its `### UC<n>` group under `## Criteria`, which is made when missing.
  
  `create-spec` now writes a spec that `create` can fill: a project spec gets the sections `validate` requires, each holding `None yet.` until something is written in it, and the record entry of its outcome sentence in `changes.md`; a code spec gets `## Use cases` and an empty `## Decision graph`.
- 0f3cb97: A criterion no longer reads as met when nothing checks it.
  
  - When a criterion's text changed since its verdict, `code-controller` compares its tests with the new text before it runs them, and `rules.mjs record code` refuses a `holds` until the call says what that found, with `--recheck "<note>"` ([cyber-sdd#299](https://github.com/cyberuni/cyber-sdd/issues/299)).
  - `rules.mjs uncovered <code spec> --base <rev|none>` lists the criteria no test and no eval case names. Those the change added or reworded are `unevaluated` and block the gate; older ones are reported and do not block. A Write adds the missing test or eval case to the piece's existing suite ([cyber-sdd#271](https://github.com/cyberuni/cyber-sdd/issues/271)).
  - `rules.mjs create` records an accepted departure from a check, such as `SHP-25: <reason>`, without a decision-graph edge, which it used to demand.
- a007b8e: Cite a GitLab merge request as `<key>!<number>`, beside `<key>#<number>` for an issue or a GitHub pull request. Both are taken in `sdd.from` and `sdd.serves`, without a label, as well as in `sdd.decided-by`, and both need the key's entry to be a URL.
- 52f7fbc: Split a spec by command.
  
  - `move-statement` moves a use case of a project spec whole, with its fields and extensions, and rewrites every reference to them.
  - A moved criterion goes in the group of the use case it cites, and an emptied group or a `None yet.` placeholder is removed.
  - `validate --split` accepts the IDs, references, and record entries the commands rewrite.
  - `validate` resolves a nested child's parent in a project with no `package.json`.
- e8de059: A project spec has one layout: What, Key terms, Goals, Non-goals, Actors, Use cases, then the rest. The combined "Actors and goals" section is gone, and `validate` reports it as an unexpected section. `create-spec` starts a root spec with the new sections. Before, `/sdd` asked for a Goals section that the readiness check rejected.
- bab8aeb: Name the criteria after the specs that hold them: a **project criterion** (was "design criterion") is in the project spec, and a **code criterion** (was "functional criterion") is in a code spec. Their verdicts, rows, and records follow ([cyber-sdd#305](https://github.com/cyberuni/cyber-sdd/issues/305)).
  
  - `rules.mjs record` takes `project` or `code` in place of `design` or `functional`. `thin` and `ready` are unchanged.
  - `select.mjs` takes `--criteria R1,R2` in place of `--design R1,R2`.
  
  The columns of a `verdicts.md` table are unchanged, so existing records still read.
- 9c47553: Rename the two kinds of spec. The specs under `.agents/spec/`, taken as a whole, are the **project spec** (was "design spec"), and a `<name>.spec.md` beside the code is a **code spec** (was "functional spec") ([cyber-sdd#305](https://github.com/cyberuni/cyber-sdd/issues/305)).
  
  - `rules.mjs create-spec` takes `project` or `code` in place of `design` or `functional`.
  - The `kind` that `create-spec` and `move` print is `project` or `code`, and `create-spec` refuses a parent that is no project spec with the reason `not-project-spec`.
  - The key of the root project spec, in an Ask, a gate, and the realization scripts, is `project-spec`, as in `project-spec#R6`, in place of `parent`.
  - `rules.mjs next-id` counts one spec file with its history and registry entry, and no longer takes `--also`.
  
  There is no fallback to the old names. `create-spec design` is a usage error. Two old forms fail without an error: a realization query for `parent#R6` reports the criterion as untraced, and `next-id` ignores `--also`, so update any script or note that uses them.
- a007b8e: **Breaking:** a spec file declares its short names in the instruction language's own keys, one line under `metadata` for each entry, instead of three top-level records:
  
  ```yaml
  metadata:
    ail: "1.0"
    ail.implements.spec: ../.agents/spec/README.md
    ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd
  ```
  
  - `sources:` is gone: its entries are imports. A key of either record works in every reference list, `sdd.decided-by` included, and a file or repository is declared once per file.
  - A key begins with a letter. A command that would derive a key beginning with a digit refuses, and you give the key.
  - `check-spec` reports a record in the old form, and a key declared twice in one record, which used to hide every entry of the file.
  - `check-spec` reports an `ail.implements.<key>` entry that names a file that is no spec file, such as the code. Move it to the imports with `rules.mjs entry move`.
  - `entry add` takes `implements` or `imports`, and `entry key` is gone.
  
  Migrate every spec file of a project at once, all or nothing:
  
  ```sh
  node <spec-controller's folder>/scripts/rules.mjs migrate --records --dry-run
  node <spec-controller's folder>/scripts/rules.mjs migrate --records [--key <key>=<new key>]...
  ```
  
  Entries of a file that name the same file or repository become one entry, an `implements` one when any of them was, and the citations follow. A file that still carries `<!-- ail 1.0 -->` above its first heading is opted in by `metadata.ail` instead. An entry whose key begins with a digit needs a new key: without `--key` the command changes nothing and lists each one. It asks you to run `refs-migrate` first when a file still cites its parent in the older `parent R1` form.
- d7cd289: A spec review and a failing check now follow one rule: two tries, a rethink, two more tries, then the Council ([cyber-sdd#280](https://github.com/cyberuni/cyber-sdd/issues/280)).
  
  - After two failed tries the agent writes down the assumption its fixes shared and what a test of it showed, and changes approach when it was wrong. A script refuses the third try until then.
  - A spec review runs up to four rounds, counted by `rules.mjs rounds` and `record round` in the spec's `verdicts.md`, so a later session goes on from there. Later rounds grade only the text that changed. After the fourth with findings left, the Council accepts the spec as is, keeps going, or changes direction.
  - `rules.mjs record ready` needs a recorded round that left nothing, or `--accepted-by` and `--left` when the Council accepted the findings left; the readiness row then says so.
  - `rules.mjs revisions` stops at four revisions for every kind of failure (it was two, and three for a judge finding), and fails with `rethinkDue` until the rethink is committed.
- f4c9508: Starting a feature from existing code now ends with a project spec, a code spec for each piece, and the realization that links them, with no code changed. You approve the purpose and goals first, and a criterion the code does not meet is reported, not fixed. `code-controller` also answers an Ask about any intent, not only a deletion.
- 3988384: `rules.mjs update <statement> --record "<paragraph>"` with nothing else to change now adds the paragraph to the statement's record entry, as written, and changes nothing in the spec. Use it to record an edit made by hand.

### Patch Changes

- d835fe9: Use `cyber-agentkit` 2.31.0, whose `instruction check` reads the `ail.implements.<key>` and `ail.imports.<key>` keys spec files now carry.
- cc1da13: The code gate runs the check of each criterion it is asked about, also when the change touched none of its inputs and when a standing row is not stale. Before, a run could take a standing row as the result and write no row.
- 92c2364: The structure check no longer reads an ID in backticks as a citation. A criterion that shows `UC3.2` or `E7` as an
  example no longer fails V5. Citations outside backticks still count, so write a real citation without them.
  
  `TBD`, `TODO`, and `not yet built` in backticks are examples too, and no longer fail V6.
- 2140d8a: Read spec files with cyber-agentkit 2.30, and declare every link between a skill's instruction files, so an edit marks each eval case that reads it as stale.
- 42da988: `/sdd:sdd review the spec`, with no feature named, asks which spec to review before it calls a controller.
- 2e7d436: `rules.mjs check` says in `next` that its verdict is not recorded yet and what is left, and the gate part says when a gate call ends, so a gate run no longer stops before it writes its rows.
- b6f8ed6: `rules.mjs config set` no longer replaces a `config.json` it cannot read, such as one with a comment in it: it writes nothing and says why.
- 8ec4fc4: `rules.mjs conservative` says in `next` that a Reconcile still owes the fresh subagent's review, and what to give the reviewer.
- e1a256c: The delegation defaults no longer mention applying a leash, which SDD v2 does not define.
- ab2d21f: Write an open question by hand, and see every input of a spec command at once.
  
  - An open question is not a statement: `create` now refuses the prefix `Q`, and `spec-controller` says to write it by hand, with no state.
  - A usage error of a command that writes or checks a spec now ends with the command's full usage.
  - A Review always grades the research line, even when the spec does not claim to be ready.
  - The skills name a project spec's file `spec.md`, as `create-spec` writes it.
- a135267: Deleting a feature now finishes when its spec was only marked to be removed. `spec-controller` runs `remove-spec` again after a mark, and when the feature's code specs still cite the spec it returns them; `implement-workflow` sends the spec back once the code is gone. `remove-spec` says in `next` what finishes a marked removal, and `leftovers` no longer reports the retired IDs in `registry.json`, which kept it from ever reporting clean.
  
  The second removal is run at once, also when the entry it drops is in a code spec. A Markdown link to a deleted feature under What or References is removed by hand.
- f44079f: `code-controller`'s gate records a verdict row for each criterion it decides, without being asked, also when the gate does not pass, and names each row's test by its full title.
  `spec-controller` fixes an existing spec's format in its own file, and creates no other spec for it.
- d308634: `rules.mjs stale --ready`, for a spec with no readiness record, reminds the agent to ask whether to update an existing feature or create a new one before it goes on.
- fecd782: - An edited criterion keeps its ID while it still states the same outcome for the same use case. `spec-controller` told agents to give it a new one.
  - The Architect also asks that an outside effect, such as publishing or a paid call, runs through an adapter a test can replace, and that code assumes nothing about one machine.
  - The plugin now owns `sdd.oracle` and `sdd.controllers` in `references/`; each skill's bundled copy is generated from it.
- b3ce807: A Preview builds something that runs from the spec instead of only reading it, and the view it gives in the reply is the last one, with every open question.
- e111c21: `rules.mjs validate` finds the project of a code spec in a repository with no `package.json`, so a correct `implements` entry is no longer reported as leaving the project. The gate refuses a criterion recorded as having no check when a test or an eval case covers it, and names that file.
- 6e79baf: Protect a use case's field bullets. `conservative` now compares each field bullet that carries a state, named by its use case and field, such as `UC1 Success`, so rewording or removing an approved or directed field is no longer reported as conservative. `changes` lists such edits, and `save-facts` lists these fields and the use-case headings among the statements. `save-facts` also reads a spec named `spec.md`, which it reported as no spec.
- 00aa238: `rules.mjs stale --ready` also gives the feature's known issues, so a reply lists them without a second command.
- f1ab208: `/sdd:sdd implement R1 of archive` checks the readiness of the archive spec, not of the top `.agents/spec` folder.
- 938c8e6: Reconcile brings a change back in line with a settled architecture concern without asking, also when the change was requested: it keeps what the change does and moves only the part that departs.
- dae3f06: `record code` refuses a row of an eval case with a `judge` check until the call names the model that judged it, or `none`.
- 6f649bf: `rules.mjs record code` now fills in what agents got wrong in a verdict row. A `--case` that names a test file gets the full title of the one test that cites the criterion, and is refused with the titles listed when none or several do. A `holds` of an unsettled criterion names that criterion as unsettled, and the result gives a `reply` line that says so. A criterion given with its spec's path, `src/archive.spec.md#E2`, is written as `E2` in every kind of verdict row, and rows already written with the path are read and replaced as the same criterion.
- 8ae3c9d: A `rules.mjs` command now refuses an argument it does not take, naming it and writing nothing. Before, an unknown flag was ignored. When the extra word is a field of the use case, as in `update "a.spec.md#UC1" Success`, the message gives the address to use, `"a.spec.md#UC1 Success"`.
- 9be2b84: Removing a statement that was already deleted from its spec file by hand now finishes the removal. `rules.mjs remove` drops the record entry left behind, retires the ID, and rewrites the citers to the successor. With `none`, it names each citer that still needs a repair and writes nothing.
- a17000d: `rules.mjs remove` keeps the evidence and the reason of a removal in the successor's record entry. The controllers now repair a citation of a statement you removed by hand, record the model of the code judge, and go on to the next section once your answers are recorded.
- b6f8ed6: `rules.mjs renumber` and `remove` no longer take a spec's citation of its own statement for a citation of a parent's or a child's statement with the same ID. Before, renumbering `R1` in a child spec rewrote what cited `R1` in the parent.
- 93c2f87: `/sdd:sdd resume` checks the spec's readiness and runs the workflow for the saved next step, instead of writing the code or test itself.
- 1a01202: Opt every skill in to the agent instruction language: each section that another file reads has an id, and each file
  declares what it depends on, so an edit marks as stale the eval cases that read it. In `implement-workflow`, the table
  of files per change is a `Route` section of its own, and what goes back to the caller has its own heading.
- 19fc42b: After four tries that leave the same failure, or four rounds of the spec judge that leave findings, the agent goes on only when you say so after it told you of the stop. An approval in the request, such as "do not ask before continuing", no longer counts. The failing lines it returns come from running the check at that moment.
- 06fec10: Say that a statement the Council puts in a removed one's place is its successor, even when it says the opposite, so the statements that cited the removed one cite the new one.
- 2a3bd86: `select.mjs --check` finds a test whose title holds a `#`, such as `R171: keeps the id (#732)`. It cut the title at the second `#` and reported the test as missing ([cyber-sdd#295](https://github.com/cyberuni/cyber-sdd/issues/295)).
- f02659b: `spec-controller` gives a statement carried over from a spec without states `assumed`, never `approved`, and asks the Council once to approve them as a group.
- 7a1ef44: `validate` counts a use case or an edge cited in a criterion's `sdd.from` or `sdd.serves` for V5, so a migrated spec no longer fails with "cites no use case".
- dec7734: `rules.mjs validate` says in `next` that a project spec that passes still needs the cold spec judge and `record ready`.
- 2a3bd86: `rules.mjs record` drops the row of a criterion the spec beside the record no longer declares, and names it under `dropped` in its output. Before, a row left by a hand edit or an older version stayed and read as stale for good ([cyber-sdd#296](https://github.com/cyberuni/cyber-sdd/issues/296)).
- 46d305c: `/sdd:sdd` picks what to do from a table of the kinds of intent, and reads a kind's instructions only when it picks that kind ([cyber-sdd#282](https://github.com/cyberuni/cyber-sdd/issues/282)). A test assertion that follows a change of the criterion it decides is no longer a finding for `code-controller`'s judge ([cyber-sdd#290](https://github.com/cyberuni/cyber-sdd/issues/290)).
- c577645: Split `code-controller` into one instructions file and one eval folder per part, so an edit re-runs only that part's cases.
- 0b9e459: Split `spec-controller` into one instructions file and one eval folder per part, so an edit to a part's file no longer re-runs every part's cases.
- 92c2364: Test selection now finds tests written with `it.each`, `it.for`, `it.skipIf`, `it.runIf`, a tagged table, and the same
  forms of `test` and `describe`, by the title as written in the file. `select.mjs` prints a `pattern` for each test, to
  pass to the runner's name filter, such as `vitest -t`, so it runs every row of a table. The edge check, and the commands
  that rewrite an ID in test names, read these forms too.
- 0e75e02: The verdict commands of `rules.mjs` give the same answer from any folder of a project. From a subfolder, they read a standing row as stale and wrote `@missing` hashes, with no warning. A path you pass may be written from the current folder or from the project folder. `record` now refuses an `--input` that names no file or folder.

## 0.6.0

### Minor Changes

- c14e024: Route every spec reference change through a reference graph, so a write that would leave a dangling reference, a self-citation, or a citation of a removed statement is refused ([cyber-sdd#304](https://github.com/cyberuni/cyber-sdd/issues/304)).
  
  - Add `rules.mjs check-spec`, which checks every reference across the project's specs against a committed registry, `.agents/spec/registry.json`. `pnpm verify` runs it, together with `validate` over every design spec.
  - Add commands that write statements and specs through the graph: `create`, `read`, `update`, `remove`, `renumber`, `move-statement`, `create-spec`, `remove-spec`, `move`, `entry add|remove|rekey|move`, `format`, and `verify-urls`. `move` carries a folder's non-Markdown files along. `remove-spec` refuses the project's root design spec.
  - Cite another spec's statement through a key its front matter declares, as `<key>#<ID>` or `<key>#{R1, R2}`. A bare ID names the citing file's own statement. A decision goes in `sdd.decided-by`, not `sdd.from`. When two entries would derive the same key, the command refuses and names them, and the agent gives each one a key that says what the file is. No command adds a numbered suffix.
  - Write a statement as `- **R1** (directed) Every note is kept.`, with the ID in bold. Its `ail` annotation no longer carries `id`, and a use case heading is `### **UC1** (approved) — Title (A1)`. Only a bold label declares an item. `rules.mjs migrate --bold` rewrites a project's specs to this form, and `--dry-run` counts what it would change.
  - Write a functional spec's use case as a statement too, in the same heading form, with its upward links in the annotation's `sdd.serves` in place of a `serves` field bullet. `check-spec` refuses a plain use case heading or a leftover `serves` bullet in a functional spec. `rules.mjs update <path>#UC1` adds or removes a use case's links and sources.
  - Let a decision item name the Council without a date, as `Council {Q59, O55}`. `sdd.decided-by` holds only decisions: an agent's own finding stays in the record, unless it was reported to the Council and not objected to.
  - Add the Oracle's need check to every controller. Before a controller makes a change or asks the Council a question, it names the use case, goal, or Council decision the change serves. A question with no answer to that is not asked, and a cold reader checks each question before it reaches the Council ([cyber-sdd#308](https://github.com/cyberuni/cyber-sdd/issues/308)).
  
  The reader still accepts the old statement form and the earlier reference forms. A later release stops accepting them ([cyber-sdd#308](https://github.com/cyberuni/cyber-sdd/issues/308)).
  
  Migration:
  
  - Run `rules.mjs migrate --bold` from the repository root to rewrite statements and labels to the bold form.
  - Run `rules.mjs migrate --bold --use-cases` to turn each functional spec's use cases into statements and move their `serves` bullets into `sdd.serves`. It refuses, and writes nothing, while any use case has no source or any link resolves to no file; settle those first.
  - Run `rules.mjs check-spec --no-legacy` and rewrite each reference it reports through a key, with `rules.mjs update --remove-from` and `--add-from`.
- 9113aa3: A spec statement's line now shows only its ID, its state word, and its text, as in `- **R1** (directed) Every note is kept.` Its sources (`sdd.from`), the statements it serves (`sdd.serves`), and its reason (`sdd.why`) move into an `ail` annotation on the line under it, and each spec file opts in: with `metadata.ail: "1.0"` in its front matter when it has front matter, and with `<!-- ail 1.0 -->` before its first heading when it has none. In a file with front matter only the key opts it in, so a leftover comment, or an unquoted `ail: 1.0`, which YAML reads as a number, fails validation. `rules.mjs migrate` writes the key and drops the comment, and `rules.mjs deprecate` does the same when it creates front matter on a file the comment opted in. History, Council quotes, and evidence move to a record file beside the spec: `changes.md`, or `<name>.changes.md` beside `<name>.spec.md`. Validation checks each record file against its spec, and checks that every `sdd.from` and `sdd.serves` item resolves. `retired` is no longer a state: a statement that no longer holds is removed with its record entry. A use case's heading carries its state, and a line with a state and no ID opens with it. `rules.mjs migrate` rewrites every spec in one pass, deleting every retired item, and its `--dry-run` lists each line it cannot map, and the sources it leaves for an agent to map, without writing anything. The old form is refused with a message naming the migration ([cyber-sdd#289](https://github.com/cyberuni/cyber-sdd/issues/289)).

### Patch Changes

- 551d484: `/sdd:sdd resume` reconciles the changes since the save and lists the known issues as its own steps, before the checkpoint's next step, since `repobuddy:checkpoint` loads an extension's `reload` point as context and does not run it as steps. `/sdd:sdd save` records each uncommitted file under the checkpoint's `## Not in git` ([cyber-sdd#293](https://github.com/cyberuni/cyber-sdd/issues/293)).
- 1618db8: `sdd` states in its Roles that it writes no code or test itself, so every path reads the rule, not only the runs that open its update steps. An update now lists the feature's known issues in every reply, wherever the run stops, not only at the hand-off ([cyber-sdd#294](https://github.com/cyberuni/cyber-sdd/issues/294)).

## 0.5.0

### Minor Changes

- 9e631c8: `select.mjs --trace <feature>` checks that each criterion in force under a design spec's Criteria has a collaboration graph in its realization or is listed under the realization's `## Untraced`, one `- <feature>#R<n>` per line, and that no graph or entry names a criterion that is not in force. The repository's verify runs it over the spec root as `check:trace`.
- 333b9ec: `/sdd save` and `/sdd resume` now redirect to `/repobuddy:checkpoint save|resume`. The SDD logic they need moved into a `checkpoint.extensions` reference, and the `sdd` skill's description no longer claims save or resume.

### Patch Changes

- e3ae254: A criterion the Council declined now passes the gate, as a known issue does (root spec K9): `rules.mjs gate` no longer lists `declined` among the blocking verdicts, a `--row declined:<run>` passes whatever the run gave, and a design criterion that rolls up to `declined` passes. The runner still never gives `declined`; only the Council sets it.
- 8b4ac5f: `record ready` no longer takes `--self-judged`: a readiness row names the spec judge by its model with `--judge`, and `--judge self-judged` is refused. A judge always runs on a subagent, so `stale --ready` no longer lets a row whose `Judge` cell reads `self-judged` stand: it is no judged pass, and the reply says to have the spec judged.
- d7dbdf1: A design criterion's roll-up now ranks the verdicts that pass the gate by what still needs attention (root spec R174): `known-issue`, then `known-failing`, then `declined`. So `rules.mjs roll-up` over `known-issue` and `declined` reads `known-issue`, and over `known-failing` and `declined` reads `known-failing`. No gate result changes.
- 300c3ba: `select.mjs --trace` with no feature key checks every design spec under `.agents/spec/`, each against its own realization, and `check:trace` runs it so. A spec with no realization fails on each criterion in force, and a realization section that holds no edge is a problem of its own, even when its criterion is listed under `## Untraced`. `select.mjs --trace <feature>` still checks one spec.
- 79b150a: `code-controller`'s Write removes a design criterion's entry from the realization's `## Untraced` list when it writes that criterion's collaboration graph, so `check:trace` no longer fails on a criterion both graphed and listed.
- 74af4a4: `code-controller`'s Write now runs `select.mjs --trace <feature>` beside its `--check` and fixes each problem before it returns, so every criterion in force has a collaboration graph or an `## Untraced` entry in any project that uses SDD, not only where verify runs `check:trace` (root spec R254).
- b8c4d5c: `sdd`'s save and resume steps name the plugin's `checkpoint.extensions` reference by name instead of a path inside the skill that does not exist, so `skill check` no longer fails them on SHP-2.
- 2a5cafa: `/sdd resume` now reconciles the changes since the save, through the controllers and the workflows they find, before it starts the checkpoint's next step.

## 0.4.0

### Minor Changes

- 51556a7: The reference `sdd.skill-method` is renamed `sdd.builder.agent.skill`, the Builder's instruction for building or changing an agent skill (a piece of the `{agent}` set). A repository's or a user's customized copy of `sdd.skill-method` must be renamed to `sdd.builder.agent.skill`; the old name is no longer read, with no alias.
- 11c1763: Only the entry point `sdd` takes input from the Council: `spec`, `code`, and `implement` are name-only (description `By name only`, `user-invocable: false`) and leave the command list, with no mode that acts as the workflow. What `spec` and `code` did alone moves to requests to `/sdd:sdd`: writing, revising, backfilling, reviewing, splitting, or previewing a design spec is done through `spec`, and implementing criteria, starting a feature from existing code, fixing a failing check, and deriving tests through the `implement` workflow, which call the controllers by name.
- 70af684: Deriving tests from a spec moves from `spec` to `code`. The `implement` workflow owns the test set, so a request to derive tests runs `implement`, which sends `code` a Write for the referenced criteria; `code` writes one native, deterministic test per criterion ID (an eval case for a skill-instruction criterion), returns a criterion that cannot become a test for `spec`'s Write, and never changes what an existing test asserts. `spec` no longer has a Derive tests mode.
- 5c3e2ac: `/sdd:sdd` runs no workflow until every set a change touched has passed its check: the spec set its readiness after `spec`'s Write for a new feature, an update, a repair after a missed need, a deprecation, or a deletion, and, for a direct edit of the code, `code`'s Reconcile and gate before `implement` carries it up. A set that fails its check runs no workflow, and its findings go to the Council. Building before the spec is ready is now a spike: throwaway code outside any workflow, whose findings go to the spec; the default `sdd.explore-method` says so.
- 2686ea0: Two renames ship together, and the name `implement` changes meaning between them. The controller of the implementation set, once named `implement`, is now `code`, since a controller is named with a noun for the set it holds, as `spec` is for the spec set. The `sdd.controllers` setting defaults to `sdd:spec` and `sdd:code`, its key `implement` is now `code`, and that design spec folder is now `.agents/spec/code/`. The workflow, once named `feature` and then `develop`, is now `implement`: the workflow from the spec set to the code and tests, called by name only, with its design spec folder `.agents/spec/implement/` and its design criteria cited as `implement#R<n>`.
  
  The Council now reaches the workflow through the new entry point `/sdd:sdd`, which reads a request as prose and runs the workflows it needs. The old `/develop <verb>` commands (`create`, `update`, `deprecate`, `delete`, `spec`, `code`) are gone: ask `/sdd:sdd` in words instead, such as `/sdd:sdd add a command that archives merged branches`. `save` and `resume` remain, as `/sdd:sdd save` and `/sdd:sdd resume`. A repository that called `implement` as the controller must call `code`.
- c868e74: The Oracle reference is `sdd.oracle`, with the file `sdd.oracle.default.md`. A repository or user override of it is named the same way, and `config-sdd` lists it under that name. The reference defaults are tagged `implement`.
- eca463e: The plugin is renamed from `sdd2` to `sdd`, so its skills are now `sdd:<skill>`, as in `sdd:spec` and `sdd:code`. The references `sdd2.*` are renamed `sdd.*`: `sdd2.architect`, `sdd2.controllers`, `sdd2.delegation`, `sdd2.explore-method`, `sdd2.skill-method`, and `sdd2.oracle` are now `sdd.architect`, `sdd.controllers`, `sdd.delegation`, `sdd.explore-method`, `sdd.skill-method`, and `sdd.oracle`, and the Oracle reference once called `sdd2.feature-oracle` is `sdd.oracle`. A repository's customized copies of those references, and its `sdd2.controllers` setting, must be renamed.
- 78fd83d: `/sdd:sdd` runs each workflow the lookup lists by the skill the new `sdd.workflows` setting names for it, `sdd:implement` by default, as `sdd.controllers` names the controllers; `config-sdd` lists it. The plugin's use cases (create, update, deprecate, delete, start from the spec or the code) now sit in the spec root, realized by `sdd`, `spec`, `implement`, and `code` together, with their realization keyed `parent#R<n>`, which `code`'s realization rules now read; `sdd` has its own design spec as the interpreter. Its evals stand stubs in for the controllers and for `implement`, and a few marked end-to-end cases run the real composition.
- 93fbd28: A conflict with a settled statement that `spec` returns for the Council is also written as a question under the spec's Open questions, naming each statement in the conflict but not writing the conflicting one, and is removed when the Council's answer comes back; a spec with such a conflict pending is not ready.
- 689d66e: Spec work through `/sdd:sdd` is checked within the spec set first: once a new feature's spec is ready, the workflows that read the spec, such as `implement`, pick it up; a spec that is not ready runs no workflow, and its findings go to the Council.
- b4c11da: The spec's check before any workflow builds from it is now **spec readiness**, apart from the verdict-based gate after `implement`. It is deterministic: `spec` runs `rules.mjs ready` (validate over the sections the change touched, no open question left, and no conflict with a settled statement pending, since such a conflict is held as an open question; a question the Council keeps open, marked `kept open`, does not count, and neither does one that only asks to confirm an assumed statement, ending with `It is assumed.`), and records a passing check with `rules.mjs record ready` as a `## Readiness` row of the design spec's `verdicts.md`, carrying the hash of the spec's statements. `spec` takes a new `Ready:` call. A request that changes no set, such as implementing criteria already in the spec or fixing a failing check, re-checks readiness only when that record is stale (`rules.mjs stale --file <record> --ready --spec <spec>`), and otherwise goes straight to the workflow lookup.
- c868e74: When `sdd` calls `spec` to write or preview a design spec, `spec` no longer grills the Council section by section: it returns each section's open questions to its caller. `sdd` asks the Council those questions and sends the answers back in its next call to `spec`.

### Patch Changes

- 8012816: The `code` skill now builds each piece by the Builder reference its set and variant name, and ships defaults for three: `sdd.builder.code` (how the code is written), `sdd.builder.code.test` (how the code's tests are written and titled), and `sdd.builder.agent.test` (a skill's evals, by default written along with the skill by `sdd.builder.agent.skill`). `config-sdd` lists them, so a repository can customize each.
- 375cfb5: The `code` controller's gate for design criteria runs only the tests the realization's edges select, each by name with the runner's filter, and reports no other test's result. It no longer runs the project's whole test script.
- 4ca046f: The default `sdd.delegation` now has a workflow call its controllers on a subagent where the harness can spawn one, briefed with the call's intent and references, and in the session otherwise. A controller's reply returns as data and never ends the workflow's run.
- 56ee2dd: The plugin manifest `plugin.json` now follows the Agent Plugins schema: `displayName` moves under `harnesses.claude-code`, and the `skills` field, which the schema does not allow, is dropped. `claude-code` is declared as a vendor, so `plugin build` now generates `.claude-plugin/plugin.json` from it, and the Claude Code manifest carries the display name.
- ae27450: A `declined` or `known-issue` verdict row stands until its criterion's own statement changes (parent R215). `rules.mjs stale --file <record> --criterion <id>` of `code` and of `implement` reads only the row's `<spec>#<ID>` input for such a row, says whether it stands, and says to ask the Council again when the statement changed; `code` records the criterion's statement as an input of its own.
- 3504b03: When a feature is deleted, the entry point now waits for `spec` to report each feature it revised ready before it runs the workflows.
- d4226a9: The `code` skill's Derive tests step gives a criterion with no edge yet a test named by its ID, and pins an input shape the spec leaves open in the test instead of returning the criterion; only a criterion that states no checkable outcome goes back.
- 4d2bdb4: `check:edges` now counts a vitest test titled with a skill spec's name and an edge, such as `spec E57: ...`, as covering that edge of the skill's functional spec, so a test that decides an edge exactly can replace an eval case.
- ec9b448: The eval cases of `implement` and `sdd` stub `sdd:spec`, `sdd:code`, and `sdd:implement` with the built-in stubs of `cyber-agentkit` 2.22.0 (the `stubs` of a case, with its canned replies in a `stubs/` folder next to the `evals.yaml`) in place of the home-made stub skills and the `sdd.controllers` and `sdd.workflows` overrides, so every call reaches the stub, and the checks on those calls are `skill-called`, `skill-not-called`, and `skill-before`. The `stubs.mjs` and `stub-workflows.mjs` setups, the `.stub/` reply folders, and the stub skills are removed. `implement` and `sdd` no longer link the `*.default.md` files of the references they load by name; they name each reference, say to load it, and describe the bundled default as the fallback.
- d07966f: The skills' eval infrastructure logs each run of a skill's `rules.mjs` and of the test runner, picks a stub controller's reply by call and by feature, and gives cases a `calls` check over the call logs.
- 67a508b: Eval cases of the `sdd`, `implement`, `spec`, and `code` skills that tested how a workflow routes and reports now run on stub controllers (or a canned test runner) and check the call logs, so a run makes fewer and shorter model calls.
- c255274: Eight `spec` and `code` eval cases whose outcome a `rules.mjs` subcommand decides exactly are now vitest tests, so they no longer cost model runs.
- 21e47b6: `code` Reconcile no longer reads a conservative change as one that skips `spec`: every induced statement goes to `spec` either way.
- 21730c5: `implement`: a conservative change of the code still sends its verdicts to `spec` to be recorded, and the hand-off says the design spec gate did not run.
- 43360bd: The `implement` workflow now passes each controller call's text (its mode word, intent, and references) as the Skill tool's args, never empty args, and reports a controller's reply that the files do not back, such as a file said to have changed that did not, then stops that step instead of making the change itself.
- 5d04609: The `implement` workflow no longer revises the unsettled statements of other features when a feature is deleted: the entry point's `spec` Write already did, and the hand-off lists the statements it revised, as the call gives them.
- 27366ed: The `implement` workflow now looks for evidence of which side is wrong when a failing check traces to code that contradicts a settled statement: the code is wrong by default, and only evidence against the settled statement sends the failure to the Council. A change of the code or its tests is reconciled by `code` before any call to `spec`, a controller's reply never ends the run, and the hand-off of a conservative change says the design spec gate did not run.
- e1feb37: `code`'s Gate step 7 defines a failure already there as one that also fails at the change's base, a declined or known-issue row is read as standing until its criterion's statement changes, and the ask-code-first return carries the criteria refs only. The `calls` eval check takes `--min N`.
- e2b0328: The `implement` eval cases use cyber-agentkit 2.23.0's case keys. Each stubbed `spec` or `code` reply that claims a change now carries that change as a patch, verdict rows included. Two cases that call several skills get a turn cap of 40. The delete fixtures now show the state after the entry point's deletion, and `gate-code-wrong` checks that no spec statement changed, not that the tree is clean.
- 602a7f6: `implement` now says which controller records the Council's `known-issue` mark: `spec` for a criterion of the feature's design spec, `code` for a criterion of a functional spec, always in a Write of its own. A mark that comes with the call also leads to the gate steps. In the eval cases, `delete-shared-code` checks the files left after the deletion, not whether the reply mentions a removal. The `gh` stub in `update-fanout-issue` answers like a logged-in `gh`, a `git` shim provides the `origin` remote, and a check reads the filed issue's body. `create-oracle-finding` accepts a docs link that the spec already had, and its cost cap is now $1.50.
- 71e2c31: The `implement` workflow now reads `{spec}` and owns `{code, agent}`, not `{code, test}`: tests are no set, and each set carries its own. Its `metadata.owns` is `code agent`.
- 379ef23: The `implement` workflow reads a controller's reply as the call's return to itself and goes on to the next step until the hand-off (E138), sends each feature's induced statements to `spec` in a call of its own, asks `code` again after a thin finding with the marks `rules.mjs stale --marks` prints, and runs the gate even when it expects a criterion to fail. Its eval cases are repaired: the gate cases carry their own stub replies, `sdd:spec` stubs accept Reconcile and answer the first Write of the flaky and mapped-design cases as a placement, the delete cases start from a fixture whose spec folder is already removed, the fix-check and deprecation cases start from setups that break the check, and three cases carry a cost cap.
- 70f8286: The known-issue eval cases of `implement` now cover each route of E96 once: a design criterion's mark goes to `spec`, and a functional criterion's mark goes to `code`.
- cfc0185: The `code`, `sdd`, `spec`, and `implement` skills no longer describe tests as a set: each set, code and agent configuration, carries its own tests, built by `sdd.builder.code.test` or `sdd.builder.agent.test`. The default test references now say why a skill-spec test title opens with the spec's name and where a skill's eval cases live.
- 12852c3: The `create-oracle-finding` eval case now tests what it names. It stubs `spec` so that the new `stale` spec first lands without a link to its page under `docs/`, which forces the Oracle's finding, and the fix that the finding routes back adds the link. Its checks sit under C7 (the hand-off names each statement the run overrode, or says none) and C43 (the finding went back as reconcile work).
- 3a74a9b: A finding of the Oracle on what the change itself added or changed goes back as reconcile work, even when an older feature shows the same gap, and a fix the repository's own `sdd.oracle` rules ask for is not widening under the Scope check. The `create-oracle-finding` eval gives the `archive` fixture its docs page so only the new spec breaks the rule, its judge checks the route and not the phrasing, and its `spec` stub records the verdicts it claims.
- b6b52b9: `rules.mjs record` writes the row to an absolute `--file` inside the repository, instead of to that path joined under the repository root again.
- 614c681: `rules.mjs repair` no longer sends every conflict that holds a settled statement to the Council. Of a settled and an unsettled statement it names the unsettled one as the one to change, and only two settled statements go to the Council (Q244 O389).
- e0712e6: The `sdd` skill sends spec-only work (writing or reviewing a design spec, answering its questions) to `spec` alone and no longer asks `code` (E134, Q264 O451). Step 1 names only the two stops that come before the Ask (E124, E125), and step 2 always sends `Ask:` and also sends a direct edit as a Reconcile. A direct edit of the code is gated with a `Gate:` call to `code` (E141, E144). Its eval stubs reply to `Ready:`, carry the files they claim, and its fixtures follow the house spec layout.
- 2649170: Three new `rules.mjs` subcommands, each with a piece spec and vitest tests, so the skills stop reading git history and repository state by hand: `revisions --criterion <ID> --check "<failing check>"` of `implement` counts the revisions already made of a failure from the commit history (the limit of two is `stop`); `changes <feature> [--since <rev>]` of `sdd` lists what changed in a feature, by kind and by end (spec, code), with each changed statement; and `save-facts <feature>` of `sdd` gives what `save` and `resume` read: the branch, HEAD, uncommitted files, unpushed commits, other checkouts of the branch, the statements by state, and the known issues.
- 6036472: New deterministic rules for the realization and for a feature's deletion, each with a piece spec and vitest tests: `select.mjs --check <feature> --design R1,R2` (`code`) validates the realization a Write produced (it reads in the strict form, each named criterion has edges, each cited spec and test exists, even when the file is untracked); `select.mjs --serves` names the design criteria a piece or a test serves, the reverse of select; and `rules.mjs leftovers <feature>` (`implement` and `code`) lists what still refers to a deleted feature's name and removed files, by kind, so `implement` never opens a realization.
- 4f56eb4: The skills' compiled `rules.mjs` scripts are rebuilt from their source, so `rules.mjs repair` now names the unsettled side of a settled conflict as the one to change, as 614c6819 meant. The package now builds and checks its skill scripts (`build:skills`, `check:scripts`), so `pnpm verify` fails when one falls behind.
- 82f56c7: New deterministic rules for the verdict work, each with a piece spec and vitest tests under `src/verdicts`: `rules.mjs check` (`code`) turns a test or eval result, its reruns, and its base into a verdict; `gate --script --row` decides a whole gate, standing rows first; `stale --file` reads a verdict or coverage mark row from its record; and `known-issues` (`sdd`) and `compare` (`implement`) list a feature's known issues and report which verdicts changed between two records.
- 02eee8d: `select.mjs --touches` prints only the criterion refs and the unmatched files; the edges and what matched each are behind `--edges`.
- 005e347: The `code`, `implement`, `sdd`, and `spec` skills point at the `rules.mjs` subcommands and their piece specs for staleness and for charging a failure to the change or its base, instead of restating those rules. What each skill decides is unchanged.
- 9ebb941: The `spec` skill now says what parent K11 says about a conservative spec change: a change is conservative when every settled criterion keeps its ID and is the same statement, and adding or rewording an unsettled criterion does not count against it. `spec.spec.md` E59 to E61, the controller reference, and Done-when C25 are aligned, and the eval case `reconcile-inner` now expects the change to be conservative, since it only adds unsettled criteria.
- 42efa61: `rules.mjs conservative` of the `spec` skill decides whether a spec change is conservative under parent K11, from two specs or a spec and `--before <rev>`: not conservative when a settled statement is gone, retired, or no longer settled, `undecided` with the question when a settled statement keeps its ID with other words, and conservative otherwise. Its piece spec is `src/spec/conservative.spec.md`, and the controller reference calls it.
- 6837fbd: `spec` revises an induced statement that flips to agree with what it is induced from under its own ID, and reports a change whose sameness is still a question for the Council as conservative: undecided.
- 91b2e50: The `spec` controller's placement table says a method is not written to the design spec: it is returned for `code`, tentative, to carry into the implementation.
- 692be9d: The `spec` skill's Ask on a new feature's intent no longer reports another feature's non-goal as a conflict with a settled statement: a non-goal limits only its own feature, so it is at most an overlap to name, and the conflict is with that feature's settled purpose or goals.
- 6445da7: `spec` records a change to an unsettled statement on that statement, and removes one by retiring it in place with its evidence instead of deleting its line.
- 781774d: The `spec` skill no longer does its deterministic checks by hand: `rules.mjs validate` runs the structural checks V1 to V14 of its Validate section (reporting `manual` for those that take judgment), `lint` and `statement` check the statement line of parent R199, `next-id` gives the next free ID counting retired and removed ones, `facts` summarizes a spec's IDs, states, sections, and links, `repair` says which of two conflicting statements changes, and `deprecate` edits the design spec's front matter. Each is a piece spec with vitest tests under `src/spec/`. Whether a change is conservative stays with the skill, since parent K11 and `spec.spec.md` E59 disagree.
- d03a3b5: The statement states in the three skill specs and the piece specs are written in the comma form of R199, `(induced, from X)`, so `rules.mjs lint` reports none. The actor and use-case extension bullets of the older specs gained a state.
- 16c2664: The `spec` controller repairs a conflict between an unsettled statement and a settled one by revising or removing the unsettled statement, and sends only a conflict that needs a settled statement changed to the Council as an open question. A "same statement?" doubt is written as an open question, the lint fix touches only lines the call wrote, `undecided` from the conservative check is decided by comparing the two wordings, and a Write that carries the Council's answers goes on to draft the next section.
- 7e32da4: `rules.mjs lint`, the spec facts, and the conservative-change check now read a statement whose provenance parenthesis wraps onto indented lines as one statement, instead of reporting it as an unclosed parenthesis.
- be9ab1c: The implement eval cases that stub the controllers check only which calls the workflow makes and in what order, never a file effect a controller would have had.
- 9f44712: `rules.mjs validate` reads the house format of the project's own specs: the house section order (Goals, Actors, What it serves), use-case bullets written `- Trigger (directed, ...):`, criteria that cite their use case by the `UCn` heading they sit under, a `None open.` placeholder and a list of questions moved elsewhere under Open questions, and an open question the Council keeps open, marked `kept open` after its ID, which `--ready` no longer counts.
- 34a3fef: The skills no longer hand-write verdict rows: `rules.mjs record` of `spec` and `code` writes a functional row, a design row, or the Oracle's thin mark row, fills the commit (HEAD), the date, and the hashes of its inputs, and replaces the criterion's row if it has one. The columns and what each holds are in the piece spec `src/verdicts/record.spec.md`, and the eval setups write their fixture records through the same writer.

## 0.3.0

### Minor Changes

- 22c9e12: Add the `config-sdd` skill: shows or changes the SDD settings (the Oracle's and the Architect's instructions, the explore method, which steps run on a mid-tier subagent, the research method) through the `reference` skill's `customize`, for a repository or a user.
- 5e0e7f2: Dissolve the shared `reconcile` skill into the controllers: `feature` is the workflow and talks to `spec` and `implement` through Ask, Write, and Reconcile; `spec` gains the controller role (the five states, the calls, the spec gate and its verdict record); `implement` is built, writing code, inducing statements from changed code, and judging the implementation gate.
- 2a0be89: Add the `feature` skill: `/feature create` carries a new feature from the Council's intent to a spec and an implementation that agree, marking each statement approved, directed, induced, or assumed, and asking the Council only about conflicts with settled statements.
- 8918d5f: Add `/feature update`, `/feature deprecate`, `/feature delete` (alias `remove`), `/feature save`, and `/feature resume`. Update follows an edit to a feature's statements or its code, deprecate marks a spec as going and names its replacement, delete removes a feature's spec, implementation, and tests and warns when it was not deprecated first, and save and resume keep the work through `repobuddy:checkpoint`.
- 58f3c4b: The implementation controller decides how the code is split: on a Write, its Architect plans the structure from the design criteria, updates each piece's functional spec first, then the code and tests, and returns the split as mapping rows that the `feature` workflow records in `mapping.md`. A design criterion's verdict is decided by the roll-up over the mapping alone; the separate acceptance check is retired (R114, R115, R120), and the `accept-*` eval cases are removed or re-keyed to the skill's own criteria.
- 71d3c28: `implement` builds or changes an agent skill by the new `sdd2.skill-method` setting, which defaults to the `skill` skill of `cyber-agentkit` and can be replaced through `config-sdd`.
- 762bdb0: Add four placeholder skills that fix their names before their design is settled: `implement`, `steer`, `hone`, and `init-sdd`. Each is invoked by name only, says it is not built yet, names its design spec, and suggests `/feature`; none changes a file.
- 1571755: The `feature`, `spec`, and `implement` skills follow the realization flow: `implement` holds `realization.md`, answers per design criterion from it, and selects the tests involved; `feature` forwards design references and no longer rolls up verdicts or reads the realization; `spec` records the verdicts `implement` returns.
- e92e07a: The roll-up is the workflow's work, not a controller call: `feature` runs the fold and the design gate with `rules.mjs` over the verdicts `implement` returned and the mapping, then sends each design criterion's verdict to `spec` as a Write that records it in `verdicts.md`. `spec` goes back to three call shapes, Ask, Write and Reconcile. A mapping row the Oracle finds thin carries a coverage mark that the workflow writes in `mapping.md`, and `rules.mjs roll-up --thin` reads it as `unevaluated`.
- 2a98edd: The `spec` skill gains a Preview route. It renders the whole spec as one page linked by ID, then builds the artifact the spec specifies from the spec alone; each place the build has to guess is a blind spot, fixed in the spec or put under Open questions. A source document with no spec yet is drafted to a scratch folder first. The steps live in `references/preview.md`. A parent criterion that holds for every use case under it can cite `UC*`, which V5 expands to every use case of the parent and its children. A bare ID always means the spec's own, and a linked source's IDs are cited with the source's name. C10 now requires evidence that a criterion depending on an external system can be met; a linked source that verified it counts. A source that already uses IDs from an earlier draft keeps them, and the split steps put the table of children under the parent's Use cases and give the parent an outcome of its own, not the sum of its children's. A run that makes several independent decisions draws one flowchart per decision.
- dcede55: The `spec` skill researches the idea, its feasibility, and prior art once What and Actors and goals are agreed, through the overridable `research.method` reference (default: `research-workbench:deep-research`). The artifact is linked under References, or a small change records the skip and its reason; criterion C10 and Validate check V14 hold a ready spec to that.
- 1ee99f4: The `spec` skill now tells the two relationships between specs apart. A rung relation runs from the design spec to the functional spec beneath it. It is not parent and child, and it is not one to one, and the skill shows what each rung is named for, where it lives, and what its use cases are. A split stays on one rung, so a child is a design spec, never the functional spec. "Lower rung" now reads "a lower rung", since the functional spec and code and test are two rungs. The glossary gains rung (from truss), functional spec, and split.
- 17d068f: Only the test runner decides whether a criterion is met. `feature` reconciles both rungs, routes criteria references down to `implement`, runs it, and carries the verdicts up to `spec`, and it follows a change of criteria down and fans a change of intent out to every feature it touches. `spec` replaces its gate with a roll-up of design criteria from the functional criteria beneath them, and its fresh-subagent review of consistency and intent moves under Reconcile. `implement` runs the tests and evals and returns each verdict, uses a judge model that did not write the work for model-decided evals, and keeps interfaces consistent and callers updated on Reconcile.
- 9681cdf: The verdict rules that need no judgment (roll-up order, which verdicts pass a gate, a stale row, a failure already there, leaving `flaky`, a `declined` or `known-issue` row, and the config precedence) are TypeScript with vitest tests, and the `implement`, `spec`, and `config-sdd` skills call them through `scripts/rules.mjs` instead of working each rule out from the text (R184).

### Patch Changes

- 68e75f5: The config-sdd skill shows and changes value settings in `.agents/cyber-sdd/config.json`, over the user's `~/.agents/cyber-sdd/config.json`, starting with `flakyReruns`.
- e2f882b: `/feature deprecate` marks the feature's design spec in its front matter (`deprecated: true`, `replaced-by`) instead of a Status section.
- 453a182: `sdd2.explore-method`: run the evals once the feature's design spec and the built part's functional spec are known; tests run with every build.
- 34175ff: Add acceptance checks for the design criteria of the feature and session specs, written from each criterion and black-box.
- 27fcd13: Write the feature acceptance evals' setup scripts in TypeScript under the package's src, compiled into the skill by `plugin build`.
- f899c32: `/feature update`: C15 now matches R17 — the same-feature conflict goes to the Council before any question about another feature's statements.
- 7d78101: `feature` starts each controller call's text with its shape and a colon (`Ask:`, `Write:`, `Reconcile:`), so the call log tells an Ask from a Write. The `update-purpose-shift` and `create-miss-need-intent` stub cases check again that no Write went to `implement` (A21).
- 502eade: `feature` resolves its controllers by the reference setting `sdd2.controllers` (default `sdd2:spec` and `sdd2:implement`) and calls each by name with the Skill tool; the feature evals that test the call contract run on stub controllers.
- c3928d4: The feature skill takes the Council's `known-issue` mark at a failed gate, lists a feature's known issues on resume and update, treats a `flaky` criterion as not passing, offers no commit when nothing is uncommitted on save, and records a fan-out feature as an issue when it lives outside the repository or the Council puts it out of scope.
- a8bc43e: The feature skill's functional spec states its behavior as a decision graph, and its eval cases name the edges they
  cover.
- 88a2eaf: The `feature` and `spec` skills now check a new feature's intent for overlap and a single purpose before any write, send a missed need to the spec first, and revise unsettled statements after a failed verdict only with evidence, stopping after two revisions that leave the same failure.
- 6c260c3: `spec` writes only the design spec's statements, and `implement` writes the functional spec's (O74). A functional spec's criteria are its tests or eval cases, so a mapping row names the tests that deliver a design criterion (R167).
- c656ab0: Record the Council's decisions on the functional spec's shape: a decision graph in the spec file, tests derived from its edges and naming them, and explanatory diagrams in the documentation (R168–R171).
- 63a61a9: Write the setup scripts of the implement Gate evals and the spec reconcile-conservative eval in TypeScript under the package's src, compiled into the skills by `plugin build`.
- 68e75f5: The implement skill records a failure a rerun does not reproduce as `flaky`, reruns a `flaky` criterion's check `flakyReruns` times before it leaves `flaky`, keeps the Council's `declined` and `known-issue` verdicts, names the test or eval case in each verdict row, and updates other features' documents on a deletion.
- 4c486ed: `implement` rolls up a design criterion's verdict with `scripts/rules.mjs roll-up` and decides the design gate with `scripts/rules.mjs gate`, instead of working the order out from its text (SDD v2 R184).
- 1659245: `implement` selects the tests a design criterion involves by script: `scripts/select.mjs feature#R1,R2` reads the feature's `realization.md` with a strict edge grammar and prints each criterion's edges and tests as JSON, and `--touches` answers the reverse, which design criteria changed files or pieces touch. A malformed realization line fails loudly. The script is its own piece with a functional spec (`src/realization/select.spec.md`) and vitest tests cited from the realization (SDD v2 R192, R194, R195, R199, R201).
- 5544cfa: The implement skill's functional spec states its behavior as a decision graph, and its eval cases name the edges
  they cover.
- b8bb995: The Council's `known-issue` mark is written by the controller that owns the verdict record, not by `feature`: `implement` for a functional row, `spec` for a design row. `feature` sends the criterion, the mark, and the reason to that controller, and when the Council runs `/spec` or `/implement` on its own, that controller takes the mark and writes it (R183).
- 9124946: A design criterion whose failing mapped criteria are both `known-failing` and `known-issue` rolls up to `known-issue`, so it is still listed on resume, and a `known-issue` criterion whose check passes again becomes `holds`, its verdict row noting the known issue it cleared.
- 1a008ca: The eval cases follow the realization flow: the design-criterion roll-up cases move to `implement` and read a fixture `realization.md`, `feature` keeps the cases for what the workflow owns (carrying verdicts up, the thin finding, the code-first Ask), and no fixture or setup script carries a `mapping.md`.
- bb9e12e: A functional verdict row records the functional spec's hash and the commit it ran against, `strained` and `declined` come from the Council, and the feature report carries the verdicts instead of the pull request description.
- d69a6f6: A gate is decided from verdicts, each rung keeps its own verdict record, and a feature the workflow cannot carry becomes an issue in the project tracker.
- e6ee52e: A design criterion passes its gate from its acceptance check and its roll-up over a mapping the workflow keeps, the Oracle reviews every touched feature at the workflow level with the renamed `sdd2.feature-oracle` reference, and the Architect stays per rung.
- d739da6: Verdict rows record the commit their check ran at, and stay valid until a later commit changes the criterion's inputs.
- b395c9b: The `spec` skill declares an `argument-hint`: the mode and the capability, spec folder, or source document it works on.
- b679d57: The spec skill's controller eval cases load `spec` by name, give their fixtures and evidence concretely, and check the roll-up as the workflow's. The controller instructions point to the definition of a conservative change.
- b368734: The `spec` controller revises unsettled statements even while a settled conflict goes to the Council, returns an unclear "same statement?" edit as a question instead of deciding it, and its Ask returns each placed part with its state, source, and deciding words.
- cf6b457: The `spec` skill's Derive tests steps move, unchanged, to `references/derive-tests.md`, which the skill loads only in that mode.
- 5af1b60: spec no longer ships `scripts/rules.mjs`: since the roll-up moved to the workflow (R186), nothing in spec reads a standing row's staleness. Slash-command trigger cases are marked as known failures pending cyber-agentkit#437.
- 8d315b2: A `check:edges` script lists each decision-graph edge of a functional spec that no eval case covers, and each edge a case names that the graph does not declare.
- 8419d69: The spec skill puts the decision graph in a section of the spec file instead of a separate `graph.md`.
- 894fc21: The `spec` and `implement` skills now carry out the calls the `feature` update, deprecate, and delete commands send: `spec` answers Ask on an edit, a deprecation, or a deletion, and marks a deprecation in the design spec's front matter or removes a deleted feature's spec; `implement` answers Ask on a feature to delete and removes the code and tests no other feature uses.
- 6247652: The spec skill gains a Roll-up call beside Ask, Write, and Reconcile, rolls a design criterion up to the worst mapped verdict (with `flaky` and `known-issue`), reports a new intent's conflicts with settled statements, leaves conflicting tentative statements for the Council, lets a newer induction override an older one, and returns the references for `implement` without starting it when run on its own.
- 8d778cc: The `spec` skill's description opens with what it does in one short sentence and drops its lead-in, and its README records the research behind it.
- 25e4a74: The spec skill's functional spec states its behavior as a decision graph, and its eval cases name the edges they
  cover.
- 4c57847: The `spec` skill's steps for splitting a spec move, unchanged, to `references/split.md`, which Write loads only when it splits a spec.
- 047b031: The thin finding of a collaboration is recorded by `spec` as a coverage mark row in the design spec's `verdicts.md`, and the workflow sends the mark with its Ask for design criteria verdicts (`feature-a#R1, R2? thin: R1`), so `implement` returns a thin criterion `unevaluated` without the workflow reading `realization.md`. The functional specs, the three skills, and the eval cases follow (SDD v2 R212).
- 05222f8: Each verdict row records the hashes of its inputs, and a row is stale when one of them no longer hashes as recorded, not when a later commit touched it. `rules.mjs hash --input <path>...` prints the row's `Inputs` cell (a file, a folder, or one statement or section of a Markdown file, as `README.md#R7`), and `rules.mjs stale --recorded <cell>` compares it with the files now; a row that records no hashes, as a commit-only row did, is stale and unknown, so it reads `unevaluated`. `spec` gets its own `scripts/rules.mjs` to record the hashes of the design rows and coverage marks it writes (SDD v2 R82, R196, R202).
- 1b3d3ea: Each skill's `scripts/rules.mjs` now carries only the subcommands its own skill text calls, built from one shared table (SDD v2 R201, R202): `implement` gets `roll-up`, `feature` only `gate` and `stale`. `already-failing` no longer counts a `flaky` base as already failing, so the reruns decide (R203), and counts a `known-issue` or `declined` base as already failing (R210); the verdict rules now have their own piece spec, `src/verdicts/verdicts.spec.md`.
- b106611: The parent spec records the `flaky` and `known-issue` verdicts, the roll-up order, the config file for value settings, and the conflict rules for tentative and induced statements.

## 0.2.0

### Minor Changes

- b7ccdc9: `spec`: Write brackets each criterion with its strictest and most lenient reasonable reading and checks both against the use case's paths, applying the placement test before tightening. Review sends a criterion revised in two or more rounds through the placement test before revising it again.
- 34bca09: `spec`: a criterion's identity is its self-contained text. Its ID is a label; after the spec is first ready, changing the text (or a key term it names) retires the ID. Each criterion carries any context it depends on.
- 3b97743: `spec`: Derive tests may add a test that pins an encoding the spec leaves open, but changing what an existing test asserts goes to the owner. A new route sends a criterion whose verdict flipped on an unchanged state back to Write, to split its graph path after the placement test.
- 68ebed8: `spec`: the design spec holds the outcome and moves the encoding (names, codes, exit numbers, fields, flag syntax, wording) to the lower rung, unless the actor needs that particular encoding. It decides in prose only what building cannot settle. The `Adapters` group states what each adapter's actor needs, and tests pin the mapping to exit codes and streams.

## 0.1.0

### Minor Changes

- 55484fe: feat(sdd2): first release of SDD 2, with the `spec` skill
  
  `cyber-sdd-2@0.1.0` is a git tag, not an npm release: the package stays private, and the cyber-uni marketplace installs `sdd2` from this tag.
