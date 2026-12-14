import { expect, Locator, Page } from '@playwright/test';

/**
 * Page Object for Lab Tests (`/lab-tests` and `/search-test/<query>`).
 */
export class LabTestsPage {
  readonly searchInput: Locator;
  readonly goToCartControl: Locator;
  readonly emptyStateMessage: Locator;
  readonly popularTestsHeading: Locator;
  readonly filtersHeading: Locator;

  constructor(private readonly page: Page) {
    this.searchInput = page.getByPlaceholder('Search for lab tests');
    this.goToCartControl = page.getByText('Go To Cart', { exact: false }).first();
    this.emptyStateMessage = page.getByText('Sorry, we couldn’t find what you are looking for');
    this.popularTestsHeading = page.getByText('Popular Tests and Packages');
    this.filtersHeading = page.getByText('Filters', { exact: true });
  }

  async open(): Promise<void> {
    await this.page.goto('/lab-tests', { waitUntil: 'domcontentloaded' });
    await this.searchInput.waitFor({ state: 'visible' });
    await this.page.waitForLoadState('load').catch(() => undefined);
  }

  async typeSearchQuery(query: string): Promise<void> {
    await this.searchInput.click();
    await this.searchInput.fill('');
    await this.searchInput.pressSequentially(query, { delay: 40 });
  }

  async submitSearch(expectedPathSegment: string): Promise<void> {
    const expectedUrlPattern = new RegExp(`/search-test/${expectedPathSegment}`);
    let attempt = 0;
    await expect(async () => {
      if (!expectedUrlPattern.test(this.page.url())) {
        if (attempt % 2 === 1 || (await this.searchInput.inputValue()) !== expectedPathSegment) {
          await this.searchInput.click();
          await this.searchInput.fill('');
          await this.searchInput.pressSequentially(expectedPathSegment, { delay: 40 });
        } else {
          await this.searchInput.click();
        }
        attempt++;
        await this.searchInput.press('Enter');
        await expect(this.page).toHaveURL(expectedUrlPattern, { timeout: 3000 });
      }
    }).toPass({ intervals: [500, 1000, 2000], timeout: 30000 });
    await this.page.waitForLoadState('domcontentloaded');
    await this.page.waitForLoadState('load').catch(() => undefined);
  }

  getTestItem(name: string): Locator {
    return this.page.getByText(name).first();
  }

  getAddButtons(): Locator {
    return this.page.locator('button').filter({ hasText: /^Add$/ });
  }

  getRemoveButtons(): Locator {
    return this.page.locator('button').filter({ hasText: /^Remove$/ });
  }

  async addFirstTestToCart(): Promise<void> {
    await expect(async () => {
      if ((await this.getRemoveButtons().count()) === 0) {
        const addBtn = this.getAddButtons().first();
        await addBtn.waitFor({ state: 'visible', timeout: 5000 });
        await addBtn.click();
      }
      await expect(this.getRemoveButtons().first()).toBeVisible({ timeout: 5000 });
      await expect(this.goToCartControl).toBeVisible({ timeout: 5000 });
    }).toPass({ intervals: [500, 1000, 2000], timeout: 30000 });
  }

  async removeFirstTestFromCart(): Promise<void> {
    const removeBtn = this.getRemoveButtons().first();
    await removeBtn.waitFor({ state: 'visible' });
    await removeBtn.click();
  }
}
