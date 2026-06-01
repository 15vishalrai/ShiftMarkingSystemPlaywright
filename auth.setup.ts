import { chromium } from '@playwright/test';
import { TestConfig } from './test.config';

let config : TestConfig;

async function globalSetup() {

    const context = await chromium.launchPersistentContext(
        './auth',
        {
            headless: false,
            channel: 'chromium'
        }
    );

    const page = await context.newPage();
     config = new TestConfig();
    await page.goto(config.appUrl);


    await page.pause();
}

export default globalSetup;