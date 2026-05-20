import { BrowserContext, FrameLocator, Locator, Page } from "@playwright/test";
import { GeneralPage } from "./GeneralPage";

export class YopMailPage extends GeneralPage {

    readonly email_box: Locator; 
    readonly mailFrame: FrameLocator;
    readonly confirmLink: Locator;
    readonly next_btn: Locator;
    readonly url = "https://yopmail.com/";


    constructor(page : Page){
        super(page);
        this.email_box = page.locator("//input[@id='login']");
          // iframe mail content
        this.mailFrame = page.frameLocator("#ifmail");

        // link confirm trong iframe
        this.confirmLink = this.mailFrame.locator(
            "a[href*='Confirm?confirmationCode']"
        );
        this.next_btn = page.locator("//div[@id='refreshbut']/button");
    }

    async open(context: BrowserContext) {
        const newTab = await context.newPage();
        return new YopMailPage(newTab);
    }

    async navigateToYopMail() {
        await this.page.goto(this.url);
    }

    async enterEmail(email: string){
        await this.email_box.fill(email);
    }

    async clickNextBtn(){
        await this.next_btn.click();
    }


async clickConfirmLink(email: string): Promise<Page> {
    await this.navigateToYopMail();
    await this.enterEmail(email);
    await this.clickNextBtn();

    const [confirmPage] = await Promise.all([
        this.page.context().waitForEvent('page'),
        this.confirmLink.click()
    ]);

    await confirmPage.waitForLoadState('domcontentloaded');

    return confirmPage;
}


}