Feature: Verify Register

Background: Navigate to Safe Railway page
    Given I navigate to Safe Railway page

Scenario Outline: User can create new account
    When I click on "Register" tab
    And Enter register form with email "generated", password "12345678", confirmPwd "12345678", pid "generated"    
    And Click on Register button
    Then Message "Thank you for registering your account" appears.

Scenario: User can't create account with "Confirm password" is not the same with "Password"
    When I click on "Register" tab
    And Enter register form with email "generated", password "12345678", confirmPwd "WrongPass", pid "generated"    
    And Click on Register button
    Then General message "There're errors in the form. Please correct the errors and try again." appears 
    And Error message "The two passwords do not match" displays next to "confirm-password" field

Scenario: User can't create account while password and PID fields are empty
    When I click on "Register" tab
    And Enter register form with email "generated", password " ", confirmPwd "12345678", pid " "    
    And Click on Register button
    Then General message "There're errors in the form. Please correct the errors and try again." appears
    And Error message "Invalid password length." displays next to "password" field
    And Error message "Invalid ID length." displays next to "pid-number" field





