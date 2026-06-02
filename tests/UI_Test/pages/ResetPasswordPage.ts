import { expect, Locator, Page } from "@playwright/test";
import { GeneralPage } from "./GeneralPage";

export class ResetPasswordPage extends GeneralPage {
    readonly newPasswordInput: Locator;
    readonly confirmPasswordInput: Locator;
    readonly passwordResetTokenInput: Locator;
    readonly resetPasswordBtn: Locator;
    readonly generalErrorMsg: Locator;

    constructor(page: Page) {
        super(page);
        this.newPasswordInput = page.locator('#newPassword');
        this.confirmPasswordInput = page.locator('#confirmPassword');
        this.passwordResetTokenInput = page.locator('#resetToken');
        this.resetPasswordBtn = page.locator('input[type="submit"]');
        this.generalErrorMsg = page.locator("//p[contains(@class,'message error')]");
    }

    async enterNewPassword(password: string) {
        await this.newPasswordInput.clear();
        await this.newPasswordInput.fill(password);
    }

    async enterConfirmPassword(password: string) {
        await this.confirmPasswordInput.clear();
        await this.confirmPasswordInput.fill(password);
    }

    async clearPasswordResetToken() {
        await this.passwordResetTokenInput.clear();
    }

    async clickResetPasswordBtn() {
        await this.resetPasswordBtn.click();
    }

    async fillAndSubmitWithInvalidToken(password: string) {
        await this.enterNewPassword(password);
        await this.clearPasswordResetToken();
        await this.clickResetPasswordBtn();
    }

    async verifyGeneralErrorMsg(expectedText: string) {
        await expect(this.generalErrorMsg).toContainText(expectedText);
    }

    async verifyFieldErrorMsg(field: string, expectedText: string) {
        const fieldError = this.page.locator(`//li[@class='${field}']//label[@class='validation-error']`);
        await expect(fieldError).toContainText(expectedText);
    }
}
