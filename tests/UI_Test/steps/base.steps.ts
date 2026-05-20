import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from '../fixture/fixtures';

const {Given, When, Then} = createBdd(test);


Given("I navigate to Safe Railway page", async ({ generalPage }) => {
    await generalPage.goto("/");
});


When('I click on {string} tab', async({generalPage}, menuItem) => {

    await generalPage.clickMenuItem(menuItem);

})



