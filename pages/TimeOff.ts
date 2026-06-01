import { Locator, Page, expect } from "@playwright/test";

export class TimeOffPage {
    readonly page: Page;
    readonly currentMonthName = new Date().toLocaleString("default", { month: "long" });
    readonly createAbsence:Locator
    readonly targetDate = new Date();
    readonly isFuture = true;

    constructor(page: Page) {
        this.page = page;
        this.createAbsence = page.getByRole('button', { name: 'Create Absence' });
    }

    //action methods

    async waitForCurrentMonth() {
        while (true) { //currently while is not so useful but in future if we want to select date from next month then it will be useful
            const monthText = await this.page
                .locator('#idEssContainer---main--calendar--Head-B1')
                .textContent();

            if (monthText?.includes(this.currentMonthName)) {
                break;
            }

            await this.page.waitForTimeout(500);
        }

        // Wait for dates to be loaded and visible
        const dateItems = this.page.locator('.sapUiCalItemText');
        await dateItems.first().waitFor({ state: 'visible' });
        
        let allDates = await dateItems.all();
        console.log(`Total dates found: ${allDates.length}`);
        console.log(`Target date to find: ${this.targetDate.getDate()}`);
        
        const targetDateString = this.targetDate.getDate().toString();
        for (const date of allDates) {
            const dateText = (await date.innerText()).trim();
            console.log(`Checking date: ${dateText}`);
            
            if (dateText === targetDateString) {
                console.log(`Found target date: ${dateText}`);

                await date.scrollIntoViewIfNeeded();
                await date.waitFor({ state: 'visible' });

                // Click the date and wait for the edit action panel to appear.
                let editButtonVisible = false;
                const editButton = this.page.getByRole('button', { name: 'Edit' }).first();
                const fallbackEditButton = this.page.locator('button', { hasText: 'Edit' }).first();
                let selectedEditButton = editButton;
                const maxAttempts = 3;

                const isLocatorVisible = async (locator: Locator, timeout = 1000) => {
                    try {
                        await locator.waitFor({ state: 'visible', timeout });
                        return true;
                    } catch {
                        return false;
                    }
                };

                for (let attempt = 1; attempt <= maxAttempts; attempt++) {
                    await date.click({ force: true });
                    console.log(`Clicked on date: ${dateText} (attempt ${attempt})`);
                    await this.page.waitForTimeout(1000);

                    if (await isLocatorVisible(editButton, 500)) {
                        editButtonVisible = true;
                        selectedEditButton = editButton;
                        console.log('Edit button is visible via getByRole');
                        break;
                    }

                    if (await fallbackEditButton.count() > 0 && await isLocatorVisible(fallbackEditButton, 500)) {
                        editButtonVisible = true;
                        selectedEditButton = fallbackEditButton;
                        console.log('Edit button is visible via fallback selector');
                        break;
                    }

                    console.log('Edit button still not visible after click');
                }

                if (!editButtonVisible) {
                    console.log('Edit button did not appear after clicking date');
                    const allButtons = await this.page.getByRole('button').all();
                    console.log(`Total buttons found: ${allButtons.length}`);
                    for (let i = 0; i < allButtons.length; i++) {
                        const buttonText = await allButtons[i].textContent();
                        const buttonName = await allButtons[i].getAttribute('aria-label') || buttonText;
                        console.log(`Button ${i}: "${buttonName}"`);
                    }
                    throw new Error('Edit button not found after clicking date');
                }

                await selectedEditButton.click();
                console.log('Clicked Edit button');

                await this.page.waitForTimeout(500);
                const arrow = this.page.locator('[id="__box8-arrow"]');
                await arrow.waitFor({ state: 'visible' });
                await arrow.click();
                console.log('Clicked arrow to open shift options');

                // Robustly select the option because the popup may re-render and detach items
                const optionName = 'Afternoon Shift (';
                const maxOptionAttempts = 6;
                let optionClicked = false;

                for (let attempt = 1; attempt <= maxOptionAttempts; attempt++) {
                    const option = this.page.getByRole('option', { name: optionName }).first();
                    try {
                        await option.waitFor({ state: 'visible', timeout: 1000 });
                        await option.click({ force: true });
                        console.log(`Clicked option "${optionName}" (attempt ${attempt})`);
                        optionClicked = true;
                        break;
                    } catch (err) {
                        console.log(`Option click attempt ${attempt} failed: ${err}`);
                        await this.page.waitForTimeout(300);
                    }
                }

                if (!optionClicked) {
                    const options = await this.page.locator('[role="option"]').all();
                    console.log(`Total options found: ${options.length}`);
                    for (let i = 0; i < options.length; i++) {
                        const txt = await options[i].innerText();
                        console.log(`Option ${i}: "${txt}"`);
                    }
                    throw new Error(`Could not click option "${optionName}" after ${maxOptionAttempts} attempts`);
                }

                await this.page.getByRole('button', { name: 'Submit' }).click();
                console.log('Clicked Submit button');
                break;
            }
        }

        await this.page.waitForTimeout(5000);
    }

    async clickOnCreateAbsence() {
        await this.createAbsence.click();
    }
}

