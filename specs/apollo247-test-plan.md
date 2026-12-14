# Apollo 24|7 Web Application — Playwright Test Plan

**Target URL:** `https://www.apollo247.com/`  
**Seed File Reference:** `tests/seed.spec.ts`  
**Scope:** End-to-end functional, navigation, search, cart, filtering, and input-validation scenarios that execute reliably in a fresh, unauthenticated browser context (no real OTP/SMS login or live payment completion required).

---

## Application Overview & Observed Structure

Based on live exploration of `https://www.apollo247.com/`:
- **Homepage (`/`):** Features top header navigation (`Buy Medicines`, `Find Doctors`, `Lab Tests`, `Circle Membership`, `Health Records`, `Credit Card`, `Buy Insurance`), a `Login` trigger, 4 primary service cards (`Buy Medicines & Essentials`, `Doctor Appointment`, `Lab Tests`, `Health Insurance`), `Shop By Category (12)`, `Top Booked Tests (42)` with `Add` buttons, and `Blogs and Articles for You (30)`.
- **Doctor Consultation (`/specialties` & `/specialties/<slug>`):** Provides a search bar (`Search Doctors, Specialities, Conditions etc.`), specialty directory links (e.g., `General Physician/ Internal Medicine`, `Dermatology`, `Cardiology`), and doctor listing pages with sidebar filters (`Mode of Consult`, `Experience (In Years)`, `Fees (In Rupees)`, `Language`, `Speciality`, `Facility`, `Clear All`) and sort controls (`Relevance`).
- **Lab Tests (`/lab-tests` & `/search-test/<query>`):** Provides a test search input (`Search for lab tests`) with live autocomplete suggestions, category cards (`Doctor Created Health Checks`), `Top Booked Tests` with `Add`/`Remove` cart toggles, `Go To Cart` action, and graceful empty-state fallback recommendations for unmatched queries.
- **Sign-In Modal:** Triggered via `Login`, rendering a `Sign In` dialog with `+91` phone input (`input[name="mobileNumber"]`), WhatsApp opt-in checkbox, `Continue` button (disabled until a valid 10-digit number is entered), and `Cancel` button.

---

## Test Scenarios

### Scenario 1: Homepage Load, Core Navigation & Section Verification
- **Type:** Happy Path
- **Target Spec:** `tests/homepage-navigation.spec.ts`
- **Starting State Assumptions:**
  - Fresh, unauthenticated browser context with empty cookies/storage (`tests/seed.spec.ts` baseline).
  - Desktop viewport (`1280x800`).
- **Step-by-Step Instructions:**
  1. Navigate to `https://www.apollo247.com/` and wait for the page to reach `domcontentloaded` with visible content.
  2. Verify the page title contains `Apollo 247` and the HTTP response status is `200`.
  3. Verify the top navigation bar displays the core links: `Buy Medicines`, `Find Doctors`, `Lab Tests`, `Circle Membership`, and `Health Records`, plus the `Login` button/trigger.
  4. Verify the 4 primary service cards are visible: `Buy Medicines & Essentials`, `Doctor Appointment`, `Lab Tests`, and `Health Insurance`.
  5. Scroll down and verify the key content sections are rendered: `Shop By Category`, `Top Booked Tests`, and `Blogs and Articles for You`.
  6. Click the `Find Doctors` navigation link (`/specialties`) and verify the URL transitions to `https://www.apollo247.com/specialties`.
- **Expected Outcomes:**
  - Homepage loads cleanly with HTTP `200` and zero blocking overlays.
  - All primary navigation links, service cards, and content sections are visible and interactive.
  - Clicking `Find Doctors` navigates directly to `/specialties`.
- **Success Criteria:**
  - Page title matches `Apollo 247 - Online Doctor Consultation & Book Lab Tests at Home`.
  - All 5 core header links and 4 service cards are visible.
  - Navigation to `/specialties` succeeds and renders the specialties heading/search input.
- **Failure Conditions:**
  - Page returns non-200 status, fails to render main sections, or `Find Doctors` link does not navigate to `/specialties`.

---

### Scenario 2: Doctor Specialty Browsing & Fee Filter Application
- **Type:** Happy Path
- **Target Spec:** `tests/doctor-specialty-filter.spec.ts`
- **Starting State Assumptions:**
  - Fresh, unauthenticated browser context with no active filters or location overrides.
- **Step-by-Step Instructions:**
  1. Navigate to `https://www.apollo247.com/specialties`.
  2. Locate the specialty search input (`Search Doctors, Specialities, Conditions etc.`) and verify it is visible.
  3. Type `Cardiology` into the search input and verify live autocomplete suggestions appear (e.g., `Cardiology For heart and blood pressure problems`).
  4. Clear or navigate back to `/specialties` and click on the `General Physician/ Internal Medicine` specialty link (`/specialties/general-physician-internal-medicine-specialists`).
  5. Wait for the doctor listing page to load and verify the `Filters` sidebar, doctor count indicator (e.g., `(364 doctors)`), and doctor cards with consultation fees and availability buttons (e.g., `Online Consult`) are visible.
  6. Under `Fees (In Rupees)`, click the `100-500` filter option.
  7. Verify the URL updates to include the `filterObject` query parameter (`fees` minimum `100`, maximum `500`) and doctor cards remain rendered.
- **Expected Outcomes:**
  - Autocomplete displays relevant cardiology specialties/procedures.
  - Selecting `General Physician/ Internal Medicine` loads the corresponding specialist listing.
  - Applying the `100-500` fee filter updates the URL query string and refreshes the doctor list accordingly.
