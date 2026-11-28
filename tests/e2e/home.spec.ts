import { test, expect } from '@playwright/test';

test.describe('Homepage', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should load homepage with hero section', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('TOOLNOVA');
    await expect(page.locator('.hero__tagline')).toContainText('One Universe. Every Tool You Need.');
  });

  test('should have working navigation', async ({ page }) => {
    await expect(page.locator('nav[aria-label="Main navigation"]')).toBeVisible();
    await expect(page.locator('a[href="/tools"]')).toBeVisible();
    await expect(page.locator('a[href="/categories"]')).toBeVisible();
  });

  test('should display featured tools', async ({ page }) => {
    await expect(page.locator('#featured-title')).toBeVisible();
    await expect(page.locator('.featured__card').first()).toBeVisible();
  });

  test('should display trending tools', async ({ page }) => {
    await expect(page.locator('#trending-title')).toBeVisible();
    await expect(page.locator('.trending__item').first()).toBeVisible();
  });

  test('should display trust section', async ({ page }) => {
    await expect(page.locator('#trust-title')).toBeVisible();
    await expect(page.locator('.trust__card').first()).toBeVisible();
  });

  test('should navigate to tools page', async ({ page }) => {
    await page.click('a[href="/tools"]');
    await expect(page).toHaveURL(/\/tools/);
    await expect(page.locator('h1')).toContainText('All Tools');
  });

  test('should navigate to categories page', async ({ page }) => {
    await page.click('a[href="/categories"]');
    await expect(page).toHaveURL(/\/categories/);
  });

  test('should have search input', async ({ page }) => {
    const searchInput = page.locator('#hero-search');
    await expect(searchInput).toBeVisible();
    await searchInput.fill('pdf');
    await expect(searchInput).toHaveValue('pdf');
  });

  test('should navigate to search results', async ({ page }) => {
    await page.fill('#hero-search', 'pdf');
    await page.click('.hero__search-btn');
    await expect(page).toHaveURL(/\/search/);
  });
});

test.describe('Mobile Navigation', () => {
  test.use({ viewport: { width: 375, height: 667 } });

  test('should show mobile menu button', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.header__mobile-btn')).toBeVisible();
  });

  test('should open mobile menu on click', async ({ page }) => {
    await page.goto('/');
    await page.click('.header__mobile-btn');
    await expect(page.locator('.header__nav--open')).toBeVisible();
  });
});