import { Locator, Page } from '@playwright/test';

/**
 * Page Object for Doctor Specialties (`/specialties` and `/specialties/<slug>`).
 */
export class SpecialtiesPage {
  readonly searchInput: Locator;
  readonly filtersHeading: Locator;
  readonly feesSection: Locator;
  readonly onlineConsultItems: Locator;

  constructor(private readonly page: Page) {
    this.searchInput = page.getByPlaceholder('Search Doctors, Specialities, Conditions etc.');
    this.filtersHeading = page.getByText('Filters', { exact: true });
    this.feesSection = page.getByText('Fees (In Rupees)');
    this.onlineConsultItems = page.getByText('Online Consult', { exact: false });
  }

  async open(): Promise<void> {
    await this.page.goto('/specialties', { waitUntil: 'domcontentloaded' });
    await this.searchInput.waitFor({ state: 'visible' });
  }

  async searchSpecialty(query: string): Promise<void> {
    await this.searchInput.click();
    await this.searchInput.pressSequentially(query, { delay: 40 });
  }

  getAutocompleteOption(text: string | RegExp): Locator {
    return this.page.getByText(text).first();
  }

  async clearSearch(): Promise<void> {
    const clearIcon = this.page.getByRole('img', { name: 'cross icon' });
    if (await clearIcon.isVisible().catch(() => false)) {
      await clearIcon.click();
    } else {
      await this.searchInput.fill('');
    }
    await this.searchInput.press('Escape');
  }

  async selectSpecialtyLink(name: string | RegExp): Promise<void> {
    const link = this.page.getByRole('link', { name }).first();
    await link.waitFor({ state: 'visible' });
    // Center the link in the viewport so the sticky header (#fixedHeaderCT) does not intercept clicks
    await link.evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await link.click();
    await this.page.waitForURL('**/specialties/**', { waitUntil: 'domcontentloaded' });
    await this.filtersHeading.waitFor({ state: 'visible' });
  }

  async applyFeeFilter(rangeLabel: string): Promise<void> {
    const feeOption = this.page.getByText(rangeLabel).first();
    await feeOption.waitFor({ state: 'visible' });
    await feeOption.click();
    await this.page.waitForURL(/filterObject/, { waitUntil: 'domcontentloaded' });
  }
}
