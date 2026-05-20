import { createBdd } from 'playwright-bdd';
import { test } from '../fixture/fixtures';
import * as StringUtils from "../../utils/StringUtils";


const { Before } = createBdd(test)

Before({ tags: '@activeAccount'}, async({registerPage, yopmailPage, context, testRegisterData}) => {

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


    await registerPage.waitForRegistrationSuccess();
    const yopMailPage = await yopmailPage.open(context);

    const confirmPage = await yopMailPage.clickConfirmLink(testRegisterData.email);
    await confirmPage.close();

    // quay lại tab railway
    await registerPage.bringToFront();
})