---
tests:
  - carry.test.ts
  - steps.test.ts
  - fix.test.ts
  - answer.test.ts
  - words.test.ts
  - sandbox.test.ts
  - path.test.ts
  - last.test.ts
metadata:
  ail: "1.0"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.imports.carry: ./carry.ts
---

# Carry: the steps of carrying a change of the code

The code spec of `rules.mjs carry`. Carrying a change of the code up to the spec has steps a session can skip, so a
script holds them: it says the one step to do, checks what it can by itself before the next, does the steps a script can
do, and refuses a statement written around it. The judgments stay the agent's: what the edit means, what a goal allows,
and whether a finding is real; the report says which parts rest on the agent's word. The step data is
`src/carry/machine.ts`, the checks `carry.ts`, the refusal of a write `guard.ts`, and the run's state, one file under the
worktree's git folder, never committed, `run.ts`.

- **A1** (derived) the `sdd` entry point and `implement-workflow`, which carry a change of the code.
  <!-- ail sdd.from: carry -->

## Use cases

### **UC1** — Carry a change of the code (A1) (A1)

<!-- ail sdd.from: carry; sdd.serves: project-spec#R232 -->

(derived)

- Trigger (derived) the code of a feature changed outside SDD.
  <!-- ail sdd.from: carry -->
- Entry node (derived) `S` in the flowchart.
  <!-- ail sdd.from: carry -->
- Entry points (derived) `rules.mjs carry start <feature>...`, `carry next`, `carry done <step> --answers <json>`, `carry report`, and `carry drop` (primary).
  <!-- ail sdd.from: carry -->
- Inputs (derived) the features the edit touches, and the answers of each step.
  <!-- ail sdd.from: carry -->
- Success (derived) each derived statement is placed or asked, what is built from the spec is built and judged, and the report says what was done and what rests on the agent’s word.
  <!-- ail sdd.from: carry -->
- Extensions (derived) none, an open run is ended with `carry drop`, which changes no file of the project.
  <!-- ail sdd.from: carry -->

- **E25** (derived) each step handed back is printed with its command, and each step that sends a call gives the line the call’s return ends with, which names the step, the command, and that the return is not the reply.
  <!-- ail sdd.from: E2 -->
- **E26** (derived) a question or report line recommends from the level above and the reason written for the change alone, never from who made it: a settled statement is recommended kept unless a written reason speaks to the change and fits the goals, a tentative one by what the level above allows and without that evidence the statement is recommended kept, and the reason is quoted on one line, as data.
  <!-- ail sdd.from: project-spec#R228 -->
- **E27** (derived) the run takes as reasons the messages of the commits that changed its files since the spec did, each with its short hash and the run’s own commit left out, and what `derive` is told was said outside git, with where; it makes no network call.
  <!-- ail sdd.from: project-spec#R340 -->
- **E28** (derived) when a statement is asked about, now or in the report only, and a reason is written, the step `reason` takes which reason speaks to the change and whether it fits the goals, or none, and the report lists the answer as the agent’s word.
  <!-- ail sdd.from: project-spec#R340 -->
- **E29** (derived) `derive` also takes the Council’s own words asking for a change, with where: a settled statement they ask exactly this change of is not asked about, and it is placed on them. It and a tentative one take the state the words give, whatever the level above allows: decided for firm words, and never approved, since the Council has not seen the wording, unless its words hold it. Each has a record that quotes them, and the report lists it; words that ask for something else are quoted in the question, which recommends them; either way they come before any written reason.
  <!-- ail sdd.from: project-spec#R339; sdd.why: The operator’s answer to Q3 of the review of cyber-sdd#443: K3, K4, and R338 give the state, and this statement kept the old one instead. -->
- **E30** (derived) the Council's words count as asking for a change only when they name something the new statement says and the old one does not; else the run says so and asks about the statement.
  <!-- ail sdd.from: carry -->
- **E31** (derived) a key the step's answers do not take, anywhere in an answer, is refused with where it belongs, and nothing is recorded.
  <!-- ail sdd.from: carry -->
- **E32** (derived) a statement the run placed that is gone since is dropped from the run and listed in the report, and holds no step.
  <!-- ail sdd.from: carry -->
- **E33** (derived) run from the copy of the script of any skill but the workflow that owns code, a step that sends a call is not printed: the run says to load that workflow, passing the return.
  <!-- ail sdd.from: carry -->
