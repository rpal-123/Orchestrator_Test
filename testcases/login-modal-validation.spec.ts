import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { LoginModal } from '../pages/LoginModal';

test.describe('Scenario 5: Sign-In Modal Opening, Invalid Mobile Number Validation & Dismissal', () => {
  test('Sign-In Modal Opening, Invalid Mobile Number Validation & Dismissal', async ({ page }) => {
    const homePage = new HomePage(page);
    const loginModal = new LoginModal(page);

    // 1. Navigate to https://www.apollo247.com/
    await homePage.open();

    // 2. Click the Login trigger in the header
    await homePage.openLoginModal();

    // 3. Verify Sign In modal opens with +91 prefix, mobile input, OTP notice, and Continue button
    await expect(loginModal.heading).toBeVisible();
    await expect(loginModal.countryCode).toBeVisible();
    await expect(loginModal.mobileInput).toBeVisible();
    await expect(loginModal.otpNotice).toBeVisible();
    await expect(loginModal.continueButton).toBeVisible();

    // 4. Verify that with an empty mobile number input, Continue is disabled
    await expect(loginModal.continueButton).toBeDisabled();

    // 5. Enter an invalid/incomplete 5-digit mobile number (12345)
    await loginModal.enterMobileNumber('12345');

    // 6. Verify Continue remains disabled
    await expect(loginModal.continueButton).toBeDisabled();

    // 7. Dismiss the Sign In modal and verify it closes cleanly while remaining on homepage
    await loginModal.dismiss();
    await expect(loginModal.mobileInput).toBeHidden();
    await expect(page).toHaveURL(/^https:\/\/www\.apollo247\.com\/?$/);
  });
});
