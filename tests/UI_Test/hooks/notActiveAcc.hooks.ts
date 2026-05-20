import { createBdd } from 'playwright-bdd';
import { test } from '../fixture/fixtures';
import * as StringUtils from "../../utils/StringUtils";


const { Before } = createBdd(test)

Before({ tags: '@notActiveAccount'}, async({registerPage, testRegisterData}) => {

      // generate data
    testRegisterData.email = StringUtils.generateEmailAddress();
    testRegisterData.password = StringUtils.generateRandomNumeric(8);
    testRegisterData.pid = StringUtils.generateRandomNumeric(8);

    await registerPage.navigateToSafeRailway();
    await registerPage.clickMenuItem("Register");

    await registerPage.register(
        testRegisterData.email,
        testRegisterData.password,
        testRegisterData.password,
        testRegisterData.pid
    );

})