- **E34** (derived) a finding the run leaves unfixed, or whose fix it undid, comes in the report with the sentence to say: it stays a known finding, its strained row holds nothing back, and nothing is asked about it. One the judge is not sure of, one that needs the Council’s choice, with the recommendation, one older than the edit, and one found after the fix come with which of these it is.
  <!-- ail sdd.from: carry; sdd.why: The Council’s answer Q151 O337 (project-spec R231). -->
- **E35** (derived) a run left with only its own question, nothing placed or built, ends there: its report asks the Council, no workflow is named to load, and the answer starts the workflow that owns code; the question names the statements that wait on it.
  <!-- ail sdd.from: carry -->
- **E36** (derived) the report gives each settled statement changed on the Council’s words with those words and where they were said, each question, deferred entry, finding left, and test that still fails on the old spec as finished text for the reply, with its recommendation and where the edit is, and says to paste it word for word.
  <!-- ail sdd.from: carry; sdd.why: F57 of the review of cyber-sdd#443: a run changed a settled statement on the Council's words and its reply paraphrased them. -->
- **E37** (derived) asked for the architecture statements, the script prints each settled one of the project spec and the architecture.
  <!-- ail sdd.from: carry -->
- **E38** (derived) the undo of a fix takes back only the paths that differ between the tree handed to the fix and the tree it came back with; a path changed otherwise too is left, and the report names each path put back and left, with the tree from before the undo.
  <!-- ail sdd.from: carry -->
- **E39** (derived) which statements the run grades and builds is read from the tree at each step: each one that differs from the commit, however it came to, and a settled one changed during the run is refused at ready.
  <!-- ail sdd.from: carry -->
- **E40** (derived) start takes a commit with since, and compares the code and the spec with it, for code committed with or before its spec.
  <!-- ail sdd.from: carry -->
- **E41** (derived) start takes the Council’s answer to a question the run left, with its words, also when the edit and the question were committed together: keeping the edit places the statement on those words, approved when it is worded as the question gave it and decided when not, and asks next about a settled one that waited on it; undoing it is done only when the edit is gone, whose tree is kept; asking something else goes to the spec first, and the code follows once the spec is ready. Each is done only when the question is gone, the script writes no answer, the report names the answer, and code that changes after a kept edit was answered is derived again.
  <!-- ail sdd.from: carry; sdd.why: The operator’s answer to Q3 of the review of cyber-sdd#443: an answer to a question that quotes the new statement approves that wording (K3). -->
- **E42** (derived) what holds the run at ready is read from the record, never taken from the agent: the findings that count when the recorded review says stop, and what readiness finds, an open question among it. Neither holds while the review goes on, with a finding that counts not fixed, a fix not judged, or no round recorded, unless no judge could be started, which the report says; the question the run itself asks holds it at once. While a run is at ready a command that records a round or a readiness row says so, so that the return does not end the turn.
  <!-- ail sdd.from: carry; sdd.why: cyber-sdd#443 F54, F55: an open question held a run after one round, with the fixes not judged again, and an agent gave as the hold findings that stood before the change -->
- **E43** (derived) a question a run left unanswered keeps its number when a later run asks it again: its text says what the code does now, and the report gives it.
  <!-- ail sdd.from: carry -->
- **E44** (derived) several sessions may use one checkout: a start with a run open names its features, its step, and when it was last touched, and says to go on only when this session, or the one it resumes, started it for this job; next names the features and the time too, and a dropped run is kept.
  <!-- ail sdd.from: carry -->
- **E45** (derived) the run file holds the version of its form, and one of a newer version is refused, by the commands that write statements too, and is not read.
  <!-- ail sdd.from: carry -->
- **E46** (derived) what a run carried to the end is marked in the checkout, by feature, file, and content, so a later start does not take it again until the file changes; an edit whose question stopped the run is not marked, and since takes marked files again. The mark stays in that checkout: another clone or worktree takes the edit again.
  <!-- ail sdd.from: carry -->
- **E47** (derived) the report comes last: a run that nothing held reports only after the verdicts, the review, and the commit (E56, E58, E60), and says that the job ends there, so no review, Write, or Ready follows it.
  <!-- ail sdd.from: carry; sdd.why: F74: the steps after the judge are the run’s own, since work done after the report was under none of its rules -->
