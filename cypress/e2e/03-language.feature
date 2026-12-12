Feature: Bilingual portfolio
  Scenario: Switching language keeps the reading focus
    Given I open the portfolio in "es" with the focus "qa"
    When I switch the language
    Then I am on the "en" version with the focus "qa"
    And the headline reads "I build the system."

  Scenario: Spanish headline
    Given I open the portfolio in "es"
    Then the headline reads "Construyo el sistema."

  Scenario: The Spanish version names its sections in Spanish
    Given I open the portfolio in "es"
    Then the navigation link to the automation page reads "Automatización"
    And the page does not show "Data & APIs"
    And the page does not show "Automate & Observe"

  Scenario: Search engines get a sitemap with both languages
    When I request "/sitemap.xml"
    Then the response lists "/es/" and "/en/"
