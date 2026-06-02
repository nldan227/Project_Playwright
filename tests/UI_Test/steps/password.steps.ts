import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from '../fixture/fixtures';

const { When, Then } = createBdd(test);

When('Enter change password form with valid data', async ({ passwordPage, testRegisterData }) => {
    if (!testRegisterData.password) throw new Error('Password missing');
    await passwordPage.fillChangePasswordForm(
        testRegisterData.password,
        'NewPassword@123',
        'NewPassword@123'
    );
});

When('Click on "Change Password" button', async ({ passwordPage }) => {
    await passwordPage.clickChangePasswordButton();
});

When('Enter different values for password fields', async ({ resetPasswordPage }) => {
    if (!resetPasswordPage.instance) throw new Error('Reset page is missing');
    await resetPasswordPage.instance.enterNewPassword('Password@123');
    await resetPasswordPage.instance.enterConfirmPassword('DifferentPass@456');
});

Then('Error message {string} displays next to the confirm password field', async ({ resetPasswordPage }, message: string) => {
    if (!resetPasswordPage.instance) throw new Error('Reset page is missing');
    await resetPasswordPage.instance.verifyFieldErrorMsg('confirmPassword', message);
});