- **Success Criteria:**
  - `URL` contains `/specialties/general-physician-internal-medicine-specialists` and `filterObject` with `"minimum":100,"maximum":500`.
  - At least one doctor card with an `Online Consult` button is displayed after filtering.
- **Failure Conditions:**
  - Autocomplete does not appear, specialty page fails to load doctor cards, or clicking the fee filter produces no URL/UI update or throws an error.

---

### Scenario 3: Lab Test Search, Autocomplete & Cart Add/Remove Flow
- **Type:** Happy Path
- **Target Spec:** `tests/lab-tests-search-cart.spec.ts`
- **Starting State Assumptions:**
  - Fresh, unauthenticated browser context with an empty lab-test cart.
- **Step-by-Step Instructions:**
  1. Navigate to `https://www.apollo247.com/lab-tests`.
  2. Verify the `Search for lab tests` input is visible.
  3. Click `Search for lab tests` and type `CBC`.
  4. Wait for live autocomplete suggestions to appear and verify `CBC Test (Complete Blood Count)` is listed with pricing and an `Add` button.
  5. Press `Enter` in the search input and verify the browser navigates to `https://www.apollo247.com/search-test/CBC`.
  6. On the search results or `/lab-tests` listing, locate `CBC Test (Complete Blood Count)` and click its `Add` button.
  7. Verify the button state changes to `Remove` and a `Go To Cart` button/control becomes visible.
  8. Click `Remove` on the added test and verify the button reverts to `Add`.
- **Expected Outcomes:**
  - Autocomplete displays matching lab tests for `CBC`.
  - Pressing `Enter` navigates to `/search-test/CBC`.
  - Clicking `Add` adds the test to the guest cart, updating the button to `Remove` and surfacing `Go To Cart`; clicking `Remove` cleanly removes it.
- **Success Criteria:**
  - Live suggestions contain `CBC Test (Complete Blood Count)`.
  - URL transitions to `/search-test/CBC`.
  - `Remove` and `Go To Cart` appear after clicking `Add`, and `Add` is restored after clicking `Remove`.
- **Failure Conditions:**
  - Autocomplete fails to render, `Enter` does not navigate to `/search-test/CBC`, or `Add`/`Remove` buttons do not update cart state.

---

### Scenario 4: Invalid Lab Test Search Query & Empty-State Recommendations
- **Type:** Negative / Edge Case
- **Target Spec:** `tests/lab-tests-invalid-search.spec.ts`
- **Starting State Assumptions:**
  - Fresh, unauthenticated browser context on `/lab-tests`.
- **Step-by-Step Instructions:**
  1. Navigate to `https://www.apollo247.com/lab-tests`.
  2. Locate the `Search for lab tests` input, click it, and enter a nonsense query string: `zzzzqqqqxxxx9999`.
  3. Press `Enter` to submit the search.
  4. Verify the URL transitions to `https://www.apollo247.com/search-test/zzzzqqqqxxxx9999`.
  5. Inspect the main results area and verify the empty-state message is displayed: `Sorry, we couldn’t find what you are looking for. Please check the recommendations below`.
  6. Verify that fallback `Popular Tests and Packages` recommendations and sidebar `Filters` (`Type of Tests`, `Must Have Tests`, `Category`) are still rendered so the user is not stranded on a broken/blank page.
- **Expected Outcomes:**
  - The application gracefully handles an unmatched search query without crashing or showing a blank screen.
  - Clear empty-state messaging and popular test recommendations are presented.
- **Success Criteria:**
  - URL matches `/search-test/zzzzqqqqxxxx9999`.
  - The exact empty-state prompt (`Sorry, we couldn’t find what you are looking for`) is visible.
  - At least one fallback recommendation card under `Popular Tests and Packages` is visible.
- **Failure Conditions:**
  - Application throws an unhandled error/404/500 page, renders an infinite loading spinner, or shows neither an empty-state message nor fallback recommendations.

---

### Scenario 5: Sign-In Modal Opening, Invalid Mobile Number Validation & Dismissal
- **Type:** Negative / Boundary Validation
- **Target Spec:** `tests/login-modal-validation.spec.ts`
- **Starting State Assumptions:**
  - Fresh, unauthenticated browser context on `https://www.apollo247.com/`.
- **Step-by-Step Instructions:**
  1. Navigate to `https://www.apollo247.com/`.
  2. Click the `Login` button/link in the header.
  3. Verify the `Sign In` modal/drawer opens, displaying the `+91` phone prefix, mobile number input (`input[name="mobileNumber"]`), `"OTP will be sent to this number by SMS"` text, `Continue` button, and `Cancel` button.
  4. Verify that with an empty mobile number input, the `Continue` button is disabled.
  5. Enter an invalid/incomplete 5-digit mobile number (`12345`) into `input[name="mobileNumber"]`.
  6. Verify that the `Continue` button remains disabled, preventing OTP submission for an incomplete number.
  7. Click the `Cancel` button and verify the `Sign In` modal closes cleanly and the user remains on the homepage.
- **Expected Outcomes:**
  - The `Sign In` modal opens and enforces client-side boundary validation on the mobile number field.
  - `Continue` cannot be triggered for empty or <10-digit phone numbers.
  - `Cancel` dismisses the modal without side effects.
- **Success Criteria:**
  - `Sign In` dialog and `input[name="mobileNumber"]` are visible after clicking `Login`.
  - `Continue` button has `disabled` state both when empty and when `12345` is entered.
  - `Sign In` dialog is no longer visible after clicking `Cancel`.
- **Failure Conditions:**
  - `Login` button fails to open the modal, `Continue` is enabled for `12345` (allowing invalid OTP requests), or `Cancel` fails to close the modal.
