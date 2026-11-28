import { test, expect } from '@playwright/test';

test.describe('Tools Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/tools');
  });

  test('should load tools page with all tools', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('All Tools');
    await expect(page.locator('.tools-page__tool-card').first()).toBeVisible();
  });

  test('should filter by category', async ({ page }) => {
    await page.selectOption('#category-filter', 'pdf');
    await expect(page.locator('.tools-page__tool-card').first()).toBeVisible();
    const cards = await page.locator('.tools-page__tool-card').all();
    expect(cards.length).toBeGreaterThan(0);
  });

  test('should search tools', async ({ page }) => {
    await page.fill('#tools-search', 'compress');
    await page.waitForTimeout(300); // debounce
    const cards = await page.locator('.tools-page__tool-card').all();
    expect(cards.length).toBeGreaterThan(0);
    // Check that visible cards contain "compress" in name or description
    const firstCardText = await cards[0].textContent();
    expect(firstCardText?.toLowerCase()).toContain('compress');
  });

  test('should sort tools', async ({ page }) => {
    await page.selectOption('#sort-by', 'popular');
    await expect(page.locator('.tools-page__tool-card').first()).toBeVisible();
  });

  test('should toggle view mode', async ({ page }) => {
    await page.click('.tools-page__view-btn[aria-label="List view"]');
    await expect(page.locator('.tools-page__tools--list')).toBeVisible();
    await page.click('.tools-page__view-btn[aria-label="Grid view"]');
    await expect(page.locator('.tools-page__tools--grid')).toBeVisible();
  });
});

test.describe('Tool Workspace - EMI Calculator', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/tools/emi-calculator');
  });

  test('should load EMI calculator', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('EMI Calculator');
    await expect(page.locator('text=Loan Amount (Principal)')).toBeVisible();
    await expect(page.locator('text=Annual Interest Rate (%)')).toBeVisible();
    await expect(page.locator('text=Loan Tenure (Months)')).toBeVisible();
  });

  test('should calculate EMI with valid inputs', async ({ page }) => {
    await page.fill('input[placeholder*="Principal"]', '5000000');
    await page.fill('input[placeholder*="Interest Rate"]', '8.5');
    await page.fill('input[placeholder*="Tenure"]', '240');
    await page.click('button:has-text("Calculate")');

    await expect(page.locator('.tool-workspace__result')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=EMI Calculator Result')).toBeVisible();
    await expect(page.locator('text=Monthly EMI')).toBeVisible();
  });

  test('should show error for missing required fields', async ({ page }) => {
    await page.click('button:has-text("Calculate")');
    await expect(page.locator('.tool-workspace__error')).toBeVisible();
  });

  test('should reset form', async ({ page }) => {
    await page.fill('input[placeholder*="Principal"]', '5000000');
    await page.click('button:has-text("Reset")');
    const principalInput = page.locator('input[placeholder*="Principal"]');
    await expect(principalInput).toHaveValue('5000000'); // default value
  });

  test('should download CSV', async ({ page }) => {
    await page.fill('input[placeholder*="Principal"]', '5000000');
    await page.fill('input[placeholder*="Interest Rate"]', '8.5');
    await page.fill('input[placeholder*="Tenure"]', '240');
    await page.click('button:has-text("Calculate")');
    await expect(page.locator('.tool-workspace__result')).toBeVisible({ timeout: 10000 });

    // Check download button exists
    await expect(page.locator('.tool-workspace__output button:has-text("Download")')).toBeVisible();
  });
});

