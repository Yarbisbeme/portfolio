Feature: Developer Wrapped 2026
  As a visitor
  I want to flip through Yarbis's year as a set of stories
  So that I get the highlights in a format I already know

  Scenario: The story opens on its first screen with every control reachable
    Given I open the wrapped in "es"
    Then I see screen 1 of 10
    And the story controls are labelled

  Scenario: Moving through the story with buttons and keyboard
    Given I open the wrapped in "es"
    When I pause the story
    And I go to the next screen of the story
    Then I see screen 2 of 10
    When I press the "ArrowRight" key
    Then I see screen 3 of 10
    When I press the "ArrowLeft" key
    Then I see screen 2 of 10

  Scenario: A paused story stays where it is
    Given I open the wrapped in "es"
    When I pause the story
    And I wait 8 seconds
    Then I see screen 1 of 10

  Scenario: The last screen leads back to the portfolio
    Given I open the wrapped in "es"
    When I pause the story
    And I go to the last screen of the story
    Then I see screen 10 of 10
    And the story offers a way back to the portfolio

  Scenario Outline: The wrapped is accessible
    Given I open the wrapped in "<lang>"
    Then the page has no serious accessibility violations

    Examples:
      | lang |
      | es   |
      | en   |
