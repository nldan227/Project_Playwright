import { GeneralPage } from "./GeneralPage";
import { expect, Locator, Page } from "@playwright/test";

export class LoginPage extends GeneralPage {
    readonly email_box: Locator;
    readonly pwd_box: Locator;
    readonly login_btn: Locator;
    readonly welcomeMessage: Locator;
    readonly forgotPasswordLink: Locator;
    readonly forgotPasswordEmailInput: Locator;

    constructor(page: Page) {
        super(page);
        this.email_box = page.locator("#username");
        this.pwd_box = page.locator("#password");
        this.login_btn = page.getByRole('button', { name: 'login' });
        this.welcomeMessage = page.locator('//div[@class="account"]');
        // ── Added for "User can reset password" scenario ──
        this.forgotPasswordLink = page.getByRole('link', { name: 'Forgot Password page' });
        this.forgotPasswordEmailInput = page.locator('#email');
    }

    async enterEmailAddr(emailAddr: string) {
        await this.email_box.clear();
        await this.email_box.fill(emailAddr);
    }

    async enterPwd(pwd: string) {
        await this.pwd_box.clear();
        await this.pwd_box.fill(pwd);
    }

    async submitLoginForm() {
        await this.login_btn.click();
    }

    async fillLoginForm(emailAddr: string, pwd: string) {
        await this.enterEmailAddr(emailAddr);
        await this.enterPwd(pwd);
    }

    async login(emailAddr: string, pwd: string) {
        await this.fillLoginForm(emailAddr, pwd);
        await this.submitLoginForm();
    }

    async verifyWelcomeMessage(expectedText: string) {
        await expect(this.welcomeMessage).toHaveText(expectedText);
    }

    // ── Added for "User can reset password" scenario ──
    async clickForgotPasswordLink() {
        await this.forgotPasswordLink.click();
    }

    async enterForgotPasswordEmail(email: string) {
        await this.forgotPasswordEmailInput.clear();
        await this.forgotPasswordEmailInput.fill(email);
    }
}
