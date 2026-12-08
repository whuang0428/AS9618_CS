import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

// Use the existing opt-in Chrome preview and Playwright's own deterministic clock.
const base = process.env.AS9618_BROWSER_BASE_URL;
const browserModule = process.env.AS9618_PLAYWRIGHT_MODULE;
const skip = !base || !browserModule ? 'Set AS9618_BROWSER_BASE_URL and AS9618_PLAYWRIGHT_MODULE for the real-browser check.' : false;
const launch = () => createRequire(import.meta.url)(browserModule).chromium.launch({ channel: 'chrome', headless: true });
const surfaces = [
  { name: 'lesson', path: '/course-v3/lesson-034/', root: '[data-s6-classroom]', mode: 'classroom', modeAttribute: 'data-s6-mode', advance: '[data-s6-next]', zoom: '.s6-card-heading .s6-enlarge', parentDialog: '.s6-material-dialog' },
  { name: 'presentation', path: '/course-v3/section-6/presentation.html', root: '[data-s6-presentation]', mode: 'presentation', modeAttribute: 'data-deck-mode', advance: '[data-deck-next]', zoom: '[data-deck-enlarge]', parentDialog: '[data-deck-dialog]' },
];
const flash = page => page.locator('[data-s6-password-flash]');
const display = page => flash(page).locator('[data-s6-password-display]');
const action = (page, name) => flash(page).locator(`[data-s6-password-action="${name}"]`);
const owner = page => page.locator('#s6-passwords');
const headerEntry = page => owner(page).locator('[data-s6-password-flash-open]:not(.s6-password-flash-inline)');
const canvas = page => flash(page).locator('.s6-password-flash-canvas');
const mode = (page, surface, value) => page.locator(`[${surface.modeAttribute}="${value}"]`);

async function setup(browser, surface, viewport) {
  const page = await browser.newPage({ viewport, reducedMotion: 'reduce' });
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const start = new Date('2026-12-08T00:00:00Z');
  await page.clock.install({ time: start });
  await page.goto(new URL(`${surface.path}#s6-passwords`, base).href);
  await headerEntry(page).waitFor({ state: 'visible' });
  if (viewport.width < 600) await mode(page, surface, 'reading').click();
  await page.clock.pauseAt(new Date(start.getTime() + 60000));
  return { page, errors };
}

async function underlying(page, surface) {
  return page.locator(surface.root).evaluate(root => ({
    hash: location.hash,
    mode: root.dataset.mode,
    index: root.dataset.deckIndex,
    step: root.dataset.deckStep,
    passwordHidden: root.querySelector('#s6-passwords').hidden,
    position: root.querySelector('[data-deck-position],[data-s6-position]')?.textContent,
  }));
}

async function assertBlank(page, state) {
  assert.equal(await display(page).textContent(), '');
  assert.equal(await flash(page).getAttribute('data-state'), state);
}

async function assertViewport(page, password = '') {
  const geometry = await flash(page).evaluate(dialog => {
    const bounds = dialog.getBoundingClientRect();
    const value = dialog.querySelector('[data-s6-password-display]').getBoundingClientRect();
    const controls = [...dialog.querySelectorAll('button')].map(button => {
      const box = button.getBoundingClientRect();
      return { left: box.left, top: box.top, right: box.right, bottom: box.bottom, width: box.width, height: box.height };
    });
    return { width: innerWidth, height: innerHeight, bounds: { left: bounds.left, top: bounds.top, right: bounds.right, bottom: bounds.bottom }, value: { left: value.left, top: value.top, right: value.right, bottom: value.bottom }, controls, scrollWidth: dialog.scrollWidth, clientWidth: dialog.clientWidth };
  });
  for (const [side, expected] of [['left', 0], ['top', 0], ['right', geometry.width], ['bottom', geometry.height]]) assert.ok(Math.abs(geometry.bounds[side] - expected) <= 1, `The blank modal must fill the viewport: ${JSON.stringify(geometry)}`);
  assert.ok(geometry.scrollWidth <= geometry.clientWidth + 1);
  for (const control of geometry.controls) assert.ok(control.left >= 0 && control.top >= 0 && control.right <= geometry.width + 1 && control.bottom <= geometry.height + 1 && control.width >= 44 && control.height >= 44, 'All three controls remain visible and usable.');
  if (password) {
    assert.equal(await display(page).innerText(), password);
    assert.equal(await display(page).isVisible(), true);
    assert.ok(geometry.value.left >= 0 && geometry.value.right <= geometry.width && geometry.value.top >= 0 && geometry.value.bottom <= geometry.height, `${password} must fit in the modal.`);
  }
}

