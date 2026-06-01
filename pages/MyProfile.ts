import {Page,Locator} from "@playwright/test";
import { TimeOffPage } from "./TimeOff";

export class MyProfilePage {
    readonly page: Page;
    readonly TimeManagment:Locator;
    readonly TimeOff:Locator

    constructor(page: Page) {
        this.page = page;
        this.TimeManagment = page.getByRole('listitem', { name: 'Time Management Is Active' })
        this.TimeOff = page.getByRole('link', { name: 'Go to Time Off Upcoming Time' })
        
    }

    //action methods
    async clickOnTimeManagment():Promise<TimeOffPage> {
        await this.TimeManagment.click();
        await this.TimeOff.click();
        return new TimeOffPage(this.page);
    }
}