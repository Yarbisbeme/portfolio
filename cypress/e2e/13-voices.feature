Feature: Every part of the page speaks with the same two voices
  As a recruiter
  I want colour, notes and links to follow one rule
  So that Build and Verify read the same everywhere

  Background:
    Given I open the portfolio in "es"

  Scenario Outline: Each stack column uses the colour of its voice
    Then the stack column "<column>" sounds in the "<voice>" voice

    Examples:
      | column  | voice  |
      | build   | wine   |
      | data    | wine   |
      | verify  | verify |
      | observe | verify |

  Scenario: The stack says where each tool was used
    Then the stack says "WebdriverIO" was used in "tmm"
    And the stack says "Playwright" was used in "ybank,eikon"
    And the stack says "SQL Server (T-SQL)" was used in "eikon,los-hidalgos"

  Scenario: The tuning staff is readable on a desktop screen
    Then every note head of the tuning staff is at least 8 pixels tall

  Scenario: Arriving through a link to a section shows it already drawn
    Given I open the portfolio in "es" at the section "trabajo"
    Then the double bar of "trabajo" is fully drawn
