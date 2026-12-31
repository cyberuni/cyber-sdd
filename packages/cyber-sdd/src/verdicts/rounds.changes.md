# Changes

The record of the statements of `rounds.spec.md`.

## A1

From the caller of the commands.

Updated through the command: text.

## UC1

From the skill's step before a round.

cyber-sdd#445: the closing read and the limit are new.

## UC2

From the skill's step after a round.

cyber-sdd#413: labeled findings and the sorting.

cyber-sdd#445: the answer that the text stands is recorded too (E15).

cyber-sdd#445: the labels are the judge's, and the sort is gone.

## UC3

From `record ready`.

cyber-sdd#492 Q9 (Council 2026-12-31): an acceptance may have no findings left.

## E1

From cyber-sdd#280.

Updated through the command: text.

## E2

From cyber-sdd#280.

The findings are kept so that a session that resumes a stopped review can give them to the Council. Updated through the command: text.

cyber-sdd#413: a finding may carry its label, and a rethink carries how the earlier findings were sorted.

cyber-sdd#445: each finding has a label, a rethink can be the second, and a closing read has its own cell.

cyber-sdd#445: see E13.

cyber-sdd#492 Q5: the rethinks after the Council's answers are counted apart from those before, and the row has no other place that tells them apart.

cyber-sdd#492, from the final review: the failed rounds of the counts that ended were shown nowhere. A released version refuses a column it does not know, so the total is in a cell it keeps; the `Limit` and `Findings` cells it would misread.

cyber-sdd#492, from the cold judges of b60a731e: an inside or wording finding a later reading of the same text leaves to act on is marked in `Left`, since its number in `Findings` can no longer say that its own reading was no closing read.

## E3

From cyber-sdd#280.

## E4

The wording is in cyber-sdd#445 (issuecomment-8140872145). Asked on 2026-12-27 "Do you approve all 15 rule texts in the paper, with one final reread after the sixth failed round?", the Council answered "ok". On the number of rounds the Council said on 2026-12-27 "Changed my mind. q211 go with 6 rounds. with 2 rethinks in between", and before that "Also allow user to override it through customization." From cyber-sdd#280, resting on cyber-sdd#314 Q29 O41. The limit is this piece's own now (E17), so only when the first rethink is due is shared with `revisions.spec.md` E6.

## E5

The wording is in cyber-sdd#445 (issuecomment-8140872145). Asked on 2026-12-27 "Do you approve all 15 rule texts in the paper, with one final reread after the sixth failed round?", the Council answered "ok". On the number of rounds the Council said on 2026-12-27 "Changed my mind. q211 go with 6 rounds. with 2 rethinks in between", and before that "Also allow user to override it through customization." It replaces the stop after four rounds, from cyber-sdd#280. On 2026-12-31 the Council said "q4 q5 q6 q9 ok." to the proposals of cyber-sdd#492, in the coordinator's session, relayed to the writer. Q5 proposed that after the Council answers a stopped review, failing closing reads get a rethink after every second failure, and go back to the Council at four, or at the specReviewRounds setting when smaller.

## E6

From cyber-sdd#280.

Updated through the command: text.

cyber-sdd#445: a closing read that fails is a failed round of the count it belongs to (parent R345).

cyber-sdd#445, from the cold judge of the spec: nothing said whether the Council may start a new count before the review stops. It may, since the direction is its to change at any time.

cyber-sdd#445, from the second round of the cold judge: the statement gave no condition, and the script refuses the entry when nothing is left to answer, since a passed review has no count to start over.

cyber-sdd#492 design (2026-12-30): the new count moved to E23, which takes it in any open review (review D8).

cyber-sdd#492 Q4 (parent R345, Council 2026-12-31): a passed count that called for no edit ends at the first round over changed text.

cyber-sdd#492 Q4: before any such change the next reading is still one of the same count.

cyber-sdd#492, from the final review: another round over unchanged text, or the pass after an inside finding became an open question, ended a count while an edit or the Council's answer was still due. Also: the failures of closed counts vanished, though the Council was told that their total still shows.

cyber-sdd#492, from the cold judges of b60a731e: a question that closed dropped a finding whose edit nobody made; a question naming the statement of a finding fixed long before held the count open; and replacing the number of the last round took the closing-read status from the next one.

## E7

From cyber-sdd#280.

cyber-sdd#445: only what is to answer holds a spec back.

## E8

From cyber-sdd#280.

cyber-sdd#445: an acceptance no longer lets through a last fix that nobody read (parent R345).

cyber-sdd#445, from the cold judge of the spec: an acceptance after a failed round let a rewrite through that no judge had read (parent R345). The questions an acceptance names are written after the last reading, so an edit there is let through.

cyber-sdd#492 Q9 (parent R310, Council 2026-12-31): an acceptance after a stop needs nothing left and no reader run.

cyber-sdd#492 review of 2026-12-31: states when a review stops and when a count ends, so the statement gives one result.

