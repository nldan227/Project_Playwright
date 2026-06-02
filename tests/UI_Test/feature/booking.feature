Feature: Verify Booking

@activeAccount
Scenario: User can book 1 ticket at a time
    Given I navigate to Safe Railway page
    When I click on "Login" tab
    And Enter login form with registered account
    And I click on "Book ticket" tab
    And Select a "Depart date" from the list
    And Select "Sài Gòn" for "Depart from" and "Nha Trang" for "Arrive at"
    And Select "Soft bed with air conditioner" for "Seat type"
    And Select "1" for "Ticket amount"
    And Click on "Book ticket" button
    Then Ticket is booked successfully and information is displayed correctly

@activeAccount
Scenario: User can open "Book ticket" page by clicking on "Book ticket" link in "Train timetable" page
    Given I navigate to Safe Railway page
    When I click on "Login" tab
    And Enter login form with registered account
    And I click on "Timetable" tab
    And Click on "book ticket" link of the route from "Huế" to "Sài Gòn"
    Then "Book ticket" page is loaded with "Huế" for "Depart from" and "Sài Gòn" for "Arrive at"

@activeAccount
Scenario: User can cancel a ticket
    Given I navigate to Safe Railway page
    When I click on "Login" tab
    And Enter login form with registered account
    And Book a ticket
    And I click on "My ticket" tab
    And Click on "Cancel" button of the first ticket
    And Click on "OK" button on confirmation message "Are you sure?"
    Then The canceled ticket is disappeared
