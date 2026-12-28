import { expect, test } from '@playwright/test';

const viewportWidths = [1920, 1536, 1440, 1366, 1280, 1152, 1093, 1024, 960, 768, 683, 480, 425, 375, 320];
const adminRoutes = [
  ['/dashboard', 'Dashboard'],
  ['/clients', 'Clients'],
  ['/projects', 'Projects'],
  ['/roles', 'Roles'],
  ['/progress', 'Progress'],
  ['/completed', 'Completed'],
  ['/transactions', 'Transactions'],
];

async function expectNoDocumentOverflow(page, label) {
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
  }));

  expect(
    dimensions.document,
    `${label}: document width ${dimensions.document}px exceeds viewport ${dimensions.viewport}px`
  ).toBeLessThanOrEqual(dimensions.viewport + 1);
}

async function expectResponsivePageFlow(page, label) {
  const overflow = await page.evaluate(() => ({
    body: getComputedStyle(document.body).overflowY,
    main: getComputedStyle(document.querySelector('.main-content')).overflowY,
  }));

  expect(overflow.body, `${label}: body must allow vertical page flow`).not.toBe('hidden');
  expect(overflow.main, `${label}: main content must not clip children`).not.toBe('hidden');
}

test('keeps auth and admin pages within the viewport across the requested widths', async ({ page }) => {
  test.setTimeout(180_000);

  await page.goto('/login');
  for (const width of viewportWidths) {
    await page.setViewportSize({ width, height: 900 });

    for (const [path, selector, label] of [
      ['/login', '#loginForm', 'sign in'],
      ['/login?mode=register', '#registerForm', 'registration'],
      ['/forgot-password', '#forgotEmail', 'forgot password'],
      ['/reset-password?token=responsive-audit', '#resetToken', 'reset password'],
    ]) {
      await page.goto(path);
      await expect(page.locator(selector)).toBeVisible();
      await expectNoDocumentOverflow(page, `${label} at ${width}px`);
    }
  }

  await page.goto('/login');

  await page.getByLabel(/email address/i).fill('admin@udyvexa.com');
  await page.getByLabel(/^password$/i).fill('DemoPass1');
  await page.getByRole('button', { name: /sign in to dashboard/i }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  for (const width of viewportWidths) {
    await page.setViewportSize({ width, height: 900 });

    for (const [path, title] of adminRoutes) {
      await page.goto(path);
      await expect(page.locator('#navbarPageTitle')).toHaveText(title);
      await expectNoDocumentOverflow(page, `${path} at ${width}px`);
      if (width <= 1200) await expectResponsivePageFlow(page, `${path} at ${width}px`);
      if (width === 320 && path === '/transactions') {
        const tableSizing = await page.locator('.transaction-table-wrapper').evaluate((element) => ({
          clientWidth: element.clientWidth,
          scrollWidth: element.scrollWidth,
          overflowX: getComputedStyle(element).overflowX,
        }));
        expect(tableSizing.overflowX).toBe('auto');
        expect(tableSizing.scrollWidth).toBeGreaterThan(tableSizing.clientWidth);
      }
      if (width <= 1400 && path === '/transactions') {
        const table = page.locator('.transaction-table-wrapper');
        await expect(table).toHaveCSS('max-height', 'none');
        const lastTransaction = page.locator('.transactions-ag-grid .ag-row').last();
        await lastTransaction.scrollIntoViewIfNeeded();
        await expect(lastTransaction).toBeInViewport();
      }
      if (width <= 1024 && path === '/transactions') {
        const table = page.locator('.transaction-table-wrapper');
        const scrollWidth = await table.evaluate((element) => element.scrollWidth);
        const clientWidth = await table.evaluate((element) => element.clientWidth);
        expect(scrollWidth).toBeGreaterThan(clientWidth);
        await table.evaluate((element) => { element.scrollLeft = element.scrollWidth; });
        await expect(page.locator('.ag-header-cell-text', { hasText: 'Payment Slip' })).toBeInViewport();
      }
    }
  }

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/dashboard');
  await expect(page.locator('#navbarPageTitle')).toHaveText('Dashboard');
  await expect(page.locator('.main-content')).toBeVisible();
  await page.locator('.analytics-chart-card').scrollIntoViewIfNeeded();
  await expect(page.locator('.analytics-chart-card')).toBeInViewport();

  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/dashboard');
  await page.getByRole('button', { name: 'Toggle navigation menu' }).click();
  await page.getByRole('button', { name: 'Settings' }).click();
  const dialog = page.getByRole('dialog', { name: 'Settings' });
  await expect(dialog).toBeVisible();
  const dialogBounds = await dialog.boundingBox();
  expect(dialogBounds).not.toBeNull();
  expect(dialogBounds.x).toBeGreaterThanOrEqual(0);
  expect(dialogBounds.x + dialogBounds.width).toBeLessThanOrEqual(321);
  expect(dialogBounds.y).toBeGreaterThanOrEqual(0);
  expect(dialogBounds.y + dialogBounds.height).toBeLessThanOrEqual(641);
});

test('shows company branding when hovering the logo at zoom-equivalent widths', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel(/email address/i).fill('admin@udyvexa.com');
  await page.getByLabel(/^password$/i).fill('DemoPass1');
  await page.getByRole('button', { name: /sign in to dashboard/i }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  for (const width of [960, 768, 683, 546]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/dashboard');
    await page.locator('#navbarLogo').hover();
    const companyName = page.locator('#navbarLogo .brand-text');
    await expect(companyName).toHaveCSS('opacity', '1');
    await expect.poll(async () => (await companyName.boundingBox())?.width ?? 0)
      .toBeGreaterThan(150);
    await expectNoDocumentOverflow(page, `expanded logo at ${width}px`);
  }

  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto('/dashboard');
  await page.getByRole('button', { name: 'Toggle navigation menu' }).click();
  await expect(page.locator('#sidebar')).toHaveClass(/is-mobile-open/);
  await page.locator('#navbarLogo').hover();
  await expect(page.locator('#navbarLogo .brand-text')).toHaveCSS('opacity', '1');
  await page.locator('#navbarLogo').click();
  await expect(page.locator('#sidebar')).not.toHaveClass(/is-mobile-open/);
  await expect(page.locator('#navbarLogo .brand-text')).toHaveCSS('opacity', '0');
});

test('keeps customer portal pages within the viewport across the requested widths', async ({ page }) => {
  test.setTimeout(180_000);

  await page.goto('/login');
  await page.getByLabel(/email address/i).fill('customer@acme.com');
  await page.getByLabel(/^password$/i).fill('DemoPass1');
  await page.getByRole('button', { name: /sign in to dashboard/i }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  const customerRoutes = [
    ['/dashboard', 'Dashboard'],
    ['/projects', 'Projects'],
    ['/clients', 'Contacts'],
    ['/transactions', 'Transactions'],
    ['/payments', 'Payments'],
  ];

  for (const width of viewportWidths) {
    await page.setViewportSize({ width, height: 900 });
    for (const [path, title] of customerRoutes) {
      await page.goto(path);
      await expect(page.locator('#navbarPageTitle')).toHaveText(title);
      await expectNoDocumentOverflow(page, `customer ${path} at ${width}px`);
      if (width <= 1200) await expectResponsivePageFlow(page, `customer ${path} at ${width}px`);
    }
  }
});
