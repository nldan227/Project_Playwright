import { Locator, Page } from "@playwright/test";
import { GeneralPage } from "./GeneralPage";

export class RegisterPage extends GeneralPage {
    readonly email_box: Locator;
    readonly pwd_box: Locator;
    readonly confirmPwd_box: Locator;
    readonly PID_box: Locator;
    readonly register_btn: Locator;


    constructor(page : Page) {
        super(page);
        this.email_box = page.locator("#email");
        this.pwd_box = page.locator("#password");
        this.confirmPwd_box = page.locator("#confirmPassword");
        this.PID_box = page.locator("#pid");
        this.register_btn = page.getByRole('button', { name: 'Register' })
    }

    async enterEmailAddress(emailAdd: string){
        await this.email_box.fill(emailAdd);
    }

    async enterPwd(passwd: string){
        await this.pwd_box.fill(passwd);
    }

    async enterConfirmPwd(cfPasswd: string){
        await this.confirmPwd_box.fill(cfPasswd);
    }

    async enterPID(pid: string){
        await this.PID_box.fill(pid);
    }

   

    async fillRegisterForm(emailAdd: string, pwd: string, cfPasswd: string, pid: string){
        await this.enterEmailAddress(emailAdd);
        await this.enterPwd(pwd);
        await this.enterConfirmPwd(cfPasswd);
        await this.enterPID(pid);
    }

    async register(emailAdd: string, pwd: string, cfPasswd: string, pid: string) {
        await this.fillRegisterForm(emailAdd, pwd, cfPasswd, pid);
        await this.submitForm();
    }

    async submitForm() {
        await this.register_btn.click();
    }

    async waitForRegistrationSuccess() {
        // Chờ trang success hiện ra sau khi submit
        await this.page.waitForURL('**/Account/Thanks.cshtml**')
        // hoặc chờ heading success xuất hiện
        await this.lblMainHeading.waitFor({ state: 'visible' })
    }

    
}