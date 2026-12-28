import { expect, test } from '@playwright/test';

test.describe('Authentication & RBAC E2E', () => {
  test('registers a new 5-field user and signs back in', async ({ page }) => {
    await page.goto('/login');
    await page.getByRole('button', { name: /new user\? register/i }).click();

    await page.getByLabel(/username/i).fill('Ravi Kumar');
    await page.getByLabel(/email address/i).fill('ravi@udyvexa-test.com');
    await page.getByLabel(/^password$/i).fill('SecurePass1');
    await page.getByRole('textbox', { name: /confirm password/i }).fill('SecurePass1');
    await page.getByLabel(/phone number/i).fill('+91 99001 12233');
    await page.getByRole('button', { name: /register account/i }).click();

    await expect(page.getByRole('status')).toContainText(/registration successful/i);
    await expect(page.getByLabel(/email address/i)).toHaveValue('ravi@udyvexa-test.com');

    await page.getByLabel(/^password$/i).fill('SecurePass1');
    await page.getByRole('button', { name: /sign in to dashboard/i }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
  });

  test('redirects unauthenticated users and blocks Customer from /roles', async ({ page }) => {
    await page.goto('/projects');
    await expect(page).toHaveURL(/\/login/);

    await expect(page.getByRole('radiogroup', { name: /select portal role/i })).toHaveCount(0);
    await page.getByLabel(/email address/i).fill('customer@acme.com');
    await page.getByLabel(/^password$/i).fill('DemoPass1');
    await page.getByRole('button', { name: /sign in to dashboard/i }).click();
    await expect(page).toHaveURL(/\/projects$/);

    await page.goto('/roles');
    await expect(page).toHaveURL(/\/unauthorized$/);
    await expect(page.getByText(/access restricted/i)).toBeVisible();
  });
});
