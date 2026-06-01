import{test,Page,Browser,chromium} from "@playwright/test";

import { SuccessFactorPage } from "../pages/successFactor";
import { MyProfilePage } from "../pages/MyProfile";
import { TimeOffPage } from "../pages/TimeOff";
import { TestConfig } from "../test.config";

let successFactorPage: SuccessFactorPage;
let myProfilePage: MyProfilePage;
let timeOffPage: TimeOffPage;
let config : TestConfig;

test.beforeEach(async ({ page }) => {

    config = new TestConfig();
    await page.goto(config.appUrl);
   // await page.waitForTimeout(120000); //wait for 2 min to login manually and then test will start
});



test("Shift Marking",async({page})=>{
    successFactorPage = new SuccessFactorPage(page);
    myProfilePage = await successFactorPage.clickOnSuccessFactorHome();
    timeOffPage = await myProfilePage.clickOnTimeManagment();
    await timeOffPage.waitForCurrentMonth();
})