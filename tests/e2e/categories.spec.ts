import { test, expect } from '@playwright/test';

test.describe('Categories Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/categories/pdf');
  });

  test('should load category page', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('PDF & Documents');
    await expect(page.locator('.category-page__tool-card').first()).toBeVisible();
  });

  test('should filter by subcategory', async ({ page }) => {
    await page.selectOption('#subcategory-filter', 'optimize');
    await expect(page.locator('.category-page__tool-card').first()).toBeVisible();
  });

  test('should sort tools', async ({ page }) => {
    await page.selectOption('#sort-by', 'popular');
    await expect(page.locator('.category-page__tool-card').first()).toBeVisible();
  });

  test('should toggle view mode', async ({ page }) => {
    await page.click('.category-page__view-btn[aria-label="List view"]');
    await expect(page.locator('.category-page__tools--list')).toBeVisible();
    await page.click('.category-page__view-btn[aria-label="Grid view"]');
    await expect(page.locator('.category-page__tools--grid')).toBeVisible();
  });

  test('should show related categories', async ({ page }) => {
    await expect(page.locator('.category-page__related')).toBeVisible();
    await expect(page.locator('.category-page__related-card').first()).toBeVisible();
  });

  test('should navigate to tool from category', async ({ page }) => {
    await page.click('.category-page__tool-card a:first-child');
    await expect(page).toHaveURL(/\/tools\//);
    await expect(page.locator('.tool-workspace__title')).toBeVisible();
  });
});

test.describe('All Categories List', () => {
  test('should load categories index', async ({ page }) => {
    await page.goto('/categories');
    await expect(page.locator('h1')).toContainText('Categories');
  });
});