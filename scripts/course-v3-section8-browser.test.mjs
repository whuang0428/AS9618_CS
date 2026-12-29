import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

// Only the published chapter and two lesson bookmarks are available on disk.
// AS9618_PLAYWRIGHT_MODULE=/path/to/playwright node --test scripts/course-v3-section8-browser.test.mjs
const browserModule = process.env.AS9618_PLAYWRIGHT_MODULE;
const skip = browserModule ? false : 'Set AS9618_PLAYWRIGHT_MODULE for the offline Chrome check.';
let browser, base, copy;
before(async () => {
  if (skip) return;
  copy = mkdtempSync(join(tmpdir(), 'as9618-s8-bookmarks-'));
  base = pathToFileURL(copy + '/');
  for (const dir of ['section-8', 'lesson-042', 'lesson-044']) {
    cpSync(new URL('../web/course-v3/' + dir, import.meta.url), join(copy, dir), { recursive: true });
  }
  const { chromium } = createRequire(import.meta.url)(browserModule);
  browser = await chromium.launch({ channel: 'chrome', headless: true, chromiumSandbox: true });
});
after(async () => {
  await browser?.close();
  if (copy) rmSync(copy, { recursive: true, force: true });
});

function offlineTest(name, exercise) {
  test(name, { skip }, async () => {
    const context = await browser.newContext({
      offline: true, viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce',
    });
    context.setDefaultTimeout(10000);
    const errors = [];
    context.on('page', page => page.on('pageerror', error => errors.push(error.message)));
    context.on('request', request => { if (/^https?:/.test(request.url())) errors.push(request.url()); });
    try {
      await exercise(await context.newPage());
      assert.deepEqual(errors, []);
    } finally { await context.close(); }
  });
}

async function bookmark(page, lesson, id, slide) {
  const entry = new URL('lesson-0' + lesson + '/index.html', base);
  await page.goto(entry.href + '#' + id, { waitUntil: 'commit' });
  await page.waitForURL(new URL('section-8/index.html#' + slide, base).href);
  assert.equal(await page.locator('#stage').getAttribute('data-slide'), slide);
  return entry;
}

const ready = page => page.locator('[data-dbms-dialog][aria-busy="false"]').waitFor({ timeout: 48000 });
const field = (page, name) => page.locator(`[data-dbms-field="${name}"]`);
const panel = (page, name) => page.locator(`[data-dbms-panel="${name}"]`).click();

async function openWorkbench(page, lesson, id, slide, tab, example) {
  const entry = await bookmark(page, lesson, id, slide);
  await page.goto(entry.href + '?view=reading#' + id, { waitUntil: 'commit' });
  await page.waitForURL(new URL(`section-8/reading/lesson-0${lesson}/index.html?view=reading#${id}`, base).href);
  const [workbench] = await Promise.all([
    page.context().waitForEvent('page'),
    page.locator(`#${id} [data-s8-open-dbms][data-panel="${tab}"]`).click(),
  ]);
  await ready(workbench);
  assert.equal(workbench.url(), new URL(`section-8/workbench/index.html?panel=${tab}&example=${example}`, base).href);
  assert.equal(await workbench.evaluate(() => window.opener === null), true);
  assert.equal(await workbench.locator(`[data-dbms-view="${tab}"]`).isVisible(), true);
  assert.equal(await field(workbench, 'status').getAttribute('data-error'), 'false');
  assert.match(await field(workbench, 'example-note').textContent(), /not executed/);
  return workbench;
}

