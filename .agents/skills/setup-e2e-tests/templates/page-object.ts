import { Locator, Page, expect, test } from '@playwright/test';
import { URL } from '../models/url.model';

export class ExamplePage {
  readonly page: Page;

  // Declare locators as private readonly so tests only interact via methods.
  private readonly heading: Locator;
  private readonly primaryButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading');
    // Prefer roles / labels / test ids over CSS selectors.
    this.primaryButton = page.getByRole('button', { name: 'Continue' });
  }

  /** Navigate to the page. */
  async open() {
    await test.step('Open Example Page', async () => {
      await this.page.goto(URL.LOCAL_APP);
      await expect(this.heading).toBeVisible();
    });
  }

  /** Perform a user action. */
  async clickPrimaryButton() {
    await test.step('Click Primary Button', async () => {
      await expect(this.primaryButton).toBeVisible();
      await this.primaryButton.click();
    });
  }

  /** Assert the resulting state. */
  async verifyHeading(text: string) {
    await test.step('Verify Heading Text', async () => {
      await expect(this.heading).toContainText(text);
    });
  }
}
