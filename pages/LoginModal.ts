import { Locator, Page } from '@playwright/test';

/**
 * Page Object for the Apollo 24|7 Sign-In Modal.
 */
export class LoginModal {
  readonly heading: Locator;
  readonly countryCode: Locator;
  readonly mobileInput: Locator;
  readonly otpNotice: Locator;
  readonly continueButton: Locator;
  readonly closeButton: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByText('Sign In', { exact: true });
    this.countryCode = page.getByText('+91');
    this.mobileInput = page.locator('input[name="mobileNumber"]');
    this.otpNotice = page.getByText('OTP will be sent to this number by SMS');
    this.continueButton = page.getByRole('button', { name: 'Continue' });
    this.closeButton = page.getByRole('button', { name: 'close button' });
  }

  async enterMobileNumber(phone: string): Promise<void> {
    await this.mobileInput.fill(phone);
  }

  async dismiss(): Promise<void> {
    const cancelText = this.page.getByText('Cancel', { exact: true });
    if (await cancelText.isVisible().catch(() => false)) {
      await cancelText.click();
    } else {
      await this.closeButton.click();
    }
    await this.mobileInput.waitFor({ state: 'hidden' });
  }
}