async function openReady(page, trigger = headerEntry(page)) {
  await trigger.click();
  assert.equal(await flash(page).evaluate(dialog => dialog.open), true);
  await assertBlank(page, 'ready');
  assert.equal(await action(page, 'next').isDisabled(), false);
  assert.equal(await action(page, 'replay').isDisabled(), true);
}

for (const surface of surfaces) for (const viewport of [{ width: 1366, height: 768 }, { width: 390, height: 844 }]) {
  test(`${surface.name} ${viewport.width}px: each password requires Next and is visible for exactly 500ms, including the enlarged figure entry`, { skip, timeout: 60000 }, async () => {
    const browser = await launch();
    try {
      const { page, errors } = await setup(browser, surface, viewport);
      assert.equal(await page.locator('[data-s6-password-flash]').count(), 1);
      assert.equal(await owner(page).locator('[data-s6-password-flash-open]').count(), 2);
      assert.equal(await owner(page).locator('.s6-password-flash-inline').isVisible(), false);
      const originalOwner = await owner(page).elementHandle();
      const before = await underlying(page, surface);
      await openReady(page);
      await assertViewport(page);
      await page.clock.runFor(5000);
      await assertBlank(page, 'ready');
      for (const [index, password] of ['19880606', 'sdts300HAND'].entries()) {
        await action(page, 'next').click();
        await assertViewport(page, password);
        assert.equal(await flash(page).getAttribute('data-state'), 'showing');
        assert.equal(await action(page, 'next').isDisabled(), true);
        assert.equal(await action(page, 'replay').isDisabled(), true);
        // Native repeated clicks and direct events both leave the current reveal intact.
        const nextBounds = await action(page, 'next').boundingBox();
        await page.mouse.click(nextBounds.x + nextBounds.width / 2, nextBounds.y + nextBounds.height / 2, { clickCount: 2 });
        await action(page, 'next').dispatchEvent('click');
        await action(page, 'replay').dispatchEvent('click');
        await canvas(page).focus();
        await page.keyboard.press('ArrowLeft');
        await page.keyboard.press('ArrowRight');
        await page.keyboard.press('PageDown');
        await canvas(page).dispatchEvent('keydown', { key: 'Enter', repeat: true, bubbles: true });
        await page.clock.runFor(499);
        assert.equal(await display(page).innerText(), password, 'The complete 500ms reveal must not be shortened or skipped.');
        await page.clock.runFor(1);
        await assertBlank(page, index ? 'complete' : 'gap');
        assert.equal(await action(page, 'next').isDisabled(), Boolean(index));
        assert.equal(await action(page, 'replay').isDisabled(), false);
        await canvas(page).dispatchEvent('keydown', { key: 'ArrowRight', repeat: true, bubbles: true });
        await page.clock.runFor(5000);
        await assertBlank(page, index ? 'complete' : 'gap');
        assert.deepEqual(await underlying(page, surface), before, 'The overlay must not turn or reveal the underlying lesson.');
      }
      await action(page, 'next').dispatchEvent('click');
      await assertBlank(page, 'complete');
      await action(page, 'replay').click();
      await assertBlank(page, 'ready');
      await page.clock.runFor(5000);
      await assertBlank(page, 'ready');
      await action(page, 'next').click();
      assert.equal(await display(page).innerText(), '19880606');
      await page.clock.runFor(500);
      await action(page, 'replay').click();
      await assertBlank(page, 'ready');
      await canvas(page).focus();
      await page.keyboard.press('Escape');
      assert.equal(await flash(page).evaluate(dialog => dialog.open), false);
      assert.equal(await headerEntry(page).evaluate(button => document.activeElement === button), true);
      assert.deepEqual(await underlying(page, surface), before);
      assert.equal(await originalOwner.evaluate(node => node === document.getElementById('s6-passwords')), true);

      const figure = owner(page).locator('.s6-visual,.s6-deck-visual').first();
      const originalFigure = await figure.elementHandle();
      const figureParent = await figure.locator('..').elementHandle();
      await owner(page).locator(surface.zoom).first().click();
      const enlarged = page.locator(surface.parentDialog);
      assert.equal(await enlarged.evaluate(dialog => dialog.open), true);
      const inline = enlarged.locator('.s6-password-flash-inline');
      assert.equal(await inline.count(), 1, 'The actual enlarged teaching visual must contain a flash entry.');
      assert.equal(await inline.isVisible(), true);
      await openReady(page, inline);
      await action(page, 'next').click();
      await page.clock.runFor(499);
      await assertViewport(page, '19880606');
      await page.clock.runFor(1);
      await assertBlank(page, 'gap');
      await page.keyboard.press('Escape');
      assert.equal(await flash(page).evaluate(dialog => dialog.open), false);
      assert.equal(await enlarged.evaluate(dialog => dialog.open), true, 'Escape closes only the top flash dialog.');
      assert.equal(await inline.evaluate(button => document.activeElement === button), true);
      assert.equal(await originalFigure.evaluate(node => node.closest('.s6-material-dialog')?.open === true), true);
      await enlarged.locator('form button').click();
      await figure.waitFor({ state: 'visible' });
      assert.equal(await originalFigure.evaluate((node, parent) => node.parentElement === parent, figureParent), true);
      assert.equal(await page.locator('.s6-login-card').count(), 1);
      assert.deepEqual(await underlying(page, surface), before);
      assert.deepEqual(errors, []);
    } finally { await browser.close(); }
  });
}

