import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const base = process.env.AS9618_BROWSER_BASE_URL;
const browserModule = process.env.AS9618_PLAYWRIGHT_MODULE;
const skip = !base || !browserModule ? 'Set the preview URL and Playwright module for Chrome checks.' : false;

async function expectTranslation(page, target, touch = false) {
  await target.scrollIntoViewIfNeeded();
  if (touch) await target.tap();
  else await target.hover();
  const tip = page.locator('#s7-translation-tooltip');
  await tip.waitFor({ state: 'visible' });
  await page.waitForTimeout(250);
  assert.equal(await tip.isVisible(), true, 'A pending scroll or disclosure event must not dismiss the new translation.');
  assert.equal(await tip.innerText(), await target.getAttribute('data-s7-translation'));
  const bounds = await tip.boundingBox();
  const viewport = page.viewportSize();
  assert.ok(bounds.x >= 0 && bounds.y >= 0 && bounds.x + bounds.width <= viewport.width + 1 && bounds.y + bounds.height <= viewport.height + 1, JSON.stringify(bounds));
  return tip;
}

for (const viewport of [{ width: 1366, height: 768 }, { width: 1920, height: 1080 }, { width: 390, height: 844 }]) {
  test(`7.1.1 Chinese reading help at ${viewport.width}px preserves reading and disclosure state`, { skip }, async () => {
    const browser = await createRequire(import.meta.url)(browserModule).chromium.launch({ channel: 'chrome', headless: true });
    try {
      const touch = viewport.width < 600;
      const page = await browser.newPage({ viewport, hasTouch: touch, reducedMotion: 'reduce' });
      page.setDefaultTimeout(10000);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(new URL('/course-v3/lesson-038/#s7-bcs', base).href);
      const tip = page.locator('#s7-translation-tooltip');
      await tip.waitFor({ state: 'attached' });
      assert.equal(await tip.isVisible(), false);
      const paragraph = page.locator('#s7-bcs > p[data-s7-translation]');
      const english = await paragraph.innerText();
      await expectTranslation(page, paragraph, touch);
      assert.match(await tip.innerText(), /专业组织/);
      assert.equal(await paragraph.innerText(), english);
      if (!touch) {
        await tip.hover();
        await page.waitForTimeout(250);
        assert.equal(await tip.isVisible(), true, 'Moving onto the Chinese text keeps it readable.');
      }
      await page.keyboard.press('Escape');
      await tip.waitFor({ state: 'hidden' });
      // A touch tap already focused this paragraph. Focus support means entering
      // it again, not calling focus() while it remains the active element.
      await paragraph.evaluate(element => element.blur());
      await paragraph.focus();
      await tip.waitFor({ state: 'visible' });
      const before = await page.evaluate(() => location.hash);
      await page.keyboard.press('ArrowRight');
      assert.equal(await page.evaluate(() => location.hash), before, 'Reading focus must not advance the lesson.');
      await page.keyboard.press('Escape');
      await tip.waitFor({ state: 'hidden' });

      await page.locator('[data-s7-next]').click();
      assert.equal(await tip.isVisible(), false);
      const question = page.locator('#s7-ieee .s7-check > p[data-s7-translation]:not(.s7-kicker)');
      await expectTranslation(page, question, touch);
      assert.match(await tip.innerText(), /是否/);
      assert.doesNotMatch(await tip.innerText(), /不能。/);
      const reveal = page.locator('#s7-ieee details.s7-choice');
      assert.equal(await reveal.getAttribute('open'), null);
      await reveal.locator('summary').click();
      await expectTranslation(page, reveal.locator('p[data-s7-translation]'), touch);
      assert.match(await tip.innerText(), /^不能。/);
      await reveal.locator('summary').click();
      await tip.waitFor({ state: 'hidden' });

      await page.evaluate(() => { location.hash = 's7-bcs'; });
      await page.locator('#s7-bcs').waitFor({ state: 'visible' });
      const figureParagraph = page.locator('#s7-bcs figure p[data-s7-translation]').first();
      const original = await figureParagraph.elementHandle();
      await page.locator('#s7-bcs .s7-enlarge').first().click();
      const dialog = page.locator('.s7-material-dialog');
      await expectTranslation(page, dialog.locator('p[data-s7-translation]').first(), touch);
      assert.equal(await tip.evaluate(element => element.parentElement.matches('dialog[open]')), true);
      await page.keyboard.press('Escape');
      assert.equal(await dialog.evaluate(element => element.open), true, 'The first Escape closes just the translation.');
      await page.keyboard.press('Escape');
      await dialog.waitFor({ state: 'hidden' });
      // Native dialog closure precedes the queued close event that restores
      // the original material. Check identity once restoration has completed.
      await figureParagraph.waitFor({ state: 'visible' });
      assert.equal(await original.evaluate(element => element === document.querySelector('#s7-bcs figure p[data-s7-translation]')), true);
      assert.equal(await tip.isVisible(), false);

      await page.locator('[data-s7-mode="reading"]').click();
      for (const id of ['s7-bcs', 's7-ieee', 's7-professional-purpose', 's7-professional-duties', 's7-membership-ms', 's7-code-purpose-ms']) {
        const target = page.locator(`#${id} p[data-s7-translation],#${id} td[data-s7-translation]`).filter({ visible: true }).first();
        await expectTranslation(page, target, touch);
        await page.keyboard.press('Escape');
      }
      assert.equal(await page.locator('.s7-paper-material [data-s7-translation],.s7-source-note [data-s7-translation]').count(), 0);
      await paragraph.scrollIntoViewIfNeeded();
      await expectTranslation(page, paragraph, touch);
      await page.screenshot({ path: `/private/tmp/s7-chinese-hover-${viewport.width}.png`, fullPage: false });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
      await page.locator('[data-s7-mode="classroom"]').click();
      await tip.waitFor({ state: 'hidden' });
      await page.goto(new URL('/course-v3/lesson-039/', base).href);
      assert.equal(await page.locator('#s7-translation-tooltip,[data-s7-translations]').count(), 0);
      assert.deepEqual(errors, []);
    } finally {
      await browser.close();
    }
  });
}
