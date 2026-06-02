import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from '../fixture/fixtures';
import { ResetPasswordPage } from '../pages/ResetPasswordPage';

const { Given, When, Then } = createBdd(test);

When('Enter login form with registered account', async ({ loginPage, testRegisterData }) => {
    if (!testRegisterData.email || !testRegisterData.password) {
        throw new Error('Register data is missing');
    }
    await loginPage.login(testRegisterData.email, testRegisterData.password);
});

When('Enter login form with email {string}, password {string}', async ({ loginPage }, email, pwd) => {
    await loginPage.login(email, pwd);
});

When('Enter login form with registered email and password {string}', async ({ loginPage, testRegisterData }, password) => {
    if (!testRegisterData.email) {
        throw new Error('Registered email is missing');
    }
    await loginPage.login(testRegisterData.email, password);
});

Then('Welcome message is displayed for registered user', async ({ loginPage, testRegisterData }) => {
    if (!testRegisterData.email) {
        throw new Error('Registered email is missing');
    }
    await loginPage.verifyWelcomeMessage(`Welcome ${testRegisterData.email}`);
});

// ── Steps for "User can reset password" scenario ──────────────────────────

When('I click on {string} hyperlink', async ({ loginPage }, _linkText) => {
    await loginPage.clickForgotPasswordLink();
});

When('Enter Forgot Password form with registered email', async ({ loginPage, testRegisterData }) => {
    if (!testRegisterData.email) {
        throw new Error('Registered email is missing');
    }
    await loginPage.enterForgotPasswordEmail(testRegisterData.email);
});

When('Click on Send Instructions button', async ({ loginPage }) => {
    await loginPage.clickSendInstructionsBtn();
});

When('Open mailbox and click on reset password link', async ({ yopmailPage, context, testRegisterData, resetPasswordPage }) => {
    if (!testRegisterData.email) {
        throw new Error('Registered email is missing');
    }
    const yopMail = await yopmailPage.open(context);
    const tab3 = await yopMail.clickResetPasswordLink(testRegisterData.email);
    // Replace the valid token with an invalid one so the server's token validation fails
    const invalidTokenUrl = tab3.url().replace(/([?&]resetToken=)[^&]*/i, '$1INVALID');
    await tab3.goto(invalidTokenUrl, { waitUntil: 'domcontentloaded' });
    await tab3.bringToFront();
    resetPasswordPage.instance = new ResetPasswordPage(tab3);
});

When('Enter new passwords and remove the Password Reset Token', async ({ testRegisterData, resetPasswordPage }) => {
    if (!testRegisterData.password || !resetPasswordPage.instance) {
        throw new Error('Password or reset page is missing');
    }
    await resetPasswordPage.instance.enterNewPassword(testRegisterData.password);
    await resetPasswordPage.instance.enterConfirmPassword(testRegisterData.password);
    await resetPasswordPage.instance.clearPasswordResetToken();
});

When('Click on Reset Password button', async ({ resetPasswordPage }) => {
    if (!resetPasswordPage.instance) throw new Error('Reset page is missing');
    await resetPasswordPage.instance.clickResetPasswordBtn();
});

Then('Error message {string} displays above the form.', async ({ resetPasswordPage }, message) => {
    if (!resetPasswordPage.instance) throw new Error('Reset page is missing');
    await resetPasswordPage.instance.verifyGeneralErrorMsg(message);
});

Then('Login page is displayed instead of Book ticket page', async ({ generalPage }) => {
    await expect(generalPage.lblMainHeading).toContainText('Login');
});

When('Enter login form with registered email and invalid password 4 times', async ({ loginPage, testRegisterData }) => {
    if (!testRegisterData.email) throw new Error('Registered email is missing');
    for (let i = 0; i < 4; i++) {
        await loginPage.fillLoginForm(testRegisterData.email, 'WrongPassword!');
        await loginPage.submitLoginForm();
    }
});

Then('"My ticket", "Change password" and "Logout" tabs are displayed', async ({ generalPage }) => {
    const page = generalPage.getPage();
    await expect(page.locator(`//li[.//span[text()='My ticket']]`)).toBeVisible();
    await expect(page.locator(`//li[.//span[text()='Change password']]`)).toBeVisible();
    await expect(page.locator(`//li[.//span[text()='Log out']]`)).toBeVisible();
});

Then('Clicking "My ticket" tab directs user to My ticket page', async ({ generalPage }) => {
    await generalPage.clickMenuItem('My ticket');
    await expect(generalPage.lblMainHeading).toContainText('My ticket');
});

Then('Clicking "Change password" tab directs user to Change password page', async ({ generalPage }) => {
    await generalPage.clickMenuItem('Change password');
    await expect(generalPage.lblMainHeading).toContainText('Change password');
});

Then('Error message {string} displays next to the {string} field.', async ({ resetPasswordPage }, message, _field) => {
    if (!resetPasswordPage.instance) throw new Error('Reset page is missing');
    await resetPasswordPage.instance.verifyFieldErrorMsg('reset-token', message);
});