cyber-sdd#492, from the final review: text put under Open questions that no judge read could be accepted. Also: the refusal sent the agent to a read that started a new count, in which the acceptance was then refused.

cyber-sdd#492, from the cold judges of b60a731e: a spec nobody edited was refused where git writes other line ends, or no longer has the text that was read.

## E9

From R309: a round over an empty change would read as a pass.

cyber-sdd#445: an answer that the text stands needs no edit, and the Council's answers are read in any case (parent R345).

## E10

Created through the command (induced), from project-spec#K14.

## E12

cyber-sdd#413: the judge of the next round looks for an outcome moved out by mistake.

## E13

cyber-sdd#413: the Council at the stop sees which findings are about outcomes.

cyber-sdd#445: the judge labels each finding (parent R343), and what waits for the Council fails no round (parent R309).

cyber-sdd#445: a round recorded after the one that asked dropped the question, so a review could pass or stop without naming it. The Council, 2026-12-28 (Q204): "if I don't reply, it will continue to work until it stops, and the final report will be presented to me again with the same finding included." The finding is in no count, so a new count still starts with none (E5).

cyber-sdd#445, from the cold judge of the spec: a wording note under the same question pushed the case out, and nothing said what a question kept open does (parent K14).

cyber-sdd#445, from the second round of the cold judge: the rule was a list of exceptions, and left out a case returned again under a question the Council kept open. It goes by the question's own state now.

cyber-sdd#445, from the third round of the cold judge: when a finding that already waits leaves, and that a question which only confirms an assumed statement holds none.

cyber-sdd#492, from the cold judges of b60a731e: `waiting` says which questions hold something still to act on, and not each one that names a statement of the count.

## E14

Created through the command (derived), from E3.

## E15

From cyber-sdd#445: when the right answer is that the text stands, nothing changes and no reading could follow, so the recorded answer ends it. A contested finding is the Council's to rule on (parent R274), so the script asks where it did.

cyber-sdd#445, from the cold judge of the tests: a test covered the refusal after a stop, and no statement said it.

cyber-sdd#445: that read leaves the agent its own findings, so it may answer one of them this way.

cyber-sdd#492 Q5: at the last failure those reads may have, all that is left is the Council's (parent R345), so the agent rules on none of it.

Updated through the command: text.

## E16

From cyber-sdd#445.

cyber-sdd#445, from the cold judge of the spec: parent R345 narrows the reads after the first one of the answers, and this statement did not.

cyber-sdd#445: drawing the path of a finding showed that a read of the Council's answers which left both a case of the agent's and one of the Council's gave all of it to the Council, though parent R345 has it answered as R343 says.

cyber-sdd#492 Q4 and Q5 (parent R345, Council 2026-12-31): no closing read after a count that ends, and the reads of the answers are bounded.

Updated through the command: text.

## E17

From cyber-sdd#445. Options for a command run outside the project: the setting of the folder it runs in, or of the repository that holds the spec. The second, as the round's text is kept there (E14): the review is the same one wherever the command runs.

## E18

From cyber-sdd#445. Options: start such a review over, or go on with it. Go on: its rounds were read by a judge, and a label an agent gave them afterwards would not be the judge's (parent R343).

cyber-sdd#445, from the cold judge of the spec: one builder could take later findings without a label.

## E19

cyber-sdd#474: the row kept the statement only somewhere in the text of a finding, so no script could tell which statement a finding is on. Options: a flag of its own beside each finding, which many findings in one call would have to pair by order; the label cell; or a fixed place at the start of the text, as the ID of a question already has (E13). The last, since the row keeps its form and a finding stays one value. A check such as C4 is no statement ID.

Updated through the command: text.

## E20

cyber-sdd#474, from the paid runs of 2026-12-28 on the released text: one read the first round as a closing read, since `rounds` said only that a closing read was due, and so did not ask about two settled inside statements; one named a waiting question with no recommendation, since `rounds` gave its ID and the run did not open the spec; one gave the Council all that a closing read of its answers left, since the limit was spent. The row and the spec decide each of these, so the script says it.

cyber-sdd#474, from a cold review of the change: `todo` numbered what waits after the answers of the Council from 1 and not by its place in `left`, dropped a finding on a use case, and told the agent to make exact a statement it had removed.

cyber-sdd#492, from the cold judges of b60a731e: an `owed` finding is still to act on after a closing read.

## E22

cyber-sdd#492 F8: the script says whether the reader is called for, so no agent judges it.

cyber-sdd#492 Q6 (Council 2026-12-31): the reply says what a run reads, so a later run can be kept to the changed items.

cyber-sdd#492, from the final review: a reader told only the new words of a narrowed non-goal is not pointed at what the old ones excluded.

## E23

cyber-sdd#492 design (2026-12-30), review D8: the script refused a change of direction after the Council's answers and after a passed review that was then edited, though no settled statement does.