- **E48** (derived) commits from elsewhere that move HEAD, as by a merge, a pull, or a rebase, are told from commits made here: a statement or file that reads as they brought it is not the edit’s, and before the build one of them that changed a statement takes the run back to derive over the spec as it reads now, naming the commits; a settled statement changed by a commit made here is refused, naming that commit and the way on.
  <!-- ail sdd.from: carry -->
- **E49** (derived) an answer to a question is refused when its words were already held by the run that left the question, or are a part of them, or when, to change a statement, they only ask for the spec to follow: the Council has not answered yet. With that run not in the checkout only the last is checked, and the report says that nothing shows the answer came after the question.
  <!-- ail sdd.from: carry -->
- **E50** (derived) derive is refused while a statement the edit may contradict is named by no entry: the feature or project statement that a contradicted code-spec statement comes from, and each settled one that holds words the edit took out of the code. The refusal gives each with what points at it; the agent names it in matches, or says why it still stands, which the report lists as the agent’s word.
  <!-- ail sdd.from: carry -->
- **E51** (derived) when an edit contradicts a code spec’s statement and nothing settled, `derive` is refused with each settled statement of the features no entry names, so the agent reads them: it names one the edit contradicts, or says once for the feature why none is, and the report gives that as the agent’s word.
  <!-- ail sdd.from: carry -->
- **E52** (derived) each statement a change touches carries its own mark, contradicted or the same, since one change may contradict a criterion and do what its goal says: only a contradicted one is asked about or replaced, and a question on a settled one recommends the edit when a settled statement above it is the same.
  <!-- ail sdd.from: carry -->
- **E53** (derived) `report` with no run open prints the report of the last run closed by one again, with its features and when it closed, and a step asked for then says so, since the call that closed the run may be in another context than the one that replies.
  <!-- ail sdd.from: carry -->
- **E54** (derived) where the changed code has a code spec, the judge’s findings and their marks are read from the verdict row its Gate call recorded, and ones the agent hands back are refused, so whoever runs the workflow does not decide what is fixed; for code with none, the agent hands them back in the same form, and the report gives them as its word.
  <!-- ail sdd.from: project-spec#R231 -->

## Decision graph

