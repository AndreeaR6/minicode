import { test, expect } from '@playwright/test';
test('worker returns 200 with HTML', async ({ request }) => {
const res = await request.get('/');
expect(res.status()).toBe(200);
expect(res.headers()['content-type']).toContain('text/html');
});
test('page loads without JavaScript errors', async ({ page }) => {
const errors: string[] = [];
page.on('pageerror', (e) => errors.push(e.message));
await page.goto('/');
await page.waitForLoadState('networkidle');
expect(errors, errors.join('\n')).toEqual([]);
});
test('MiniCode has webCssTab and webJsTab in DOM', async ({ page }) => {
await page.goto('/');
await expect(page.locator('#webCssTab')).toHaveCount(1);
await expect(page.locator('#webJsTab')).toHaveCount(1);
});

test('Caiet opens and a new lesson can be written', async ({ page }) => {
await page.goto('/#caiet');
await expect(page.locator('#cai')).toBeVisible();
await page.locator('#caiNew').click();
await expect(page.locator('#cai [data-k="text"]')).toBeVisible();
});

test('Testeaza opens next to the question', async ({ page }) => {
await page.goto('/');
await page.locator('#language').selectOption('interview');
const quiz = page.frameLocator('#preview');
await quiz.locator('[data-a="more"], [data-a="start"], .big').first().click();
await quiz.locator('.tb.try').first().click();
await expect(page.locator('#labPane')).toBeVisible();
});

test('Cauta intrebare finds and opens SoftDeletes', async ({ page }) => {
await page.goto('/');
await page.locator('#language').selectOption('interview');
const quiz = page.frameLocator('#preview');
await quiz.locator('#ivq').fill('soft delete');
await quiz.locator('#ivqr .ist-i').first().click();
await expect(quiz.locator('#app')).toContainText('SoftDeletes');
});

test('Set Laravel Eloquent starts and shows progress', async ({ page }) => {
await page.goto('/');
await page.locator('#language').selectOption('interview');
const quiz = page.frameLocator('#preview');
await quiz.locator('[data-a="set"][data-v="0:0"]').click();
await expect(quiz.locator('.meta')).toContainText('Laravel Eloquent · 1/10');
});
