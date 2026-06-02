import { Locator, Page } from "@playwright/test";
import { GeneralPage } from "./GeneralPage";

export class PasswordPage extends GeneralPage {
    readonly currentPasswordInput: Locator;
    readonly newPasswordInput: Locator;
    readonly confirmPasswordInput: Locator;
    readonly changePasswordBtn: Locator;

    constructor(page: Page) {
        super(page);
        this.currentPasswordInput = page.locator('#currentPassword');
        this.newPasswordInput = page.locator('#newPassword');
        this.confirmPasswordInput = page.locator('#confirmPassword');
        this.changePasswordBtn = page.getByRole('button', { name: 'Change Password' });
    }

    async fillChangePasswordForm(currentPwd: string, newPwd: string, confirmPwd: string) {
        await this.currentPasswordInput.fill(currentPwd);
        await this.newPasswordInput.fill(newPwd);
        await this.confirmPasswordInput.fill(confirmPwd);
    }

    async clickChangePasswordButton() {
        await this.changePasswordBtn.click();
    }
}