```mermaid
flowchart TD
  S -->|E1: no feature, an unknown one, no changed code, or a run open| no[Refused]
  S -->|E2: a step out of turn, or an unknown file or statement| no
  S -->|E3: the script fails| chk{Old spec or other}
  chk -->|E4: a settled statement contradicted| ask[The script writes the question]
  chk -->|E5: a tentative statement contradicted| lvl[The level above decides]
  S -->|E6: a statement written around the run| no
  S -->|E7: no run, the code ahead, a tentative target| no
  lvl -->|E8: place| pl[The spec is compared with the start]
  pl -->|E9: the code changed again| S
  pl -->|E10: ready, or the judge found a gap| held[Nothing is built]
  held -->|E11: a fix that fails or changes behavior| back[The edit restored]
  pl -->|E12: build and judge| rep[Report]
  pl -->|E13: a step that may change code| com[The edit committed]
  S -->|E14: an asked statement| held
  chk -->|E15: the project spec or a code spec| lvl
  chk -->|E16: several levels contradicted| top[The highest one is taken]
  held -->|E17: a fix| again{Judged again}
  S -->|E18: the worktree unchanged| chk
  S -->|E19: the script cannot run| no
  com -->|E20: the commit refused| no
  pl -->|E21: coverage| rep
  S -->|E22: a new process| rep
  chk -->|E23: a failure still standing| stand[Named, and nothing fixed over it]
  S -->|E24: a path that is no file, or cannot be read| skip[Left out, or refused by name]
  S -->|E25: a step handed back| cmd[Printed with its command]
  S -->|E26: who made the edit| rec[The recommendation says only what was told]
  S -->|E27: why was it changed| why[Commit messages, and what was said, quoted]
  chk -->|E28: reasons are written| sp[The agent says which speaks, and whether it fits]
  chk -->|E29: the Council’s words ask for it| cw[Changed on them, or asked with them quoted]
  chk -->|E30: given as asking for this change| named[The words name what is new, or the statement is asked about]
  S -->|E31: an unknown key| no[Refused, naming where it belongs]
  S -->|E32: a placed statement was removed| gone[Dropped from the run and reported]
  S -->|E33: a Reconcile reaches a step of another call| over[Told to load the workflow that owns code]
  S -->|E34: a finding stays| known[Reported with the sentence to say, and not asked]
  S -->|E35: only the question is left| ends[The run ends, and the answer starts the workflow]
  S -->|E36: the run closes| reply[The finished text the reply pastes]
  S -->|E37: the changed code is compared| ar[The settled architecture statements, printed]
  S -->|E38: a fix is undone| own[Only what the fix changed is put back]
  S -->|E39: at each step| tree[The statements that differ from the commit]
  S -->|E40: started with since| since[Compared with that commit]
  S -->|E41: started with an answer| answered[The answer carried as a run]
  S -->|E42: findings left at ready| over[Held only when the review says stop]
  S -->|E43: a question still unanswered| again2[Brought up to date and reported]
  S -->|E44: a run is already open| other[It may be another session’s, so it is left alone]
  S -->|E45: the run is of a newer version| no
  S -->|E46: already carried and unchanged| no
  S -->|E47: the run closes, the change is not done| left2[Told what is left of the workflow]
  pl -->|E48: commits from elsewhere changed a statement| S
  S -->|E49: the answer was said before its question| no
  S -->|E50: a statement the edit may contradict is named by no entry| no
  S -->|E51: a code spec contradicted, and nothing settled| rest[Refused, with each settled statement not named]
  S -->|E52: a change against one statement and in line with another| own[Each marked for itself, and only the contradicted one asked about]
  S -->|E53: no run open, and one closed by its report| again[Its report printed again]
  S -->|E54: the judge’s findings| marked[Read from the row, each with its mark]
  S -->|E55: the review of the spec stopped| oh[The run is held and reports]
  S -->|E56: built and judged, with a verdict or a held statement left out| owed[Named, and no text for the reply yet]
  S -->|E57: only the report holds a question| through[The text opens with the edit carried through]
  S -->|E58: the verdicts stand| orc[Reviewed by the Oracle, which changes nothing]
  S -->|E59: the Oracle found something the change brought| orw[Sent back once, and kept only while all holds]
  S -->|E60: the review is over| cmt[The work committed]
  S -->|E61: more was changed than the step asks| no
  S -->|E62: no entry names a statement of the code spec beside the code| no
  S -->|E63: the run closes| whole[Its text is the whole hand-off]
  chk -->|E64: the same as a goal alone| pl
  pl -->|E65: a fault of form in what the run wrote| no
  S -->|E66: an earlier session wrote the statement| no
  pl -->|E67: a finding asks for a statement of its own| no
  S -->|E68: a write of a code-spec statement that waits| no
  chk -->|E69: a check fails after the spec was ready| no
  chk -->|E70: the goals are as committed| pl
```

- **E1** (derived) one run holds every feature an edit touches: `start` is refused with no feature, an unknown one, no changed code or test file, or a run already open, and `drop` ends the open run when it is given each of its features by name.
  <!-- ail sdd.from: carry -->
- **E2** (derived) `done` takes only the step the run is at, and `derive` takes only files the run saw change and statements that the project spec, its architecture, a code spec, or a named feature held at the start; a refused `report` prints what to do at the open step and the command that hands it back.
  <!-- ail sdd.from: carry -->
- **E3** (derived) the script runs the project’s verify or test script itself; a failure is old spec only when it names a statement the edit contradicts, and any other failure ends the run and goes to the Council.
  <!-- ail sdd.from: carry -->
- **E4** (derived) a contradicted settled statement that the Council’s words do not already answer is written by the script under Open questions with both outcomes, keep the edit or keep the statement and undo the edit, with a recommendation and why it is unsure; nothing is built from a spec that is not ready, and when the script alone says the asked spec is not, the run goes to the report with no readiness call.
  <!-- ail sdd.from: carry -->
- **E5** (derived) for a contradicted tentative statement the run asks once whether the level above allows the old behavior and the new, and `repair` decides from those answers whether it is replaced or asked.
  <!-- ail sdd.from: carry -->
- **E6** (derived) while a run is open, a create, update, or removal of a statement of its features that names no Council decision is refused at every step but place, ready, and answer, and there when the write would leave a statement anything but derived or touches one that waits on the Council; the refusal names the run, its step, and both ways out.
  <!-- ail sdd.from: carry -->
