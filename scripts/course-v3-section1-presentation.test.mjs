import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { cp, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import test from 'node:test';

const playwrightModule = process.env.AS9618_PLAYWRIGHT_MODULE;
const skip = playwrightModule ? false : 'Set AS9618_PLAYWRIGHT_MODULE to run the Chrome classroom check.';
const start = new URL('../web/course-v3/section-1/index.html#opening', import.meta.url).href;

test('official, former lesson and review bookmarks open the approved chapter from disk', { skip }, async () => {
  const { chromium } = createRequire(import.meta.url)(playwrightModule);
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const course = new URL('../web/course-v3/', import.meta.url);
    await page.goto(new URL('section-1/index.html', course).href);
    await page.locator('#stage .cover img').evaluate(image => image.decode());
    await page.goto(new URL('lesson-005/index.html?view=reading#colour-depth--experiment', course).href);
    await page.waitForURL(url => url.hash === '#bitmap-lab' && url.pathname.endsWith('/section-1/index.html'));
    await page.locator('[data-bitmap-output]').waitFor();
    await page.goto(new URL('lesson-006/index.html#lesson-menu', course).href);
    await page.locator('#outline[open]').waitFor();
    assert.match(await page.locator('#outline-list details[open] summary').innerText(), /Sound/);
    await page.goto(new URL('section-1/index.html#paper-x08', course).href);
    await page.waitForURL(url => url.hash === '#paper-x08' && url.pathname.endsWith('/course-v3/section-1/index.html'));
    assert.equal(await page.locator('.sample').count(), 0);
    await page.locator('[data-original]').click();
    await page.locator('#source[open] img').evaluateAll(images => Promise.all(images.map(image => image.decode())));
    await page.keyboard.press('Escape');
    await page.locator('[data-phase="1"]').click();
    await page.locator('[data-original]').click();
    await page.locator('#source[open] img').first().evaluate(image => image.decode());
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});

test('the whole chapter visits every teaching step and keeps answers closed until requested', { skip }, async () => {
  const { chromium } = createRequire(import.meta.url)(playwrightModule);
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const control of ['ArrowRight', 'Next']) {
      await page.goto(start);
      await page.locator('#contents').click();
      const route = await page.locator('#outline-list a').evaluateAll(links => {
        const authored = [...window.s1NumberSlides, ...window.s1MediaSlides];
        return links.map(link => {
          const id = link.hash.slice(1);
          const slide = authored.find(slide => slide.id === id);
          return { id, frames: slide?.frames?.length || 0, question: Boolean(slide?.paper || slide?.task || id.startsWith('paper-x')) };
        });
      });
      await page.keyboard.press('Escape');
      const ids = route.map(slide => slide.id);
      assert.equal(new Set(ids).size, ids.length, 'All bookmarks are unique');
      for (const [review, application] of [
        ['storage-units-summary', 'capacity-paper'], ['number-applications-summary', 'device-choice-transfer'],
        ['character-sets-summary', 'transfer-character-exchange'], ['bitmap-vector-summary', 'transfer-image-choice'],
        ['sound-settings-summary', 'paper-x06'], ['compression-benefits-summary', 'compression-exam-answer-summary'],
        ['compression-exam-answer-summary', 'paper-x08'], ['lossy-lossless-summary', 'paper-x08']
      ]) {
        assert.ok(ids.includes(review) && ids.indexOf(application) > ids.indexOf(review), review + ' precedes ' + application);
      }
      const extras = await page.evaluate(() => Object.keys(window.s1ExtraPapers));
      for (const id of extras) assert.ok(ids.includes('paper-' + id.toLowerCase()), id + ' is reachable');
      const advance = () => control === 'Next' ? page.locator('#next').click() : page.keyboard.press('ArrowRight');
      for (const slide of route) {
        await page.waitForURL(url => url.hash === '#' + slide.id);
        if (slide.question) {
          assert.equal(await page.locator('#stage .question-text').count(), 1, slide.id);
          assert.equal(await page.locator('#stage .sample, #stage h2, #stage [data-phase="2"]').count(), 0, slide.id);
          if (control === 'Next') {
            await page.locator('[data-phase="1"]').click();
            assert.ok(await page.locator('#stage .question-box li').count() > 0, slide.id);
            await page.locator('[data-phase="2"]').click();
            assert.ok((await page.locator('#stage .sample').innerText()).trim(), slide.id);
            await page.locator('[data-phase="0"]').click();
          }
        }
        for (let step = 1; step <= slide.frames; step++) {
          assert.equal(new URL(page.url()).hash, '#' + slide.id, control + ' skipped ' + slide.id);
          assert.equal(await page.locator('.step-count').textContent(), 'Step ' + step + ' / ' + slide.frames);
          if (step < slide.frames) await advance();
        }
        await advance();
      }
      assert.ok(await page.locator('#outline[open]').isVisible(), 'Advance after the final recap opens contents');
      await page.keyboard.press('Escape');
      await page.keyboard.press('ArrowLeft');
      assert.match(await page.locator('.step-count').innerText(), /^Step 1 \/ 2$/);
    }

    await page.goto(new URL('../web/course-v3/section-1/index.html#paper-x02', import.meta.url).href);
    assert.equal(await page.locator('h1').innerText(), 'Knowledge recall · BCD applications');
    await page.getByRole('button', { name: 'Reveal marking points' }).click();
    await page.getByRole('button', { name: 'Show sample answer' }).click();
    assert.ok(await page.locator('.sample').isVisible());
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowLeft');
    await page.waitForURL(url => url.hash === '#paper-x02');
    assert.ok(await page.locator('.question-text').isVisible());

    await page.locator('#contents').click();
    const why = page.locator('#outline-list a[href="#why-compress-data"]');
    await page.locator('#outline-list summary').filter({ hasText: 'File compression' }).click();
    assert.ok(await why.isVisible());
    await why.click();
    await page.waitForURL(url => url.hash === '#why-compress-data');
    await page.getByRole('heading', { name: 'Why we need file compression', exact: true }).waitFor();
    await page.locator('#contents').click();
    await page.locator('#summary-filter').click();
    assert.equal(await page.locator('#summary-filter').getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('#outline-list a:visible:not([data-summary])').count(), 0);
    const summary = page.locator('#outline-list a[href="#compression-benefits-summary"]');
    assert.ok(await summary.isVisible());
    await summary.click();
    await page.waitForURL(url => url.hash === '#compression-benefits-summary');
    await page.getByRole('heading', { name: 'Benefits of file compression', exact: true }).waitFor();
    assert.equal(await page.locator('#stage table tbody tr').count(), 4);
    assert.equal(await page.locator('#stage .step-count').count(), 0, 'All benefit statements are available immediately');
    await page.locator('#contents').click();
    assert.equal(await page.locator('#summary-filter').getAttribute('aria-pressed'), 'false');
    assert.ok(await why.isVisible());
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});

