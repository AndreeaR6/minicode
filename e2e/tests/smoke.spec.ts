import { test, expect } from '@playwright/test';
/* sincronizarea e imitata: testele nu scriu in datele reale */
test.beforeEach(async ({ page }) => {
let store: string | null = null;
await page.route('**/api/mini', async (route) => {
await new Promise((r) => setTimeout(r, 500));
const method = route.request().method();
if (method === 'GET') return store === null ? route.fulfill({ status: 404, json: { error: 'nu exista' } }) : route.fulfill({ status: 200, contentType: 'application/json', body: store });
store = method === 'PUT' ? route.request().postData() : null;
return route.fulfill({ json: { ok: true } });
});
});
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
await quiz.locator('[data-a="more"], [data-a="start"]').first().click();
if ((page.viewportSize()?.width ?? 0) < 821) await quiz.locator('.tb.try').first().click();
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

test('Interviu real starts with timer and ends with a grade', async ({ page }) => {
await page.goto('/');
await page.locator('#language').selectOption('interview');
const quiz = page.frameLocator('#preview');
await quiz.locator('[data-a="exam"]').click();
await expect(quiz.locator('#exc')).toBeVisible();
for (let i = 0; i < 9; i++) await quiz.locator('[data-a="exgo"][data-v="1"]').click();
await quiz.locator('[data-a="exend"]').click();
await expect(quiz.locator('.done h2')).toContainText('Nota: 0/10');
});

test('SoftDeletes shows simple code examples with copy button', async ({ page }) => {
await page.goto('/');
await page.locator('#language').selectOption('interview');
const quiz = page.frameLocator('#preview');
await quiz.locator('#ivq').fill('soft delete');
await quiz.locator('#ivqr .ist-i').first().click();
await quiz.locator('.opt').first().click();
await expect(quiz.locator('.exm')).toHaveCount(2);
await quiz.locator('.exm [data-a="copy"]').first().click();
await expect(quiz.locator('.exm [data-a="copy"]').first()).toContainText('Copiat');
});

test('Laravel 12 runs SoftDeletes in the browser', async ({ page }) => {
test.setTimeout(90000);
await page.goto('/');
await page.locator('#language').selectOption('laravel');
await expect(page.frameLocator('#preview').locator('pre').first()).toContainText('delete()        vizibile: 0   în tabel: 1', { timeout: 60000 });
});

test('Python requests gets an answer from the PHP file', async ({ page }) => {
test.setTimeout(120000);
await page.goto('/');
await page.locator('#language').selectOption('pyphp');
await page.locator('#runBtn').click();
await expect(page.frameLocator('#preview').locator('body')).toContainText('Ana - ana@test.ro', { timeout: 90000 });
});

test('Matematica and Swift sets exist and at most one SEO / marketing question per day', async ({ page }) => {
await page.goto('/');
await page.locator('#language').selectOption('interview');
const quiz = page.frameLocator('#preview');
await expect(quiz.locator('[data-a="set"]', { hasText: 'Matematică 1' })).toHaveCount(1);
await expect(quiz.locator('[data-a="set"]', { hasText: 'Swift / iOS 1' })).toHaveCount(1);
const today = quiz.locator('details.ist', { hasText: 'Întrebările de azi' }).locator('.ist-i');
await expect(today.first()).toBeVisible();
const seo = (await today.allInnerTexts()).filter((t) => /🔎|📈|🎤/u.test(t));
expect(seo.length).toBeLessThanOrEqual(1);
});

test('Interviu real has a live editor that does not show the answer', async ({ page }) => {
test.setTimeout(60000);
await page.goto('/');
await page.locator('#language').selectOption('interview');
const quiz = page.frameLocator('#preview');
await quiz.locator('[data-a="exam"]').click();
if (!(await page.locator('#labPane').isVisible())) await quiz.locator('.tb.try').click();
await expect(page.locator('#labPane')).toBeVisible();
await page.locator('#labTxt').click();
await expect(page.locator('#erFrame')).toBeVisible();
await page.locator('#labTxt').click();
await expect(page.locator('#labFrame')).toBeVisible();
});

