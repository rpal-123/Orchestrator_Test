import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { SpecialtiesPage } from '../pages/SpecialtiesPage';

test.describe('Scenario 1: Homepage Load, Core Navigation & Section Verification', () => {
  test('Homepage Load, Core Navigation & Section Verification', async ({ page }) => {
    const homePage = new HomePage(page);
    const specialtiesPage = new SpecialtiesPage(page);

    // 1. Navigate to https://www.apollo247.com/ and wait for domcontentloaded with visible content
    const response = await homePage.open();

    // 2. Verify HTTP response status is 200 and page title contains Apollo 247
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(/Apollo 247/);

    // 3. Verify top navigation bar displays core links and Login trigger
    for (const navLabel of [
      'Buy Medicines',
      'Find Doctors',
      'Lab Tests',
      'Circle Membership',
      'Health Records',
    ]) {
      await expect(homePage.getNavLink(navLabel)).toBeVisible();
    }
    await expect(homePage.getLoginTrigger()).toBeVisible();

    // 4. Verify the 4 primary service cards are visible
    for (const cardTitle of [
      'Buy Medicines & Essentials',
      'Doctor Appointment',
      'Lab Tests',
      'Health Insurance',
    ]) {
      await expect(homePage.getServiceCard(cardTitle)).toBeVisible();
    }

    // 5. Scroll down and verify key content sections are rendered
    await homePage.scrollToSections();
    for (const sectionTitle of [
      'Shop By Category',
      'Top Booked Tests',
      'Blogs and Articles for You',
    ]) {
      await expect(homePage.getSectionHeading(sectionTitle)).toBeVisible();
    }

    // 6. Click Find Doctors navigation link and verify URL transitions to /specialties
    await homePage.clickFindDoctors();
    await expect(page).toHaveURL(/\/specialties/);
    await expect(specialtiesPage.searchInput).toBeVisible({ timeout: 30000 });
  });
});
