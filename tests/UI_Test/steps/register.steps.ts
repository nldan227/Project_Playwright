import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from '../fixture/fixtures';
import * as StringUtils from "../../utils/StringUtils";
import { RegisterPage } from '../pages';

const {Given, When, Then} = createBdd(test);

When('Enter register form with email {string}, password {string}, confirmPwd {string}, pid {string}' , async({registerPage }, email, pwd, cfPwd, pid) => {
    
    const emailAddr = email === 'generated' ? StringUtils.generateEmailAddress(): email
    const pidValue = pid === 'generated' ? StringUtils.generateRandomNumeric(8): pid
    await registerPage.fillRegisterForm(emailAddr, pwd, cfPwd, pidValue);
})


When('Click on Register button', async({registerPage}) => {
    await registerPage.submitForm();
})

Then('Message {string} appears.', async ({ registerPage }, message) => {
    const actualText = await registerPage.getTextHeading();
    expect(actualText).toBe(message);
})

Then('General message {string} appears', async({registerPage}, message) => {
    await registerPage.verifyGenralMsg(message);
})

Then('Error message {string} displays next to {string} field', async({registerPage}, message, field) => {
   await registerPage.verifyMsgErrorByField(field, message);
})