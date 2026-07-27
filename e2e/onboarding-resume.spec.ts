import { expect, test } from '@playwright/test';
import { nativeInput } from './helpers';

// The brief's resume requirement: close the tab mid-flow, reopen, land on
// the same step with data intact. A new page in the same browser context
// shares localStorage — exactly what a closed-and-reopened tab sees.

test('closing the tab mid-wizard resumes on the same step with data intact', async ({
  page,
  context,
}) => {
  await page.goto('/');
  await expect(page.getByTestId('step-label')).toHaveText('Step 1 of 14');

  // Step 1: branch to the professional flow.
  await page.getByTestId('option-professional').click();
  await page.getByTestId('next-btn').click();

  // Step 2: name.
  await expect(page.getByTestId('step-label')).toHaveText('Step 2 of 14');
  await nativeInput(page, 'input-fullName').fill('Casey Testwell');
  await page.getByTestId('next-btn').click();

  // Step 3: email.
  await nativeInput(page, 'input-email').fill('casey@example.com');
  await page.getByTestId('next-btn').click();

  // Step 4: phone.
  await nativeInput(page, 'input-phone').fill('+44 7000 000123');
  await page.getByTestId('next-btn').click();

  // Step 5: type a partial answer and do NOT press next — a mid-step draft.
  await expect(page.getByTestId('step-label')).toHaveText('Step 5 of 14');
  await nativeInput(page, 'input-area').fill('River');
  await page.waitForTimeout(400); // draft persistence debounce is 150 ms

  // Close the tab, open a new one.
  await page.close();
  const reopened = await context.newPage();
  await reopened.goto('/onboarding');

  // Same step, same data — including the uncommitted draft.
  await expect(reopened.getByTestId('step-label')).toHaveText('Step 5 of 14');
  await expect(nativeInput(reopened, 'input-area')).toHaveValue('River');

  // Earlier answers also survived: go back and check the phone.
  await reopened.getByTestId('back-btn').click();
  await expect(nativeInput(reopened, 'input-phone')).toHaveValue('+44 7000 000123');

  // And the branch choice held: the professional branch shows at step 6.
  await reopened.getByTestId('next-btn').click();
  await reopened.getByTestId('next-btn').click();
  await expect(reopened.getByTestId('step-label')).toHaveText('Step 6 of 14');
  await expect(reopened.getByText('What service do you offer?')).toBeVisible();
});

test('per-step validation blocks bad input with a specific message', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('option-client').click();
  await page.getByTestId('next-btn').click();
  await nativeInput(page, 'input-fullName').fill('Test Client');
  await page.getByTestId('next-btn').click();

  // Invalid email: error message appears, step does not advance.
  await nativeInput(page, 'input-email').fill('not-an-email');
  await page.getByTestId('next-btn').click();
  await expect(page.getByTestId('error-email')).toHaveText(/valid email/i);
  await expect(page.getByTestId('step-label')).toHaveText('Step 3 of 14');

  await nativeInput(page, 'input-email').fill('client@example.com');
  await page.getByTestId('next-btn').click();

  // Invalid phone.
  await nativeInput(page, 'input-phone').fill('123');
  await page.getByTestId('next-btn').click();
  await expect(page.getByTestId('error-phone')).toHaveText(/10-15 digits/);
  await expect(page.getByTestId('step-label')).toHaveText('Step 4 of 14');
});
