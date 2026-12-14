import { test, expect } from '@playwright/test';
import { SpecialtiesPage } from '../pages/SpecialtiesPage';

test.describe('Scenario 2: Doctor Specialty Browsing & Fee Filter Application', () => {
  test('Doctor Specialty Browsing & Fee Filter Application', async ({ page }) => {
    const specialtiesPage = new SpecialtiesPage(page);

    // 1. Navigate to https://www.apollo247.com/specialties
    await specialtiesPage.open();

    // 2. Locate the specialty search input and verify it is visible
    await expect(specialtiesPage.searchInput).toBeVisible();

    // 3. Type Cardiology into the search input and verify live autocomplete suggestions appear
    await specialtiesPage.searchSpecialty('Cardiology');
    await expect(specialtiesPage.getAutocompleteOption(/Cardiology/i)).toBeVisible();

    // 4. Clear search and click General Physician/ Internal Medicine
    await specialtiesPage.clearSearch();
    await specialtiesPage.selectSpecialtyLink(/General Physician/i);
    await expect(page).toHaveURL(/\/specialties\/general-physician-internal-medicine-specialists/);

    // 5. Verify Filters sidebar and doctor availability controls are visible
    await expect(specialtiesPage.filtersHeading).toBeVisible();
    await expect(specialtiesPage.feesSection).toBeVisible();
    await expect(specialtiesPage.onlineConsultItems.first()).toBeVisible();

    // 6. Under Fees (In Rupees), click the 100-500 filter option
    await specialtiesPage.applyFeeFilter('100-500');

    // 7. Verify URL updates with filterObject (minimum 100, maximum 500) and doctor cards remain rendered
    const decodedUrl = decodeURIComponent(page.url());
    expect(decodedUrl).toContain('/specialties/general-physician-internal-medicine-specialists');
    expect(decodedUrl).toContain('filterObject');
    expect(decodedUrl).toContain('"minimum":100,"maximum":500');
    await expect(specialtiesPage.onlineConsultItems.first()).toBeVisible();
  });
});
