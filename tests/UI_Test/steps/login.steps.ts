import { createBdd } from 'playwright-bdd';
import { test } from '../fixture/fixtures';
import { LoginPage } from '../pages';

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

// ── Added for "User can reset password" scenario ──────────────────────────

When('I click on {string} hyperlink', async ({ loginPage }, _linkText) => {
    await loginPage.clickForgotPasswordLink();
});

When('Enter email {string}', async ({ loginPage }, email) => {
    await loginPage.enterForgotPasswordEmail(email);
});