offlineTest('vocabulary and ER controls keep their highlighting, handlers and state when enlarged and restored', async page => {
  await bookmark(page, 42, 's8-entities-and-rows', 'entities');
  const stage = page.locator('#stage');
  await stage.locator('[data-pick="member"][data-value="3"]').click();
  await stage.locator('[data-pick="field"][data-value="2"]').click();
  assert.equal(await stage.locator('.cx-focus').count(), 0);
  for (let i=0; i<3; i++) await page.keyboard.press('ArrowRight');
  assert.equal(await stage.locator('.cx-focus').textContent(), 'chen@school.example');
  await bookmark(page, 42, 's8-library-er', 'library-er');
  for (let i=0; i<4; i++) await page.locator('#next').click();
  await stage.locator('[data-pick="edge"][data-value="3"]').click();
  assert.match(await stage.innerText(), /Copy.BookID may repeat. Fork at Copy/);
  assert.deepEqual(await stage.locator('.cx-matches tbody td:last-child').allTextContents(), ['101','102']);
  await page.locator('#stage a[href$="#s8-library-er"]').click();
  await page.frameLocator('#reader-page').locator('#s8-library-er').waitFor();
  const reading = page.frames().find(frame => frame.url().endsWith('/reading/lesson-042/index.html#s8-library-er'));
  assert.ok(reading, 'The slide opens the original ER controls in the embedded reading');
  const dialog = reading.locator('.s8-material-dialog');
  const cases = [
    { id: 's8-library-er', demo: '.s8-er-demo', controls: '[data-s8-er-highlight]', action: '[data-s8-er-highlight="book-copy"]', target: '[data-s8-er-edge="book-copy"]', property: 'stroke', value: 'rgb(182, 107, 32)' },
    { id: 's8-entities-and-rows', demo: '.s8-vocabulary-demo', controls: '[data-s8-vocabulary]', action: '[data-s8-vocabulary="field"]', target: 'tbody tr:first-child td:first-of-type', property: 'backgroundColor', value: 'rgb(255, 231, 173)' },
  ];
  for (const item of cases) {
    if (item.id === 's8-entities-and-rows') {
      await reading.locator('.s8-directory > summary').click();
      await reading.locator('.s8-directory a[href="#s8-1-2"]').click();
    }
    const card = reading.locator(`#${item.id}`), demo = reading.locator(item.demo);
    const highlighted = () => demo.locator(item.target).evaluate((element, property) => getComputedStyle(element)[property], item.property);
    await demo.locator(item.action).click();
    await reading.waitForFunction(({ selector, property, value }) => getComputedStyle(document.querySelector(selector))[property] === value,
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
    await reading.locator('[data-s8-next]').click();
    await reading.locator('[data-s8-prev]').click();
    await demo.locator(item.controls).first().click();
    assert.equal(await demo.locator(item.controls).first().getAttribute('aria-pressed'), 'true', 'Handlers remain active after navigation');
    await page.setViewportSize({ width: 390, height: 844 });
    await card.getByRole('button', { name: 'Enlarge interactive', exact: true }).click();
    await dialog.locator(item.action).click();
    assert.equal(await dialog.locator(item.action).getAttribute('aria-pressed'), 'true');
    assert.equal(await reading.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await dialog.getByRole('button', { name: 'Close', exact: true }).click();
    await page.setViewportSize({ width: 1280, height: 720 });
  }
  await page.locator('#reader .close').click();
  assert.equal(await page.locator('#stage').getAttribute('data-slide'), 'library-er');
  assert.equal(await stage.getAttribute('data-frame'), '4');
  assert.equal(await stage.locator('[data-pick="edge"][aria-pressed="true"]').getAttribute('data-value'), '3');
});

offlineTest('the schema form and its supplied SQL refer to the same Note attribute', async page => {
  const db = await openWorkbench(page, 44, 's8-live-dictionary', 'dictionary', 'schema', 'dictionary-add-note');
  const notes = () => field(db, 'dictionary').locator('table').first().locator('tbody tr').evaluateAll(rows =>
    rows.map(row => [...row.cells].map(cell => cell.textContent))
      .filter(cells => cells[0] === 'member' && cells[1].toLowerCase() === 'note'));
  assert.deepEqual(await notes(), []);
  await db.locator('[data-dbms-view="schema"] details > summary').click();
  const form = db.locator('[data-dbms-form="column"]');
  await form.locator('[name="table"]').selectOption('member');
  assert.equal(await form.locator('[name="column"]').inputValue(), 'Note');
  await form.getByRole('button', { name: 'Add attribute', exact: true }).click();
  await ready(db);
  assert.equal(await field(db, 'status').getAttribute('data-error'), 'false');
  await panel(db, 'dictionary');
  const added = await notes();
  assert.equal(added.length, 1);
  assert.deepEqual(added[0].slice(0, 5), ['member', 'note', 'character varying', '80', 'YES']);
  await db.locator('[data-dbms-example="dictionary-add-note"]').click();
  assert.match(await field(db, 'editor').inputValue(), /ALTER TABLE Member ADD Note VARCHAR\(80\)/);
  await db.locator('[data-dbms-action="run"]').click();
  await ready(db);
  assert.equal(await field(db, 'status').getAttribute('data-error'), 'true');
  assert.match(await field(db, 'status').innerText(), /already exists/);
  await panel(db, 'dictionary');
  assert.deepEqual(await notes(), added);

  // A bookmarked DBMS tab should reopen the saved copy, with no second Note.
  await db.goto(new URL('lesson-044/index.html#s8-dbms-tab-dictionary', base).href, { waitUntil: 'commit' });
  await db.waitForURL(new URL('section-8/workbench/index.html?panel=dictionary', base).href);
  await ready(db);
  assert.equal(await db.locator('[data-dbms-view="dictionary"]').isVisible(), true);
  assert.deepEqual(await notes(), added);
});

offlineTest('the first integrity exercise loads a request without executing it until Run SQL', async page => {
  const db = await openWorkbench(page, 42, 's8-referential-integrity', 'foreign', 'sql', 'integrity-orphan');
  const loans = async () => {
    await panel(db, 'data');
    await field(db, 'table').selectOption('loan');
    return field(db, 'records').locator('tbody tr').evaluateAll(rows =>
      rows.map(row => [...row.cells].map(cell => cell.textContent)));
  };
  assert.match(await field(db, 'editor').inputValue(), /INSERT INTO Loan VALUES \(207, 99/);
  assert.match(await field(db, 'results').innerText(), /Select Run SQL to execute/);
  const before = await loans();
  assert.deepEqual(before.map(row => row[0]).sort(), ['201', '202', '203', '204', '205']);
  await panel(db, 'sql');
  await db.locator('[data-dbms-action="run"]').click();
  await ready(db);
  assert.equal(await field(db, 'status').getAttribute('data-error'), 'true');
  assert.match(await field(db, 'status').innerText(), /foreign-key reference/);
  assert.deepEqual(await loans(), before);
});
