import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from '../fixture/fixtures';

const { When, Then } = createBdd(test);

When('Book a ticket', async ({ bookingPage, generalPage }) => {
    await generalPage.clickMenuItem('Book ticket');
    await bookingPage.selectFirstAvailableDepartDate();
    await bookingPage.selectDepartStation('Sài Gòn');
    await bookingPage.selectArriveStation('Nha Trang');
    await bookingPage.selectSeatType('Soft bed with air conditioner');
    await bookingPage.selectTicketAmount('1');
    await bookingPage.clickBookTicketButton();
});

When('Select a "Depart date" from the list', async ({ bookingPage }) => {
    await bookingPage.selectFirstAvailableDepartDate();
});

When('Select {string} for "Depart from" and {string} for "Arrive at"', async ({ bookingPage, ticketData }, depart: string, arrive: string) => {
    await bookingPage.selectDepartStation(depart);
    await bookingPage.selectArriveStation(arrive);
    ticketData.departStation = depart;
    ticketData.arriveStation = arrive;
});

When('Select {string} for "Seat type"', async ({ bookingPage, ticketData }, seatType: string) => {
    await bookingPage.selectSeatType(seatType);
    ticketData.seatType = seatType;
});

When('Select {string} for "Ticket amount"', async ({ bookingPage, ticketData }, amount: string) => {
    await bookingPage.selectTicketAmount(amount);
    ticketData.amount = amount;
});

When('Click on "Book ticket" button', async ({ bookingPage }) => {
    await bookingPage.clickBookTicketButton();
});

When('Click on "book ticket" link of the route from {string} to {string}', async ({ bookingPage }, departFrom: string, arriveTo: string) => {
    await bookingPage.clickTimetableBookTicketLink(departFrom, arriveTo);
});

When('Click on "Cancel" button of the first ticket', async ({ bookingPage }) => {
    bookingPage.getPage().once('dialog', dialog => dialog.accept());
    await bookingPage.cancelFirstTicket();
});

When('Click on "OK" button on confirmation message "Are you sure?"', async () => {
    // Dialog already accepted in the previous step
});

Then('Ticket is booked successfully and information is displayed correctly', async ({ bookingPage, ticketData }) => {
    await expect(bookingPage.successMessage).toContainText('Ticket booked successfully!');
    const info = await bookingPage.getBookedTicketInfo();
    expect(info.departStation.trim()).toBe(ticketData.departStation);
    expect(info.arriveStation.trim()).toBe(ticketData.arriveStation);
    expect(info.seatType.trim()).toBe(ticketData.seatType);
    expect(info.amount.trim()).toBe(ticketData.amount);
    expect(Number(info.totalPrice)).toBeGreaterThan(0);
});

Then('"Book ticket" page is loaded with {string} for "Depart from" and {string} for "Arrive at"', async ({ bookingPage }, expectedDepart: string, expectedArrive: string) => {
    const depart = await bookingPage.getSelectedDepartStation();
    const arrive = await bookingPage.getSelectedArriveStation();
    expect(depart).toContain(expectedDepart);
    expect(arrive).toContain(expectedArrive);
});

Then('The canceled ticket is disappeared', async ({ bookingPage }) => {
    await expect(bookingPage.cancelBtn).toHaveCount(0);
});
