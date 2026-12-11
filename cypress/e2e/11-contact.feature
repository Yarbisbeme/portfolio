Feature: Writing to me is always one step away
  As someone who wants to get in touch
  I want to copy the email address
  So that I can write even without a mail app set up

  Scenario: I can copy the email address from the coda
    Given I open the portfolio in "es"
    When I copy the email address from the coda
    Then the clipboard holds the email address
    And the page announces "Correo copiado"