test('Panel runs SQL, React and Laravel next to the question', async ({ page }, info) => {
test.skip(info.project.name === 'mobile', 'same code, checked on desktop');
test.setTimeout(150000);
await page.goto('/');
await page.locator('#language').selectOption('interview');
const quiz = page.frameLocator('#preview');
const lab = page.frameLocator('#labFrame');
const out = lab.frameLocator('#preview');
const open = async (text: string) => {
await page.reload();
await page.locator('#language').selectOption('interview');
await quiz.locator('#ivq').fill(text);
await quiz.locator('#ivqr .ist-i').first().click();
await quiz.locator('.tb.try').first().click();
};
await open('al doilea cel mai mare salariu distinct');
await expect(out.locator('body')).toContainText('emp 7', { timeout: 30000 });
await expect(lab.locator('.CodeMirror').first()).toContainText('Scrie aici');
await open('WHERE coloana = NULL');
await expect(out.locator('body')).toContainText('emp 7', { timeout: 30000 });
await lab.locator('#runBtn').click();
await expect(out.locator('body')).toContainText('Rezultat 1');
await open('useEffect fara array de dependente');
await expect(out.locator('body')).toContainText('Ce crezi');
await lab.locator('#runBtn').click();
await expect(out.locator('body')).toContainText('a = 0', { timeout: 30000 });
await open('safe delete stergere logica');
await lab.locator('#runBtn').click();
await expect(out.locator('body')).toContainText('vizibile', { timeout: 60000 });
});

test('Interviu real puts code and result side by side with values to try', async ({ page }, info) => {
test.skip(info.project.name === 'mobile', 'narrow layout is different');
await page.goto('/');
await page.locator('#language').selectOption('interview');
await page.frameLocator('#preview').locator('[data-a="exam"]').click();
await expect(page.locator('#workspace.sus')).toHaveCount(1);
await expect(page.frameLocator('#labFrame').locator('#resSize')).toContainText('×');
});

test('Panel runs PHP with a database and keeps lines apart', async ({ page }, info) => {
test.skip(info.project.name === 'mobile', 'same code, checked on desktop');
test.setTimeout(120000);
await page.goto('/');
const quiz = page.frameLocator('#preview');
const lab = page.frameLocator('#labFrame');
const out = lab.frameLocator('#preview');
const run = async (text: string) => {
await page.reload();
await page.locator('#language').selectOption('interview');
await quiz.locator('#ivq').fill(text);
await quiz.locator('#ivqr .ist-i').first().click();
await quiz.locator('.tb.try').first().click();
await expect(out.locator('body')).toContainText(/Ce crezi|Ce lipse/, { timeout: 30000 });
await lab.locator('#runBtn').click();
};
await run('bindParam bindValue');
await expect(out.locator('body')).toContainText('bindParam: 99', { timeout: 60000 });
expect((await out.locator('body').innerText()).trim().split('\n').length).toBeGreaterThan(1);
await run('strict_types');
await expect(out.locator('body')).toContainText('TypeError', { timeout: 60000 });
await run('wp search-replace');
await expect(out.locator('body')).toContainText('nu se mai poate citi', { timeout: 60000 });
await run('scoped() in Laravel');
await expect(out.locator('body')).toContainText('cererea 2: nr 2, nr 2', { timeout: 60000 });
});

test('Typing in search survives the online sync', async ({ page }) => {
test.setTimeout(60000);
await page.goto('/');
await page.locator('#language').selectOption('interview');
const quiz = page.frameLocator('#preview');
await quiz.locator('#ivq').fill('soft delete');
await quiz.locator('#ivqr .ist-i').first().click();
await quiz.locator('.opt').first().click();
await expect(page.locator('#cloudStatus')).toContainText('salvat online', { timeout: 20000 });
await page.reload();
await page.locator('#language').selectOption('interview');
await quiz.locator('#ivq').click();
await page.keyboard.type('useEffect dependente', { delay: 120 });
await expect(quiz.locator('#ivq')).toHaveValue('useEffect dependente');
await expect(quiz.locator('#ivqr .ist-i').first()).toBeVisible();
});

test('Panel runs Python, jQuery and Tailwind examples made for the question', async ({ page }, info) => {
test.skip(info.project.name === 'mobile', 'same code, checked on desktop');
test.setTimeout(150000);
const quiz = page.frameLocator('#preview');
const lab = page.frameLocator('#labFrame');
const out = lab.frameLocator('#preview');
const run = async (text: string) => {
await page.goto('/');
await page.locator('#language').selectOption('interview');
await quiz.locator('#ivq').fill(text);
await quiz.locator('#ivqr .ist-i').first().click();
await quiz.locator('.tb.try').first().click();
await expect(out.locator('body')).toContainText(/Ce crezi|Ce lipse/, { timeout: 30000 });
await lab.locator('#runBtn').click();
};
await run('objects.get filter Django ORM');
await expect(out.locator('body')).toContainText('MultipleObjectsReturned', { timeout: 90000 });
await run('document ready window load');
await expect(out.locator('#jurnal li')).toHaveCount(3, { timeout: 30000 });
await expect(out.locator('#jurnal li').nth(1)).toContainText('ready');
await expect(out.locator('#jurnal li').nth(2)).toContainText('load');
await run('grid flex Tailwind');
await expect(out.locator('#r')).toContainText('display: grid', { timeout: 30000 });
});
