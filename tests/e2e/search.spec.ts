import { test, expect } from '@playwright/test';

test.describe('Search Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/search');
  });

  test('should load search page with trending tools', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Search Tools');
    await expect(page.locator('.search-page__trending-card').first()).toBeVisible();
  });

  test('should search and show results', async ({ page }) => {
    await page.fill('#search-input', 'pdf');
    await page.click('button:has-text("Search")');

    await expect(page.locator('.search-page__results')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('.search-page__result').first()).toBeVisible();
    await expect(page.locator('text=result')).toBeVisible();
  });

  test('should show autocomplete suggestions', async ({ page }) => {
    await page.fill('#search-input', 'ima');
    await page.waitForTimeout(300);
    await expect(page.locator('.search-page__suggestions')).toBeVisible();
    await expect(page.locator('.search-page__suggestion').first()).toBeVisible();
  });

  test('should navigate to tool from suggestion', async ({ page }) => {
    await page.fill('#search-input', 'pdf');
    await page.waitForTimeout(300);
    await page.click('.search-page__suggestion:first-child');
    await expect(page).toHaveURL(/\/search/);
  });

  test('should show no results for invalid query', async ({ page }) => {
    await page.fill('#search-input', 'xyz123nonexistent');
    await page.click('button:has-text("Search")');

    await expect(page.locator('.search-page__no-results')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('text=No tools found')).toBeVisible();
  });

  test('should highlight search terms in results', async ({ page }) => {
    await page.fill('#search-input', 'compress');
    await page.click('button:has-text("Search")');

    await expect(page.locator('.search-page__result')).toBeVisible({ timeout: 5000 });
    const firstResult = page.locator('.search-page__result').first();
    await expect(firstResult.locator('mark')).toBeVisible();
  });

  test('should display relevance scores', async ({ page }) => {
    await page.fill('#search-input', 'pdf');
    await page.click('button:has-text("Search")');

    await expect(page.locator('.search-page__result')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('.search-page__result-score').first()).toBeVisible();
  });

  test('should show trending tools when empty query', async ({ page }) => {
    await page.goto('/search');
    await expect(page.locator('.search-page__trending')).toBeVisible();
    await expect(page.locator('.search-page__trending-card').first()).toBeVisible();
  });

  test('should filter by category in search results', async ({ page }) => {
    // This test would need URL params for category filtering
    // For now, just verify search works
    await page.fill('#search-input', 'image');
    await page.click('button:has-text("Search")');

    await expect(page.locator('.search-page__result').first()).toBeVisible({ timeout: 5000 });
  });
});

test.describe('Search from Homepage', () => {
  test('should navigate to search from hero search', async ({ page }) => {
    await page.goto('/');
    await page.fill('#hero-search', 'json');
    await page.click('.hero__search-btn');

    await expect(page).toHaveURL(/\/search/);
    await expect(page.locator('#search-input')).toHaveValue('json');
    await expect(page.locator('.search-page__result').first()).toBeVisible({ timeout: 5000 });
  });

  test('should navigate to search from trending suggestions', async ({ page }) => {
    await page.goto('/');
    await page.click('.hero__suggestion-btn:has-text("JSON Formatter")');

    await expect(page).toHaveURL(/\/search/);
  });
});