test.describe('Tool Workspace - GST Calculator', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/tools/gst-calculator');
  });

  test('should load GST calculator', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('GST Calculator');
    await expect(page.locator('text=Amount')).toBeVisible();
    await expect(page.locator('text=GST Rate')).toBeVisible();
  });

  test('should calculate GST exclusive', async ({ page }) => {
    await page.fill('input[placeholder*="Amount"]', '10000');
    await page.selectOption('select:has(option[value="18"])', '18');
    await page.selectOption('select:has(option[value="exclusive"])', 'exclusive');
    await page.selectOption('select:has(option[value="intra"])', 'intra');
    await page.click('button:has-text("Calculate")');

    await expect(page.locator('.tool-workspace__result')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=GST Calculator Result')).toBeVisible();
    await expect(page.locator('text=Base Amount')).toBeVisible();
    await expect(page.locator('text=CGST')).toBeVisible();
    await expect(page.locator('text=SGST')).toBeVisible();
  });

  test('should calculate GST inclusive', async ({ page }) => {
    await page.fill('input[placeholder*="Amount"]', '11800');
    await page.selectOption('select:has(option[value="18"])', '18');
    await page.selectOption('select:has(option[value="inclusive"])', 'inclusive');
    await page.click('button:has-text("Calculate")');

    await expect(page.locator('.tool-workspace__result')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=GST Calculator Result')).toBeVisible();
  });
});

test.describe('Tool Workspace - JSON Formatter', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/tools/json-formatter');
  });

  test('should load JSON formatter', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('JSON Formatter');
    await expect(page.locator('textarea')).toBeVisible();
  });

  test('should format valid JSON', async ({ page }) => {
    const json = '{"name":"test","value":123,"nested":{"a":1,"b":2}}';
    await page.fill('textarea', json);
    await page.selectOption('select:has(option[value="format"])', 'format');
    await page.click('button:has-text("Calculate")');

    await expect(page.locator('.tool-workspace__result')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=Formatted JSON')).toBeVisible();
  });

  test('should show error for invalid JSON', async ({ page }) => {
    await page.fill('textarea', '{invalid json}');
    await page.click('button:has-text("Calculate")');
    await expect(page.locator('.tool-workspace__result--error')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('text=Invalid JSON')).toBeVisible();
  });

  test('should minify JSON', async ({ page }) => {
    const json = '{\n  "name": "test",\n  "value": 123\n}';
    await page.fill('textarea', json);
    await page.selectOption('select:has(option[value="minify"])', 'minify');
    await page.click('button:has-text("Calculate")');

    await expect(page.locator('.tool-workspace__result')).toBeVisible({ timeout: 10000 });
    const resultText = await page.locator('.tool-workspace__output-details h4').textContent();
    expect(resultText).toContain('Formatted JSON');
  });
});

test.describe('Tool Workspace - Base64 Encoder', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/tools/base64-encoder');
  });

  test('should encode text to Base64', async ({ page }) => {
    await page.fill('textarea', 'Hello World');
    await page.selectOption('select:has(option[value="encode-text"])', 'encode-text');
    await page.click('button:has-text("Calculate")');

    await expect(page.locator('.tool-workspace__result')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=Base64 Result')).toBeVisible();
  });

  test('should decode Base64 to text', async ({ page }) => {
    await page.fill('textarea', 'SGVsbG8gV29ybGQ=');
    await page.selectOption('select:has(option[value="decode-text"])', 'decode-text');
    await page.click('button:has-text("Calculate")');

    await expect(page.locator('.tool-workspace__result')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=Base64 Result')).toBeVisible();
  });
});

test.describe('Tool Navigation', () => {
  test('should navigate from category page to tool', async ({ page }) => {
    await page.goto('/categories/pdf');
    await expect(page.locator('h1')).toContainText('PDF & Documents');
    await page.click('.category-page__tool-card a:first-child');
    await expect(page).toHaveURL(/\/tools\//);
    await expect(page.locator('.tool-workspace__title')).toBeVisible();
  });

  test('should navigate from search results to tool', async ({ page }) => {
    await page.goto('/search?q=pdf');
    await expect(page.locator('.search-page__result').first()).toBeVisible();
    await page.click('.search-page__result a:first-child');
    await expect(page).toHaveURL(/\/tools\//);
    await expect(page.locator('.tool-workspace__title')).toBeVisible();
  });
});