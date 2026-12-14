import { expect, Locator, Page, Response } from '@playwright/test';

/**
 * Page Object for the Apollo 24|7 Homepage (`/`).
 */
export class HomePage {
  constructor(private readonly page: Page) {}

  getNavLink(name: string): Locator {
    return this.page.getByRole('link', { name }).first();
  }

  getLoginTrigger(): Locator {
    return this.page.getByText('Login', { exact: true }).first();
  }

  getServiceCard(title: string): Locator {
    return this.page.getByText(title).first();
  }

  getSectionHeading(title: string): Locator {
    return this.page.getByText(title).first();
  }

  async open(): Promise<Response | null> {
    const response = await this.page.goto('/', { waitUntil: 'domcontentloaded' });
    await this.getNavLink('Find Doctors').waitFor({ state: 'visible' });
    await this.page.waitForLoadState('load').catch(() => undefined);
    return response;
  }

  async scrollToSections(): Promise<void> {
    await expect(async () => {
      await this.getSectionHeading('Shop By Category').scrollIntoViewIfNeeded();
      await this.getSectionHeading('Top Booked Tests').scrollIntoViewIfNeeded();
      await this.getSectionHeading('Blogs and Articles for You').scrollIntoViewIfNeeded();
    }).toPass({ intervals: [500, 1000], timeout: 15000 });
  }

  async clickFindDoctors(): Promise<void> {
    await this.getNavLink('Find Doctors').click();
    await this.page.waitForURL('**/specialties**', { waitUntil: 'domcontentloaded' });
  }

  async openLoginModal(): Promise<void> {
    const loginTrigger = this.getLoginTrigger();
    const mobileInput = this.page.locator('input[name="mobileNumber"]');
    await loginTrigger.waitFor({ state: 'visible' });
    // Ensure client-side click handlers are hydrated before clicking Login
    await this.page.waitForLoadState('load').catch(() => undefined);
    await expect(async () => {
      if (!(await mobileInput.isVisible())) {
        await loginTrigger.click();
      }
      await expect(mobileInput).toBeVisible({ timeout: 5000 });
    }).toPass({ intervals: [500, 1000, 2000], timeout: 30000 });
  }
}