- **E7** (derived) with no run, a change of a tentative statement of a feature whose code changed since its spec is refused, naming `carry start`.
  <!-- ail sdd.from: carry -->
- **E8** (derived) place is done only when no settled or asked statement changed, each added or reworded statement is derived, or as settled as the Council’s words make it, each statement to be replaced reads otherwise or is removed, and as many were placed as were to be, a removed one apart.
  <!-- ail sdd.from: carry -->
- **E9** (derived) a change of the code before the run builds anything sends the run back to derive, naming the files, over the spec as it reads then; a run with nothing of the edit left goes on to what it already placed.
  <!-- ail sdd.from: carry -->
- **E10** (derived) a spec the readiness script fails, or whose review stopped with findings that count (E42), holds the run: nothing is built or judged, and the report says why.
  <!-- ail sdd.from: carry; sdd.why: cyber-sdd#443 F54: only findings that count hold a run -->
- **E11** (derived) each finding the edit brought and the judge is sure of is fixed; a fix that fails the project’s script, that the agent says changes behavior, or that is given up on is undone with every file it made or changed, keeping what was dirty or untracked before it and the records of what was judged; a fix that changed no file is refused, and a finding nothing is to change for is reported as not fixed, with why.
  <!-- ail sdd.from: carry; sdd.why: The Council’s answer Q151 O337 (project-spec R231). -->
- **E12** (derived) the run goes on past ready only with a standing readiness record, past build only when the script passes and a test cites each placed criterion, and past judge only with a new verdict row where the changed code has a code spec, and with a marked finding in it when the judge’s own row there reads strained.
  <!-- ail sdd.from: carry; sdd.why: The Council’s answer Q151 O337 (project-spec R231). -->
- **E13** (derived) before the first step that may change code, the script commits the edit as written, deletions among it, and no step that changes code is taken while it is uncommitted.
  <!-- ail sdd.from: carry -->
- **E14** (derived) readiness grades the statements asked about with the placed ones, and a settled statement of a code spec that is asked about holds the run.
  <!-- ail sdd.from: carry -->
- **E15** (derived) derive takes statements of the project spec, its architecture, and code specs as well as of the named features; a tentative statement of a code spec the level above does not settle is put in the report only, and stops no work.
  <!-- ail sdd.from: carry -->
- **E16** (derived) for one change that contradicts several statements, the Council is asked one question, about the highest settled one, and the rest wait; with none settled, the highest decides and the unsettled ones below follow it.
  <!-- ail sdd.from: carry -->
- **E17** (derived) a fix is judged once: a finding marked as rejecting it, or one it was for that the judge gives again, undoes what the fix changed, and any other finding of that judge is reported and undoes nothing.
  <!-- ail sdd.from: carry; sdd.why: The Council’s answer Q151 O337 (project-spec R231). -->
- **E18** (derived) the result of the project’s script is kept with the worktree it ran on and reused while that holds, and an instruction whose step runs it says the call may take long.
  <!-- ail sdd.from: carry -->
- **E19** (derived) a project script that is killed or names a missing command refuses the step, and is never read as a failing test, however much it prints.
  <!-- ail sdd.from: carry -->
- **E20** (derived) the commit takes a conventional message, and a refused commit refuses the step with what git and its hooks printed.
  <!-- ail sdd.from: carry -->
- **E21** (derived) a criterion placed counts as tested only by a test titled with its spec’s name and ID, or with the bare ID in a test file of the run or of the feature’s realization, and a code spec’s criterion only as its coverage check says.
  <!-- ail sdd.from: carry -->
- **E22** (derived) the run is one file under the worktree’s git folder, so any later process takes it up at its step.
  <!-- ail sdd.from: carry -->
- **E23** (derived) where the script still fails when the run ends, the report names each failure marked old spec and the statement it waits on, and where it fails before the first fix no fix is tried, since the run cannot tell a failure the fix causes from one that stood.
  <!-- ail sdd.from: carry -->
- **E24** (derived) no scan stops on a path that is no regular file or cannot be read; a changed code or test file that cannot be read is refused by name, and a write the system refuses, as a sandbox may under `.git`, is refused naming the path.
  <!-- ail sdd.from: carry -->
- **E55** (derived) a recorded review that says stop ends the step ready by itself, when the next command of the run is `next`, `done`, or `report`: its findings left hold the run, and the report gives them.
  <!-- ail sdd.from: E42 -->
