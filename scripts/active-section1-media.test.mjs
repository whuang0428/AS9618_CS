import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';

const playwrightModule = process.env.AS9618_PLAYWRIGHT_MODULE;
const skip = playwrightModule ? false : 'Set AS9618_PLAYWRIGHT_MODULE to run the Chrome lab check.';
const entry = new URL('../web/course-v3/section-1/index.html', import.meta.url).href;

test('unit conversions, negation, sampling and run costs expose their intermediate values offline', { skip }, async () => {
  const { chromium } = createRequire(import.meta.url)(playwrightModule);
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    for (const viewport of [{ width: 1280, height: 720 }, { width: 390, height: 844 }]) {
      const page = await browser.newPage({ viewport, offline: true, reducedMotion: 'reduce' });
      const rows = () => page.locator('.visual table:last-of-type tbody tr').evaluateAll(list =>
        list.map(row => [...row.cells].map(cell => cell.textContent)));
      const fit = async () => assert.ok(await page.evaluate(() => {
        const visual = document.querySelector('.visual');
        return visual.scrollWidth <= visual.clientWidth && document.documentElement.scrollHeight <= innerHeight;
      }), `${page.url()} should fit ${viewport.width} pixels`);
      const advance = () => page.keyboard.press('ArrowRight');
      await page.goto(entry + '#storage-units-summary');
      assert.deepEqual(await rows(), [
        ['Small to large', 'B, kB, MB, GB, TB', 'B, KiB, MiB, GiB, TiB'],
        ['To a larger unit', '÷ 1000', '÷ 1024'], ['To a smaller unit', '× 1000', '× 1024']
      ]);
      await fit();
      for (const [slide, start, bits] of [
        ['twos-build-rule', 4, ['0110', '1001', '1010']], ['signed-operation', 2, ['0101', '1010', '1011']]
      ]) {
        await page.goto(entry + '#' + slide);
        for (let i = 1; i < start; i++) await advance();
        for (let step = 0; step < bits.length; step++) {
          if (step) await advance();
          assert.deepEqual((await rows()).map(row => row.slice(1).join('')), bits.map((v, i) => i <= step ? v : '····'));
          await fit();
        }
        await page.keyboard.press('ArrowLeft');
        assert.equal((await rows())[2].slice(1).join(''), '····');
      }
      await page.goto(entry + '#sample-a-voltage');
      const sequence = ['⅔', '10', '1', '11', '0', '00'];
      for (let step = 0; step <= sequence.length; step++) {
        if (step) await advance();
        const samples = await page.locator('.frame tbody tr').evaluateAll(list =>
          list.flatMap(row => [row.cells[2].textContent, row.cells[3].textContent]));
        assert.deepEqual(samples, sequence.map((v, i) => i < step ? v : '·'));
        await fit();
      }
      await page.locator('[data-action="reset"]').click();
      assert.equal(await page.locator('.frame td').filter({ hasText: '·' }).count(), 6);
      await page.goto(entry + '#run-cost-test');
      // A same-document navigation can finish before the hashchange handler replaces the sampling slide.
      await page.getByRole('heading', { name: 'Run lengths and encoded size' }).waitFor();
      await advance();
      assert.deepEqual((await rows())[2], ['RLE size', '3 × 11 = 33 bits', '?']);
      await advance();
      assert.deepEqual(await rows(), [
        ['Original', '32 bits', '32 bits'], ['Runs', '(2, A) (1, C) (1, A)', '(4, A)'], ['RLE size', '3 × 11 = 33 bits', '1 × 11 = 11 bits']
      ]);
      await fit();
      await page.close();
    }
  } finally {
    await browser.close();
  }
});

test('the colour-depth diagram labels eight pixels with their actual shade codes', { skip }, async () => {
  const { chromium } = createRequire(import.meta.url)(playwrightModule);
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage();
    await page.goto(entry + '#pixel-count-and-depth');
    for (const bits of [2, 3]) {
      const codes = bits === 2 ? ['00', '00', '01', '01', '10', '10', '11', '11']
        : ['000', '001', '010', '011', '100', '101', '110', '111'];
      const shades = bits === 2 ? [0, 0, 85, 85, 170, 170, 255, 255] : [0, 36, 73, 109, 146, 182, 219, 255];
      assert.deepEqual(await page.locator('.grey-pixels code').allTextContents(), codes);
      assert.deepEqual(await page.locator('.grey-pixels i').evaluateAll(cells => cells.map(cell => getComputedStyle(cell).backgroundColor)),
        shades.map(shade => `rgb(${shade}, ${shade}, ${shade})`));
      assert.equal(await page.locator('.grey-strip figcaption').innerText(), `${bits} bits per pixel · 8 pixels · ${new Set(shades).size} distinct shades shown`);
      await page.locator('[data-action="advance"]').click();
    }
    const rows = await page.locator('.frame tbody tr').evaluateAll(rows => rows.map(row => [...row.cells].map(cell => cell.textContent)));
    assert.deepEqual(rows, [['2 bits per pixel', '8', '4', '8 × 2 = 16 bits'], ['3 bits per pixel', '8', '8', '8 × 3 = 24 bits']]);
    await page.locator('[data-action="reset"]').click();
    assert.equal(await page.locator('.grey-pixels code').first().innerText(), '00');
  } finally {
    await browser.close();
  }
});

