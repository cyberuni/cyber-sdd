Feature: Migrate skill scenario
  Scenario: Council invokes migrate
    Given a v1 project
    When the Council runs migrate-sdd
    Then the project lands on v2