test('only the copied chapter supplies the models and every original QP and MS image offline', { skip }, async t => {
  const folder = await mkdtemp(join(tmpdir(), '9618-representation-'));
  t.after(() => rm(folder, { recursive: true, force: true }));
  await cp(new URL('.', start), folder, { recursive: true });
  const base = pathToFileURL(folder + '/');
  const entry = new URL('index.html', base);
  const { chromium } = createRequire(import.meta.url)(playwrightModule);
  const browser = await chromium.launch({ channel: 'chrome' });
  t.after(() => browser.close());
  for (const viewport of [{ width: 1280, height: 720 }, { width: 390, height: 844 }]) {
    const page = await browser.newPage({ viewport, offline: true, reducedMotion: 'reduce' });
    try {
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('requestfailed', request => errors.push(request.url()));
      page.on('request', request => {
        if (!request.url().startsWith(base.href) && !request.url().startsWith('data:')) errors.push(request.url());
      });
      await page.goto(entry.href);
      await page.locator('#stage .cover img').evaluate(img => img.decode());
      const questions = await page.evaluate(() => {
        const core = [...window.s1NumberSlides, ...window.s1MediaSlides].filter(slide => slide.paper).map(slide => slide.id);
        return [...core, ...Object.keys(window.s1ExtraPapers).map(id => 'paper-' + id.toLowerCase())];
      });
      assert.equal(questions.length, 18);
      const decoded = new Set();
      for (const id of questions) {
        await page.goto(entry.href + '#' + id);
        for (const kind of ['qp', 'ms']) {
          if (kind === 'ms') await page.locator('[data-phase="1"]').click();
          await page.locator('[data-original]').click();
          const images = await page.locator('#source[open] img').evaluateAll(async elements => {
            await Promise.all(elements.map(image => image.decode()));
            return elements.map(image => image.src);
          });
          assert.ok(images.length > 0, id + ' ' + kind);
          for (const image of images) {
            assert.ok(image.startsWith(new URL('papers/', base).href));
            decoded.add(image);
          }
          await page.keyboard.press('Escape');
        }
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, id);
      }
      assert.equal(decoded.size, 47);
      assert.deepEqual(errors, []);
    } finally {
      await page.close();
    }
  }
});
