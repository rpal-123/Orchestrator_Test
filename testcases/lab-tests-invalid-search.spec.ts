import { test, expect } from '@playwright/test';
import { LabTestsPage } from '../pages/LabTestsPage';

test.describe('Scenario 4: Invalid Lab Test Search Query & Empty-State Recommendations', () => {
  test('Invalid Lab Test Search Query & Empty-State Recommendations', async ({ page }) => {
    const labTestsPage = new LabTestsPage(page);
    const invalidQuery = 'zzzzqqqqxxxx9999';

    // 1. Navigate to https://www.apollo247.com/lab-tests
    await labTestsPage.open();

    // 2. Enter nonsense query string into Search for lab tests
    await labTestsPage.typeSearchQuery(invalidQuery);

    // 3. Press Enter to submit the search
    await labTestsPage.submitSearch(invalidQuery);

    // 4. Verify URL transitions to /search-test/zzzzqqqqxxxx9999
    await expect(page).toHaveURL(new RegExp(`/search-test/${invalidQuery}`));

    // 5. Verify the empty-state message is displayed
    await expect(labTestsPage.emptyStateMessage).toBeVisible();

    // 6. Verify fallback Popular Tests and Packages and sidebar Filters are still rendered
    await expect(labTestsPage.popularTestsHeading).toBeVisible();
    await expect(labTestsPage.filtersHeading).toBeVisible();
  });
});
