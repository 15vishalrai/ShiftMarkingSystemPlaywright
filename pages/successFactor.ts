import { Page, Locator, expect } from "@playwright/test";
import { MyProfilePage } from "./MyProfile";
import { TIMEOUT } from "node:dns";

export class SuccessFactorPage {
    readonly page: Page;
    readonly successFactorHome: Locator;
    readonly MyEmployeeFile: Locator;

    constructor(page: Page) {
        this.page = page;
        this.successFactorHome = page.getByRole('button', { name: 'Home' })
        this.MyEmployeeFile = page.getByRole('link', { name: 'My Employee File' })

    }

    //action methods

    async clickOnSuccessFactorHome(): Promise<MyProfilePage> {
        await this.successFactorHome.click();
        await this.MyEmployeeFile.click();
        return new MyProfilePage(this.page);
    }
}