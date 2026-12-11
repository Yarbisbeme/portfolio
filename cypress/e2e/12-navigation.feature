Feature: The header goes with me and every project leads somewhere
  As a recruiter reading the whole score
  I want the navigation always at hand and short
  So that I can jump between sections without scrolling back up

  Background:
    Given I open the portfolio in "es"

  Scenario: The header stays at the top while I scroll
    Given I am on a desktop screen
    When I scroll 1000 pixels down
    Then the header is still at the top of the screen

  Scenario: The header keeps four sections and puts the other pages under Extras
    Given I am on a desktop screen
    Then the header offers the sections "Trabajo,Cómo trabajo,Sobre mí,Contacto"
    When I open the extras
    Then the extras lead to the pages "automation,dev,wrapped"

  Scenario: The focus is chosen in one place only
    Given I am on a desktop screen
    Then the header has no focus selector of its own

  Scenario: On a phone each project reads in full without tapping
    Given I am on a phone screen
    Then every project summary reads in full
    And the page does not show "Ver más"

  Scenario: Project links that leave the site open safely
    Then every project link that leaves the site opens safely
