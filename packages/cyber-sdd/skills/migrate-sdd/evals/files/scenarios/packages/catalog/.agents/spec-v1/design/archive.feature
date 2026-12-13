Feature: Archive (code scenario)
  Scenario: Merged branches go under old
    Given merged branches
    When archive runs
    Then they live under old/