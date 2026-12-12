Feature: YBank has a case study that shows the real product
  As a recruiter who wants to see real work
  I want one project told end to end, with the app as it is
  So that I can judge decisions and testing, not only a list of tools

  Scenario: The case study opens from Work
    Given I open the portfolio in "es"
    Then the work image of "ybank" is a real screenshot
    When I follow the case study link of "ybank"
    Then I am on the "ybank" case study
    And every screenshot of the case has a description
    And every link that leaves the case opens safely

  Scenario: The case study says how the app is tested
    Given I open the ybank page in "en"
    Then the case explains how it is tested with "Vitest,SQL tests,Playwright,Allure"

  Scenario: The career appears once in About
    Given I open the portfolio in "es"
    And I am on a desktop screen
    Then each role in the career appears once on screen