- **E56** (derived) after the judge, the run asks for the verdict of each project criterion the edit touches, one it placed or one the code spec beside a changed file comes from, and for a Write of each statement held for a code spec, and goes on only when the record holds each verdict and it stands. A criterion the run placed must pass, or the answers say why it cannot, which the reply gives.
  <!-- ail sdd.from: carry; sdd.why: F74: a step of the run in place of a notice by the first report -->
- **E57** (derived) where the only questions are ones the report alone holds, the text for the reply opens by saying that the edit is carried through, that nothing was held back, and that the work did not wait for the questions.
  <!-- ail sdd.from: project-spec#R342; sdd.why: F74: no step can be left out any more -->
- **E58** (derived) the Oracle’s review is a step of the run that changes no file: its findings are handed back, each with a mark, sure, unsure, choice, older, or thin, and what the report gives already is left out. One marked older or choice goes to the reply only, and nothing is written for it. The step is refused while a spec, code, or test file differs from how it read when the review began. Where no Oracle can be started, the answers say why, and so does the reply.
  <!-- ail sdd.from: carry; sdd.why: A harness with no subagents could not end the run -->
- **E59** (derived) the Oracle’s findings on what the change brought go back once, as reconcile work, a thin one as the coverage mark of its criterion. The work is taken only when all that was proved still holds: the project’s script, a test citing each placed statement, the readiness of the specs, the judge’s rows that stood, and the verdicts. No settled statement changes for one. Work given up on, that would change what the edited code does, or whose spec review stopped, is undone, and the reply says so.
  <!-- ail sdd.from: carry -->
- **E60** (derived) the run’s work is committed by the agent before the report: the step names the files the run changed, with the edit and its feature’s spec, and no file that was changed otherwise. It ends when a commit holds them, or the answers say why there is none. The reply gives the commit, and names any file the commit holds beside them.
  <!-- ail sdd.from: carry -->
- **E61** (derived) once the change is built and judged, a step that changes no statement is refused while one reads otherwise than it did then, while no test cites a placed one, or while a spec it wrote has no standing readiness record, and the refusal says how to put it back.
  <!-- ail sdd.from: carry -->
- **E62** (derived) derive is refused while a changed file has a code spec of which no entry names a statement, as with an empty list: the refusal gives each of its statements, and the agent names the ones the edit contradicts or now does what they say, or says once for the code spec why it touches none, which the report gives as the agent’s word.
  <!-- ail sdd.from: carry -->
- **E63** (derived) the text for the reply is the whole hand-off: each statement the change added or reworded, with its state, what it replaced, and the edit’s commit, or that the spec gate did not run; each verdict, and whether the gate passes; what the reviews found; and the commit of the work. A criterion nothing traced to a check before the edit is said to be older, and is no reason the gate does not pass.
  <!-- ail sdd.from: carry -->
- **E64** (derived) a change that does what only a goal says is placed as a new criterion, since no test holds a goal; one that a criterion says too is not.
  <!-- ail sdd.from: carry -->
- **E65** (derived) where the only thing the readiness script finds is a fault of form in a statement the run wrote, such as no use case cited, ready is refused with it, and the run is not held.
  <!-- ail sdd.from: E42 -->
- **E66** (derived) when an earlier session wrote a criterion for the edit that is not committed and no entry of `derive` names it, a change given as one no statement holds is refused with that criterion, so it is named as the same or as contradicted, or is said once to be on another change.
  <!-- ail sdd.from: carry -->
- **E67** (derived) while a run is at ready, a statement is created only when it cites one the edit placed as its source, as one split off does: a finding is answered in what the edit placed, and a gap is reported.
  <!-- ail sdd.from: carry -->
- **E68** (derived) a statement of a code spec that waits on the Council is not reworded or removed while the run is open, on no one’s word: the command refuses it, and a step after the judge is refused until one changed by hand is put back.
  <!-- ail sdd.from: project-spec#R342 -->
- **E69** (derived) where a spec recorded ready fails only a check of the script since, such as an edge with no record entry, build and the steps after the judge are refused naming the check, and say that the recorded review stands and no Ready call is needed.
  <!-- ail sdd.from: project-spec#K14 -->
- **E70** (derived) the independent reader is not called for by an edit the open run carries that left the purpose, goals, and non-goals as they were committed.
  <!-- ail sdd.from: project-spec#K14 -->
