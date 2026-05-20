import { expect, Locator, Page } from '@playwright/test';

export class GeneralPage {
    protected page: Page;
    readonly lblMainHeading: Locator;
    readonly generalErrorMsg: Locator;

    constructor(page: Page){
        this.page = page;
        this.lblMainHeading = page.locator("//div[@id='content']//h1");
        this.generalErrorMsg = page.locator("//p[contains(@class, 'message error')]")

    }

    getPage(): Page {
        return this.page;
    }

     async getGeneralErrorMsg(){
        return await this.generalErrorMsg.innerText();
    }

    
    async getMsgErrorByField(field: string): Promise<string> {
        return await this.page.locator(`//li[@class='${field}']//label[@class='validation-error']`).innerText();
    }

    async verifyGenralMsg(message: string) {
        const actualText = await this.getGeneralErrorMsg()
        expect(actualText).toBe(message)
    }

    async verifyMsgErrorByField(field: string, message: string) {
        const actualText = await this.getMsgErrorByField(field);
        expect(actualText).toBe(message);
    }
    async goto(path: string) {
        await this.page.goto(path);
    }
    async bringToFront() {
        await this.page.bringToFront();
    }

    async navigateToSafeRailway(){
        await this.page.goto("/")
    }

    async clickMenuItem(menuItem: string) {
        await this.page.locator(`//li[.//span[text()='${menuItem}']]`).click()
    }

   async getTextHeading(): Promise<string> {
        return await this.lblMainHeading.innerText()
    }
    
}

