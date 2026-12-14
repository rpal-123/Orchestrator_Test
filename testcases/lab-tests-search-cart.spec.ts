import { test, expect } from '@playwright/test';
import { LabTestsPage } from '../pages/LabTestsPage';

test.describe('Scenario 3: Lab Test Search, Autocomplete & Cart Add/Remove Flow', () => {
  test('Lab Test Search, Autocomplete & Cart Add/Remove Flow', async ({ page }) => {
    const labTestsPage = new LabTestsPage(page);

    // 1. Navigate to https://www.apollo247.com/lab-tests
    await labTestsPage.open();

    // 2. Verify the Search for lab tests input is visible
    await expect(labTestsPage.searchInput).toBeVisible();

    // 3. Click Search for lab tests and type CBC
    await labTestsPage.typeSearchQuery('CBC');

    // 4. Wait for live autocomplete suggestions and verify CBC Test (Complete Blood Count) is listed
    await expect(labTestsPage.getTestItem('CBC Test (Complete Blood Count)')).toBeVisible();

    // 5. Press Enter and verify navigation to /search-test/CBC
    await labTestsPage.submitSearch('CBC');
    await expect(page).toHaveURL(/\/search-test\/CBC/);
    await expect(labTestsPage.getTestItem('CBC Test (Complete Blood Count)')).toBeVisible();

    // 6. Click Add button on the test listing
    const initialAddCount = await labTestsPage.getAddButtons().count();
    expect(initialAddCount).toBeGreaterThan(0);
    await labTestsPage.addFirstTestToCart();

    // 7. Verify button state changes to Remove and Go To Cart becomes visible
    await expect(labTestsPage.getRemoveButtons().first()).toBeVisible();
    await expect(labTestsPage.goToCartControl).toBeVisible();

    // 8. Click Remove on the added test and verify button reverts to Add
    await labTestsPage.removeFirstTestFromCart();
    await expect(labTestsPage.getAddButtons().first()).toBeVisible();
  });
});
