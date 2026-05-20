import { test as base } from 'playwright-bdd';
import { Page } from '@playwright/test';
import * as Pages from '../pages/index';


type TestRegisterData = {
    email?: string;
    password?: string;
    pid?: string;
};
type MyFixtures = {
    generalPage: Pages.GeneralPage,
    registerPage: Pages.RegisterPage,
    loginPage: Pages.LoginPage,
    yopmailPage: Pages.YopMailPage,
    testRegisterData: TestRegisterData;
};


const createTestFunction = <T extends new (page: Page) => InstanceType<T>>(PageClass: T) =>
                            (
                                {page}: {page: Page},
                                use: (fixture: InstanceType<T>) => Promise<void>

                            ) => use(new PageClass(page));


export const test = base.extend<MyFixtures>({
    generalPage: createTestFunction(Pages.GeneralPage),
    registerPage: createTestFunction(Pages.RegisterPage),
    yopmailPage: createTestFunction(Pages.YopMailPage),
    loginPage: createTestFunction(Pages.LoginPage),
    testRegisterData: async ({}, use) => {
        await use({});
    }
})