test('both embedded labs change the stored data and reset to the classroom example', { skip }, async () => {
  const { chromium } = createRequire(import.meta.url)(playwrightModule);
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    // Inspect the buffer delivered to the real audio output, including its playback rate.
    await page.addInitScript(() => {
      const start = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function (...args) {
        window.lastPlayed = this;
        return start.apply(this, args);
      };
    });
    await page.goto(entry + '#bitmap-lab');
    const imageResult = page.locator('[data-bitmap-summary]');
    await imageResult.getByText(/3,072 B/).waitFor();
    const output = page.locator('[data-bitmap-output]');
    const initialImage = await output.evaluate(canvas => canvas.toDataURL());
    await page.locator('[data-bitmap-depth]').selectOption('1');
    assert.equal(await output.evaluate(canvas => {
      const bytes = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
      return new Set(new Uint32Array(bytes.buffer)).size;
    }), 2);
    assert.match(await imageResult.innerText(), /768 B/);
    await page.locator('[data-bitmap-width]').selectOption('24');
    assert.deepEqual(await output.evaluate(canvas => [canvas.width, canvas.height]), [24, 16]);
    assert.match(await imageResult.innerText(), /48 B/);
    await page.locator('[data-bitmap-reset]').click();
    assert.equal(await output.evaluate(canvas => canvas.toDataURL()), initialImage);

    await page.goto(entry + '#sound-lab');
    assert.equal(await page.evaluate(() => Boolean(window.lastPlayed)), false);
    const soundResult = page.locator('[data-sound-summary]');
    assert.match(await soundResult.innerText(), /256 amplitude levels.*16,000 bytes/);
    const depth = page.locator('[data-sound-depth]');
    const probe = page.locator('.sound-probe');
    // The same filtered input and error scale must survive an 8-to-16-bit change.
    // Compare the DOM width on the projector with the buffer actually played.
    for (const bits of [8, 16]) {
      await depth.selectOption(String(bits));
      const input = Number(await probe.locator('[data-sound-measured]').innerText());
      assert.ok(Math.abs(input - 0.35694214484) < 1e-8);
      assert.equal(await probe.locator('[data-sound-scale-max]').innerText(), '0.004');
      const stored = Number(await probe.locator('[data-sound-stored]').innerText());
      const error = Number(await probe.locator('[data-sound-difference]').innerText());
      assert.ok(Math.abs(Math.abs(stored - input) - error) < 2e-8);
      const bar = await probe.locator('[data-sound-error-bar]').evaluate(el => el.getBoundingClientRect().width);
      if (bits === 8) assert.ok(bar > 80, '8-bit rounding is visible from the back of the room');
      else assert.ok(bar < 2, '16-bit error is near zero on the same axis');
      await page.locator('[data-sound-play="sampled"]').click();
      await page.waitForFunction(() => window.lastPlayed?.buffer.length === 16000);
      const played = await page.evaluate(() => window.lastPlayed.buffer.getChannelData(0)[332]);
      assert.ok(Math.abs(played - stored) < 1e-8);
      await page.locator('[data-sound-stop]').click();
    }
    await page.locator('[data-sound-play="reference"]').click();
    await page.waitForFunction(() => window.lastPlayed?.buffer.length === 96000);
    await page.locator('[data-sound-stop]').click();
    await page.locator('[data-sound-rate]').selectOption('4000');
    assert.match(await soundResult.innerText(), /16,000 bytes/);
    await page.locator('[data-sound-depth]').selectOption('2');
    assert.match(await soundResult.innerText(), /4 amplitude levels.*2,000 bytes/);
    await page.locator('[data-sound-play="sampled"]').click();
    await page.waitForFunction(() => window.lastPlayed?.buffer.length === 8000);
    const audio = await page.evaluate(() => {
      const { buffer, playbackRate } = window.lastPlayed;
      return { hz: buffer.sampleRate * playbackRate.value, values: [...new Set(buffer.getChannelData(0))] };
    });
    assert.ok(Math.abs(audio.hz - 4000) < 0.01);
    assert.ok(audio.values.length > 1 && audio.values.every(value => [-1, -.5, 0, .5].includes(value)));
    await page.locator('[data-sound-reset]').click();
    assert.equal(await page.locator('[data-sound-stop]').isDisabled(), true);
    assert.match(await soundResult.innerText(), /256 amplitude levels.*16,000 bytes/);
    await page.locator('[data-sound-play="sampled"]').click();
    await page.waitForFunction(() => window.lastPlayed?.buffer.length === 16000);
    await page.locator('#next').click();
    await page.waitForFunction(() => window.lastPlayed.context.state === 'closed');
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
