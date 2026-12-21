@frozen
Feature: Architect look-back — repeated patches to structural proposals
  Unit suite for the Architect's cadenced look-back. Hotspot measurement, cause assessment,
  class-level proposals with before/after diagrams, and human keep-or-cut only — never a per-spec
  gate check, never an automatic tree rewrite. Cross-capability e2e outcomes live in ../workflows/.

  # ── Measurement — find-patch-hotspots ──

  Scenario: areas that repeatedly received patches are reported as hotspots
    Given a repository window in which one area was touched by at least the min-commits distinct commits
    When find-patch-hotspots measures that window
    Then that area appears in the hotspot list with its commit count

  Scenario: a single large commit is not a hotspot
    Given a repository window whose only change is one commit touching many files in one area
    When find-patch-hotspots measures that window
    Then that area is not reported as a hotspot

  Scenario: an empty window reports no hotspots
    Given a repository window that contains no commits
    When find-patch-hotspots measures that window
    Then it reports an empty window and emits no hotspot

  Scenario: an area under the min-commits floor is not a hotspot
    Given an area touched by fewer distinct commits than the min-commits floor
    When find-patch-hotspots measures that window
    Then that area is absent from the hotspot list

  Scenario: the look-back window defaults to seven days and is configurable
    Given a look-back pass with no window override
    When architect-lookback starts
    Then it measures a seven-day window
    And a caller-supplied window overrides the default

  # ── Cause assessment and proposals ──

  Scenario: a hotspot with a structural cause yields a class-level proposal
    Given a hotspot whose repeated patches share a deeper architectural cause
    When the Architect look-back assesses it
    Then it proposes a structural improvement that prevents the class of problems, not only the latest instance

  Scenario: a hotspot without a structural cause yields no proposal
    Given a hotspot whose repeated patches are coincidental or expected churn
    When the Architect look-back assesses it
    Then it records no-structural-cause and emits no proposal for that hotspot

  Scenario: each structural proposal includes a before-vs-after SVG
    Given a structural proposal from the look-back
    When the proposal is presented
    Then it includes a before-vs-after SVG architecture diagram with a big picture and few words

  # ── Human keep-or-cut — nothing automatic ──

  Scenario: an accepted proposal is handed to start-mission rather than applied in place
    Given a structural proposal the human accepts
    When the look-back handles the decision
    Then it hands the proposal to start-mission or a new CR
    And it does not edit production code or a frozen suite itself

  Scenario: a cut proposal changes nothing on disk
    Given a structural proposal the human cuts
    When the look-back handles the decision
    Then no production file, spec, or suite is modified

  Scenario: an accepted structural concern in another domain spawns a new spec
    Given an accepted proposal whose structural problem sits in another domain
    When the look-back hands it off
    Then the hand-off targets a new spec rather than a marker in an unrelated spec being built

  # ── Boundaries ──

  Scenario: a request to act as the per-spec gate structural check is declined
    Given a request to run the look-back as the per-spec gate Architect check
    When architect-lookback is invoked
    Then it declines and renders no per-spec gate verdict

  Scenario: scope and testability concerns are routed out, not decided here
    Given a look-back finding that is a scope or testability concern rather than a structural one
    When the Architect look-back classifies it
    Then it does not decide the Oracle or Builder question and routes it out

  Scenario: the look-back does not schedule itself inside the plugin
    Given the architect-lookback skill as shipped
    When it is inspected for a scheduler
    Then it contains no in-plugin cron or daemon
    And weekly cadence is documented as harness-owned invocation
