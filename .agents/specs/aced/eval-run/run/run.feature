@frozen
Feature: run — score the current config against its frozen .feature suite
  Unit suite for the run skill: resolve the frozen .feature suite and its eval.md, judge every
  scenario, and report. Scoring a single case is aced-case-judge's contract; diff and roll-up are
  compare/report. Cross-capability e2e scenarios live in ../../workflows/.

  # ---- Triggering ----

  Scenario: a request to score a config against its suite triggers run
    Given the user asks to run the evals for an agent configuration
    When ACED routes the request
    Then run handles it

  Scenario: a request to diff two versions defers to compare
    Given the user asks to compare two versions of a configuration
    When ACED routes the request
    Then run does not handle it and compare does

  Scenario: a request for a project-wide health summary defers to report
    Given the user asks for the eval health across all suites
    When ACED routes the request
    Then run does not handle it and report does

  Scenario: a request to add a case defers to add
    Given the user asks to add a case for a failure they just saw
    When ACED routes the request
    Then run does not handle it and add does

  # ---- Resolving the suite ----

  Scenario: a single suite is selected automatically
    Given exactly one eval suite exists and the user names no target
    When run resolves the suite
    Then it selects that suite without asking

  Scenario: a named target resolves to its suite
    Given the user names a target configuration
    When run resolves the suite
    Then it selects the eval suite belonging to that target

  Scenario: several suites prompt the user to choose
    Given more than one eval suite exists and the user names no target
    When run resolves the suite
    Then it asks the user which suite to run

  Scenario: no suite reports that none is initialized
    Given no eval suite exists for the request
    When run resolves the suite
    Then it reports that no eval suite is initialized and does not run

  # ---- Running the cases ----

  Scenario: the full target config is read before judging
    Given a resolved suite and its target configuration
    When run prepares the evaluation
    Then it reads the target configuration in full before any case is judged

  Scenario: every scenario runs in a stable order
    Given a frozen .feature of several scenarios
    When run executes the suite
    Then it judges every scenario in .feature order

  Scenario: layers absent from the suite config are skipped
    Given an eval.md whose layers omit a layer
    When run executes a scenario tagged with that layer
    Then it skips that layer for the scenario

  Scenario: an untagged scenario is treated as a behavior scenario
    Given a scenario with no layer tag
    When run determines its layer
    Then it treats the scenario as a behavior scenario

  Scenario: the judge receives the scenario location, not its body
    Given a resolved suite and a scenario to score
    When run invokes the case judge
    Then it passes the .feature path and the scenario name and never the steps, the Then, or the rubric

  Scenario: a scenario's own inline pass bar overrides the default
    Given a scenario declaring its own inline pass bar and an eval.md default pass bar
    When run scores that scenario
    Then it judges against the scenario's own inline pass bar rather than the eval.md default

  Scenario: a trigger outline is judged once per Examples row
    Given a trigger Scenario Outline with several Examples rows
    When run executes that scenario
    Then it invokes the judge once for each Examples row

  Scenario: the trigger layer is scored over its configured run count
    Given an eval.md whose trigger run policy sets more than one run
    When run executes a trigger scenario
    Then it judges the scenario over that many runs rather than once

  Scenario: a behavior scenario is judged once unless the caller sets a run count
    Given a behavior scenario and no caller-set run count
    When run executes that scenario
    Then it judges the scenario once rather than over the trigger run count

  Scenario: a failing scenario does not stop the run
    Given a frozen .feature where an early scenario fails
    When run executes the suite
    Then it judges all remaining scenarios before reporting

  Scenario: a failed case is not re-scored under another model
    Given a scenario the case judge failed
    When run collects that verdict
    Then it records the fail as the case's verdict
    And it dispatches no further judge for that case under another or stronger model

  # ---- Reporting the outcome ----

  Scenario: the report states pass rate and per-layer breakdown
    Given a completed run
    When run reports the outcome
    Then it states the overall pass rate and the per-layer pass rate

  Scenario: totals are reported against their own maximum, not as comparable raw numbers
    Given scenarios whose maxima differ
    When run reports the outcome
    Then it reports each total against its own maximum rather than averaging the raw totals into one number

  Scenario: failing cases are listed worst-first
    Given a completed run with at least one failing case
    When run reports the outcome
    Then it lists the failing cases ordered worst-first

  # ---- Recording what was evaluated and persisting the run ----

  Scenario: the results record names every file that was read to judge the subject
    Given a target configuration that loads one reference file
    And a completed run over that target's frozen suite
    When run writes the results record
    Then the record carries an evaluated entry for that configuration, for the reference file it loads, for the target's eval.md, and for the frozen .feature

  Scenario: each evaluated file is recorded with the content hash of what was read
    Given a completed run whose files were read from the working tree
    When run writes the results record
    Then each evaluated file entry carries the file's repository path and the SHA-256 hash of the content that was read

  Scenario: a file the run did not read is absent from the evaluated set
    Given a file sitting beside the target configuration that the configuration does not load
    And a completed run over that target's frozen suite
    When run writes the results record
    Then the record carries no evaluated entry for that file

  Scenario: the evaluated set records content hashes rather than file timestamps
    Given a completed run over a target's frozen suite
    When run writes the results record
    Then each evaluated entry carries a content hash and carries no modification time

  Scenario: a subject that loads no additional files still records the files that were read
    Given a target configuration that loads no reference or asset files
    And a completed run over that target's frozen suite
    When run writes the results record
    Then the record still carries an evaluated entry for that configuration, for the target's eval.md, and for the frozen .feature

  Scenario: a directory the run expanded is recorded alongside the files it yielded
    Given a target configuration that loads every file under a references directory holding two files
    And a completed run that listed that directory to find those files
    When run writes the results record
    Then the record carries an evaluated entry for that directory whose hash covers the names of the entries the listing returned
    And an evaluated entry for each file that listing yielded, each carrying the content hash of what was read

  Scenario: the run is persisted as a timestamped record
    Given a completed run
    When run finishes
    Then it writes a timestamped results record under the shared aced results directory

  Scenario: run records for a target are kept under the shared aced results directory
    Given completed runs for more than one target
    When run persists each record
    Then each timestamped record is written under the shared aced results directory, keyed by its target

  # ---- Recording the model that scored the run ----

  Scenario: the results record names the model the run judged under
    Given a completed run over a target's frozen suite
    When run writes the results record
    Then the record carries the model the case judge was dispatched under

  Scenario: a declared judge model the run honored is the model it records
    Given an eval.md declaring a judge model and a run that dispatched the judge under it
    When run writes the results record
    Then the recorded scoring model is the declared one

  Scenario: a run that dispatched under a model other than the declared one records the one it dispatched under
    Given an eval.md declaring one judge model and a run that dispatched the judge under a different one
    When run writes the results record
    Then the recorded scoring model is the one it dispatched under rather than the one declared

  Scenario: a run that cannot name the model it dispatched under records unknown
    Given an eval.md that declares no judge model
    And a harness-chosen dispatch whose model the run cannot name
    When run writes the results record
    Then the record carries the scoring model as unknown rather than omitting it

  Scenario: a run that can name its dispatch model records it even where the eval.md declares none
    Given an eval.md that declares no judge model
    And a run dispatched under a model the caller named
    When run writes the results record
    Then the record carries the model it dispatched under rather than unknown

  Scenario: the scoring model is recorded as a property of the run, not as an evaluated input
    Given a completed run over a target's frozen suite
    When run writes the results record
    Then the scoring model appears in no evaluated entry

  Scenario: each record carries the model that scored that run
    Given two completed runs for one target dispatched under different judge models
    When run writes each results record
    Then each record carries the model that scored it rather than one model shared across the target's records

  Scenario: a declared judge model the run could not dispatch under is reported as refused
    Given an eval.md declaring a judge model the harness offers no route to
    And a run that dispatched the judge under a different model
    When run reports the outcome
    Then the report names the declared judge model and the model that ran
    And the recorded scoring model is the model that ran

  Scenario: a judge model of another family is dispatched as declared
    Given an eval.md declaring a judge model from a family other than the session's
    And a harness that offers a route to that model
    When run dispatches the case judge
    Then the case judge runs under the declared model
    And the recorded scoring model is the declared one

  # ---- Recording the model that simulated the run ----

  Scenario: the results record names the model the case judge simulated under
    Given a completed run that named a simulating model to the case judge
    When run writes the results record
    Then the record carries that model as the simulating model beside the scoring model

  Scenario: a declared simulation model is the one named to the judge
    Given an eval.md declaring a simulation model
    When run invokes the case judge
    Then it names the declared simulation model as the model to simulate under

  Scenario: a simulating model the run cannot name is recorded as unknown
    Given an eval.md that declares no simulation model
    And a run that cannot name the model it runs under
    When run writes the results record
    Then the record carries the simulating model as unknown rather than omitting it

  Scenario: a refused simulating model leaves its cases unmeasured and is reported
    Given a case judge that reports a blocker because it cannot dispatch under the simulating model it was named
    When run reports the outcome
    Then those cases are reported as unmeasured rather than as passes or failures
    And the report names the refused simulating model
    And no case is re-run under another model

  # ---- The family check ----

  Scenario: one family simulating and scoring is warned about and recorded
    Given a completed run whose simulating and scoring models come from one vendor family
    When run reports the outcome and writes the results record
    Then the report prints a warning that one family graded its own work
    And the record carries the family check as same together with that warning
    And no score or verdict changes because of the warning

  Scenario: models from different families carry no same-family warning
    Given a completed run whose simulating and scoring models come from different vendor families
    When run reports the outcome and writes the results record
    Then the report prints no same-family warning
    And the record carries the family check as different

  Scenario: a family check the run cannot settle is recorded as unknown and said
    Given a completed run whose simulating model is recorded as unknown
    When run reports the outcome and writes the results record
    Then the report says it cannot tell whether one family graded its own work
    And the record carries the family check as unknown rather than same or different

  # ---- Guiding the next step ----

  Scenario: an all-passing run points to widening coverage
    Given a run in which every case passes
    When run reports the outcome
    Then it suggests running add to expand edge-case coverage
