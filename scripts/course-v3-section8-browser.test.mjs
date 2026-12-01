import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

// Opt in against a local HTTP preview; no browser package is added to the course.
// AS9618_BROWSER_BASE_URL=http://127.0.0.1:8769 AS9618_PLAYWRIGHT_MODULE=/path/to/playwright
const base = process.env.AS9618_BROWSER_BASE_URL;
const browserModule = process.env.AS9618_PLAYWRIGHT_MODULE;
const skip = !base || !browserModule ? 'Set AS9618_BROWSER_BASE_URL and AS9618_PLAYWRIGHT_MODULE for the real-browser check.' : false;

test('vocabulary and ER controls keep their highlighting, handlers and state when enlarged and restored', { skip }, async () => {
  const { chromium } = createRequire(import.meta.url)(browserModule);
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1366, height: 900 }, reducedMotion: 'reduce' });
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const dialog = page.locator('.s8-material-dialog');
    const cases = [
      { id: 's8-entities-and-rows', demo: '.s8-vocabulary-demo', controls: '[data-s8-vocabulary]', action: '[data-s8-vocabulary="field"]', target: 'tbody tr:first-child td:first-of-type', property: 'backgroundColor', value: 'rgb(255, 231, 173)' },
      { id: 's8-library-er', demo: '.s8-er-demo', controls: '[data-s8-er-highlight]', action: '[data-s8-er-highlight="book-copy"]', target: '[data-s8-er-edge="book-copy"]', property: 'stroke', value: 'rgb(182, 107, 32)' },
    ];
    for (const item of cases) {
      await page.goto(new URL(`/course-v3/lesson-042/#${item.id}`, base).href);
      const card = page.locator(`#${item.id}`), demo = page.locator(item.demo);
      const highlighted = () => demo.locator(item.target).evaluate((element, property) => getComputedStyle(element)[property], item.property);
      await demo.locator(item.action).click();
      await page.waitForFunction(({ selector, property, value }) => getComputedStyle(document.querySelector(selector))[property] === value,
        { selector: `${item.demo} ${item.target}`, property: item.property, value: item.value });
      assert.equal(await highlighted(), item.value);
      await card.getByRole('button', { name: 'Enlarge interactive', exact: true }).click();
      assert.equal(await dialog.locator(item.controls).count(), 4, 'All controls must accompany the enlarged material');
      assert.equal(await highlighted(), item.value, 'Ancestor-dependent styling must survive enlargement');
      for (const button of await dialog.locator(item.controls).all()) {
        await button.click();
        assert.equal(await button.getAttribute('aria-pressed'), 'true');
        assert.equal(await dialog.locator(`${item.controls}[aria-pressed="true"]`).count(), 1);
      }
      await dialog.locator(item.action).click();
      await page.keyboard.press('Escape');
      await dialog.waitFor({ state: 'hidden' });
      await card.locator(item.demo).waitFor({ state: 'visible' });
      assert.equal(await card.locator(item.demo).count(), 1, 'Restore the same demo to its card');
      assert.equal(await demo.locator(item.action).getAttribute('aria-pressed'), 'true');
      await page.locator('[data-s8-next]').click();
      await page.locator('[data-s8-prev]').click();
      await demo.locator(item.controls).first().click();
      assert.equal(await demo.locator(item.controls).first().getAttribute('aria-pressed'), 'true', 'Handlers remain active after navigation');
      await page.setViewportSize({ width: 390, height: 844 });
      await card.getByRole('button', { name: 'Enlarge interactive', exact: true }).click();
      await dialog.locator(item.action).click();
      assert.equal(await dialog.locator(item.action).getAttribute('aria-pressed'), 'true');
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      await dialog.getByRole('button', { name: 'Close', exact: true }).click();
      await page.setViewportSize({ width: 1366, height: 900 });
    }
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
});

test('the schema form and its supplied SQL refer to the same Note attribute', { skip }, async () => {
  const { chromium } = createRequire(import.meta.url)(browserModule);
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(new URL('/course-v3/lesson-044/#s8-live-dictionary', base).href);
    await page.locator('#s8-live-dictionary [data-s8-open-dbms][data-panel="schema"]').click();
    const dialog = page.locator('[data-dbms-dialog]');
    const ready = () => page.waitForFunction(() => document.querySelector('[data-dbms-dialog]').getAttribute('aria-busy') === 'false');
    await ready();
    await dialog.locator('[data-dbms-view="schema"] details > summary').click();
    const form = dialog.locator('[data-dbms-form="column"]');
    await form.locator('[name="table"]').selectOption('member');
    await form.getByRole('button', { name: 'Add attribute', exact: true }).click();
    await ready();
    assert.equal(await dialog.locator('[data-dbms-field="status"]').getAttribute('data-error'), 'false');
    await dialog.locator('[data-dbms-panel="dictionary"]').click();
    const rows = dialog.locator('[data-dbms-field="dictionary"] table').first().locator('tbody tr');
    const added = await rows.evaluateAll(elements => elements.map(row => [...row.cells].map(cell => cell.textContent)).filter(cells => cells[0] === 'member' && cells[1].toLowerCase() === 'note'));
    assert.equal(added.length, 1);
    assert.equal(added[0][1], 'note');
    await dialog.locator('[data-dbms-example="dictionary-add-note"]').click();
    await dialog.locator('[data-dbms-action="run"]').click();
    await ready();
    assert.equal(await dialog.locator('[data-dbms-field="status"]').getAttribute('data-error'), 'true');
    assert.match(await dialog.locator('[data-dbms-field="status"]').innerText(), /already exists/);
    await dialog.locator('[data-dbms-panel="dictionary"]').click();
    assert.equal(await rows.evaluateAll(elements => elements.filter(row => row.cells[0].textContent === 'member' && row.cells[1].textContent.toLowerCase() === 'note').length), 1);
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
});

test('the first integrity exercise loads a request without executing it until Run SQL', { skip }, async () => {
  const { chromium } = createRequire(import.meta.url)(browserModule);
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(10000);
    await page.goto(new URL('/course-v3/lesson-042/#s8-referential-integrity', base).href);
    await page.locator('#s8-referential-integrity [data-s8-open-dbms]').click();
    const dialog = page.locator('[data-dbms-dialog]');
    const ready = () => page.waitForFunction(() => document.querySelector('[data-dbms-dialog]').getAttribute('aria-busy') === 'false');
    await ready();
    assert.equal(await dialog.locator('[data-dbms-view="sql"]').isVisible(), true);
    assert.match(await dialog.locator('[data-dbms-field="editor"]').inputValue(), /INSERT INTO Loan VALUES \(207, 99/);
    assert.match(await dialog.locator('[data-dbms-field="example-note"]').innerText(), /not executed/);
    assert.notEqual(await dialog.locator('[data-dbms-field="status"]').getAttribute('data-error'), 'true');
    assert.match(await dialog.locator('[data-dbms-field="results"]').innerText(), /Predict the output/);
    await dialog.locator('[data-dbms-action="run"]').click();
    await ready();
    assert.equal(await dialog.locator('[data-dbms-field="status"]').getAttribute('data-error'), 'true');
    assert.match(await dialog.locator('[data-dbms-field="status"]').innerText(), /foreign-key reference/);
    await dialog.locator('[data-dbms-panel="data"]').click();
    await dialog.locator('[data-dbms-field="table"]').selectOption('loan');
    const ids = await dialog.locator('[data-dbms-field="records"] tbody tr').evaluateAll(rows => rows.map(row => row.cells[0].textContent));
    assert.deepEqual(ids.sort(), ['201', '202', '203', '204', '205']);
  } finally { await browser.close(); }
});
