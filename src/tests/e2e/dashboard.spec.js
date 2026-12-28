import { expect, test } from '@playwright/test';

test.describe('Dashboard & Core Modules E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel(/email address/i).fill('admin@udyvexa.com');
    await page.getByLabel(/^password$/i).fill('DemoPass1');
    await page.getByRole('button', { name: /sign in to dashboard/i }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
  });

  test('filters dashboard metrics by calendar month/year and displays showcase carousel', async ({ page }) => {
    await expect(page.locator('#projectShowcaseBanner')).toBeVisible();
    await expect(page.locator('#dashClientsCount')).toHaveText('120');

    await page.locator('#dashboardDateBtn').click();
    await page.getByRole('button', { name: 'Nov' }).click();
    await expect(page.locator('#dashboardDateLabel')).toContainText('November 2026');
    await expect(page.locator('#dashClientsCount')).toHaveText('107');
  });

  test('navigates across Clients, Projects, Roles, Progress, Completed and toggles theme', async ({ page }) => {
    await page.getByRole('link', { name: /^clients$/i }).click();
    await expect(page.locator('#navbarPageTitle')).toHaveText('Clients');
    await page.getByText('Rahul Kumar').first().click();
    await expect(page.locator('#clientProjectsTitle')).toHaveText('Website Development');

    await page.getByRole('link', { name: /^projects$/i }).click();
    await expect(page.locator('#navbarPageTitle')).toHaveText('Projects');
    await expect(page.getByRole('button', { name: /assign assignment/i })).toBeVisible();

    await page.getByRole('link', { name: /^roles$/i }).click();
    await page.getByRole('button', { name: /view full details for karthik nair/i }).click();
    await expect(page.getByRole('dialog')).toContainText('karthik.nair@udyvexa.com');
    await page.getByRole('button', { name: /^close$/i }).first().click();

    await page.getByRole('link', { name: /^progress$/i }).click();
    await expect(page.getByRole('columnheader', { name: /tasks/i })).toHaveCount(0);

    await page.getByRole('link', { name: /^completed$/i }).click();
    await expect(page.getByText('Assign Date').first()).toBeVisible();

    await page.getByRole('button', { name: /^settings$/i }).click();
    await page.getByRole('radio', { name: /dark/i }).click();
    await expect(page.locator('body')).toHaveClass(/theme-dark/);
    await page.locator('#settingsLogoutBtn').click();
    await expect(page).toHaveURL(/\/login$/);
  });

  test('keeps the sidebar and navigation aligned on tablet and phone widths', async ({ page }) => {
    const sidebar = page.locator('#sidebar');

    for (const [width, height, destination] of [
      [820, 900, 'roles'],
      [390, 844, 'projects'],
    ]) {
      await page.setViewportSize({ width, height });
      await page.getByRole('button', { name: 'Toggle navigation menu' }).click();
      await expect(sidebar).toHaveClass(/is-mobile-open/);
      await page.getByRole('link', { name: new RegExp(`^${destination}$`, 'i') }).click();

      await expect(page.locator('#navbarPageTitle')).toHaveText(
        destination[0].toUpperCase() + destination.slice(1)
      );
      await expect(sidebar).not.toHaveClass(/is-mobile-open/);
    }
  });
});