for (const surface of surfaces) {
  test(`${surface.name}: closing, navigation and lifecycle changes cancel reveals without leaving stale timers`, { skip, timeout: 60000 }, async () => {
    const browser = await launch();
    try {
      const { page, errors } = await setup(browser, surface, { width: 1366, height: 768 });
      const before = await underlying(page, surface);
      for (const closeWith of ['button', 'Escape']) {
        await openReady(page);
        await action(page, 'next').click();
        await page.clock.runFor(250);
        if (closeWith === 'button') await action(page, 'close').click();
        else await page.keyboard.press('Escape');
        assert.equal(await flash(page).evaluate(dialog => dialog.open), false);
        await openReady(page);
        await action(page, 'next').click();
        await page.clock.runFor(250);
        assert.equal(await display(page).innerText(), '19880606', 'The canceled session timer must not clear a newly started reveal.');
        await page.clock.runFor(249);
        assert.equal(await display(page).innerText(), '19880606');
        await page.clock.runFor(1);
        await assertBlank(page, 'gap');
        await action(page, 'close').click();
        assert.deepEqual(await underlying(page, surface), before);
      }
      for (const event of ['visibilitychange', 'pagehide', 'popstate', 'beforeprint']) {
        await openReady(page);
        await action(page, 'next').click();
        await page.clock.runFor(250);
        await page.evaluate(name => {
          if (name === 'visibilitychange') {
            // Model the read-only hidden signal; exercise the real registered listener.
            Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
            document.dispatchEvent(new Event(name));
            delete document.hidden;
          } else window.dispatchEvent(new Event(name));
        }, event);
        assert.equal(await flash(page).evaluate(dialog => dialog.open), false, `${event} must end the reveal.`);
        await page.clock.runFor(1000);
        await assertBlank(page, 'ready');
        if (event === 'beforeprint') await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
      }
      for (const transition of ['hash', 'next', 'mode']) {
        await openReady(page);
        await action(page, 'next').click();
        await page.clock.runFor(250);
        if (transition === 'hash') await page.evaluate(() => { location.hash = 's6-encryption-overview'; });
        else if (transition === 'next') await page.locator(surface.advance).evaluate(button => button.click());
        else await mode(page, surface, 'reading').evaluate(button => button.click());
        assert.equal(await flash(page).evaluate(dialog => dialog.open), false, `${transition} navigation must cancel the timer even if it uses replaceState.`);
        await page.clock.runFor(1000);
        await assertBlank(page, 'ready');
        if (transition === 'mode') await mode(page, surface, surface.mode).click();
        await page.evaluate(() => { location.hash = 's6-passwords'; });
        await headerEntry(page).waitFor({ state: 'visible' });
      }
      await owner(page).locator(surface.zoom).first().click();
      const enlarged = page.locator(surface.parentDialog);
      assert.equal(await enlarged.locator('.s6-password-flash-inline').count(), 1);
      await openReady(page, enlarged.locator('.s6-password-flash-inline'));
      await action(page, 'next').click();
      await enlarged.evaluate(dialog => dialog.close());
      await flash(page).waitFor({ state: 'hidden' });
      assert.equal(await flash(page).evaluate(dialog => dialog.open), false, 'Closing the enclosing figure dialog also closes its flash activity.');
      await page.clock.runFor(1000);
      await assertBlank(page, 'ready');
      await owner(page).locator('.s6-login-card').waitFor({ state: 'visible' });

      await openReady(page);
      await action(page, 'next').click();
      await page.goto(new URL('/course-v3/lesson-035/', base).href);
      assert.equal(await page.locator('[data-s6-password-flash]').count(), 0);
      await page.goto(new URL(`${surface.path}#s6-passwords`, base).href);
      await headerEntry(page).waitFor({ state: 'visible' });
      await openReady(page);
      await page.clock.runFor(1000);
      await assertBlank(page, 'ready');
      assert.deepEqual(errors, []);
    } finally { await browser.close(); }
  });
}
