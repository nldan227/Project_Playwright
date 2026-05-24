Feature: Verify login

@activeAccount
Scenario: User can log into Railway with valid username and password
    When I click on "Login" tab
    And Enter login form with registered account
    Then Welcome message is displayed for registered user

Scenario: User can't login with blank "Username" textbox
    Given I navigate to Safe Railway page
    When I click on "Login" tab
    And Enter login form with email "", password "12345678"
    Then General message "There was a problem with your login and/or errors exist in your form." appears

@activeAccount
Scenario: User cannot log into Railway with invalid password 
    Given I navigate to Safe Railway page
    When I click on "Login" tab
    And Enter login form with registered email and password "1"
    Then General message "There was a problem with your login and/or errors exist in your form." appears

@notActiveAccount
Scenario: User can't login with an account hasn't been activated
    When I click on "Login" tab
    And Enter login form with registered account
    Then General message "Invalid username or password. Please try again." appears

Scenario: User can reset password
    Given I navigate to Safe Railway page
    When I click on "Login" tab
    And I click on "Forgot Password page" hyperlink 
    And Enter email "abc@gmail.com" 
