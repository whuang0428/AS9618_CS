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
      await page.goto(entry + '#sound-sampler');
      const wave = page.locator('[data-wave]');
      for (const rate of [4, 8, 16]) {
        await page.locator('[data-rate]').selectOption(String(rate));
        for (const bits of [2, 3]) {
          await page.locator('[data-depth]').selectOption(String(bits));
          const output = await wave.getAttribute('aria-label');
          assert.equal(output.split(': ')[1].split(', ').length, rate);
          if (rate === 8 && bits === 2) assert.match(output, /10, 11, 10, 00, 10, 11, 10, 00/);
          assert.ok(await wave.evaluate(c => c.clientHeight >= 160 && c.width === Math.round(c.clientWidth * devicePixelRatio)));
          await fit();
        }
      }
      await page.locator('[data-media-action="wave-reset"]').click();
      assert.match(await wave.getAttribute('aria-label'), /4 samples at 2 bits each: 10, 10, 10, 10/);
      await page.goto(entry + '#sample-time-gaps');
      await page.locator('.sample-times').waitFor();
      const fourHz = ['4 Hz', '10', '—', '10', '—', '10', '—', '10', '—'];
      assert.deepEqual(await rows(), [fourHz]);
      await advance();
      assert.deepEqual(await rows(), [fourHz, ['8 Hz', '10', '11', '10', '00', '10', '11', '10', '00']]);
      await fit();
      await page.goto(entry + '#sample-level-accuracy');
      await page.getByRole('heading', { name: 'Sampling resolution and quantisation error' }).waitFor();
      await advance();
      assert.deepEqual(await rows(), [['2', '1', '11', '0.14'], ['3', '6/7 ≈ 0.857', '110', '≈ 0.003']]);
      await fit();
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

test('lossless and lossy decoding aligns each run, error and discarded sample with its source', { skip }, async () => {
  const { chromium } = createRequire(import.meta.url)(playwrightModule);
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    for (const viewport of [{ width: 320, height: 844 }, { width: 1280, height: 720 }]) {
      const page = await browser.newPage({ viewport, offline: true, reducedMotion: 'reduce' });
      const rows = () => page.locator('.frame tbody tr').evaluateAll(list =>
        list.map(row => [...row.cells].slice(1).map(cell => cell.textContent)));
      const advance = () => page.locator('[data-action="advance"]').click();
      await page.goto(entry + '#test-the-decoder');
      const hidden = () => page.locator('.sample-comparison td').filter({ hasText: '?' }).count();
      assert.equal(await hidden(), 16);
      assert.deepEqual(await page.locator('.sample-comparison td[colspan]').evaluateAll(cells =>
        cells.map(cell => [cell.textContent, cell.colSpan])), [['(2, 31)', 2], ['(2, 32)', 2], ['(4, 30)', 4]]);
      await advance();
      const [original, , exact, exactError, , rounded, error] = await rows();
      assert.deepEqual(original, ['31', '31', '32', '32']);
      assert.deepEqual(exact, original);
      assert.deepEqual(exactError, Array(4).fill('0'));
      assert.deepEqual(rounded, original.map(v => String(Math.round(v / 10) * 10)));
      assert.deepEqual(error, original.map((v, i) => String(Math.abs(v - rounded[i]))));
      assert.ok(await page.locator('.visual').evaluate(el => el.scrollWidth <= el.clientWidth));
      await page.locator('[data-action="reset"]').click();
      assert.equal(await hidden(), 16);

      await page.goto(entry + '#fewer-audio-samples');
      const [clip, kept] = await rows();
      assert.deepEqual(kept, ['2', '—', '2', '—']);
      assert.match(await page.locator('.formula').innerText(), /12 bits → 2 × 3 = 6 bits/);
      await advance();
      const [a, b, common] = await rows();
      assert.deepEqual(a, clip);
      assert.notDeepEqual(a, b);
      for (const samples of [a, b]) assert.deepEqual(samples.map((v, i) => i % 2 ? '—' : v), common);
      await advance();
      const codes = clip.map(v => Number(v).toString(2).padStart(3, '0'));
      assert.deepEqual(await rows(), [codes, codes.map(code => code[0])]);
      assert.match(await page.locator('.formula').innerText(), /12 bits → 4 × 1 = 4 bits/);
      await page.close();
    }
  } finally {
    await browser.close();
  }
});

test('lossy photo outlines leave every channel and magnified crop unchanged', { skip }, async () => {
  const { chromium } = createRequire(import.meta.url)(playwrightModule);
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, offline: true });
    await page.goto(entry + '#photo-preview');
    await page.locator('.leaf-values').filter({ hasText: 'Original' }).waitFor();
    const mismatch = await page.locator('.leaf-preview figure').evaluateAll(figures => {
      const pixels = canvas => canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
      const full = figures.map(figure => pixels(figure.querySelector('.leaf-full canvas')));
      const crops = figures.map(figure => pixels(figure.querySelector('.leaf-crop canvas')));
      for (let i = 0; i < 192 * 128 * 4; i++) {
        if (i % 4 === 3) continue;
        const rounded = Math.round(full[0][i] / 17) * 17;
        if (full[1][i] !== rounded || full[2][i] !== Math.abs(full[0][i] - rounded) * 30) return { channel: i };
      }
      for (const [index, crop] of crops.entries()) {
        for (let i = 0; i < crop.length; i++) {
          const row = Math.floor(i / (24 * 4));
          const offset = ((56 + row) * 192 + 84) * 4 + i % (24 * 4);
          if (crop[i] !== full[index][offset]) return { index, channel: i };
        }
      }
      return null;
    });
    assert.equal(mismatch, null);
    await page.setViewportSize({ width: 680, height: 844 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight));
    assert.ok(await page.locator('.leaf-full').evaluateAll(items => items.every(item => {
      const box = item.getBoundingClientRect();
      const mark = getComputedStyle(item, '::after');
      return mark.outlineStyle === 'solid' &&
        Math.abs(parseFloat(mark.left) - box.width * 84 / 192) < 0.1 &&
        Math.abs(parseFloat(mark.top) - box.height * 56 / 128) < 0.1 &&
        Math.abs(parseFloat(mark.width) - box.width * 24 / 192) < 0.1 &&
        Math.abs(parseFloat(mark.height) - box.height * 16 / 128) < 0.1;
    })));
  } finally {
    await browser.close();
  }
});

test('dictionary lookups preserve code order, leading zeros and one literal space', { skip }, async () => {
  const { chromium } = createRequire(import.meta.url)(playwrightModule);
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    for (const viewport of [{ width: 320, height: 844 }, { width: 1280, height: 720 }]) {
      const page = await browser.newPage({ viewport, offline: true, reducedMotion: 'reduce' });
      await page.goto(entry + '#dictionary-message');
      const dictionary = page.locator('.dictionary-key');
      const fields = page.locator('.dictionary-slot');
      const results = page.locator('.dictionary-result samp');
      assert.deepEqual(await dictionary.locator('th').allTextContents(), ['Code', '00', '01', '10', '11']);
      assert.deepEqual(await dictionary.locator('td').allTextContents(), ['Entry', 'WEST', 'GATE', '␣', 'Unused']);
      assert.deepEqual(await page.locator('.dictionary-messages figcaption code').allTextContents(), ['001001', 'GATE WEST']);
      const hidden = async () => {
        assert.deepEqual(await results.allTextContents(), ['?', '?']);
        assert.deepEqual(await fields.locator('code:last-child').allTextContents(), Array(6).fill('?'));
      };
      await hidden();
      await page.keyboard.press('ArrowRight');
      assert.deepEqual(await fields.evaluateAll(items => items.map(el => [...el.querySelectorAll('code')].map(c => c.textContent))), [
        ['00', 'WEST'], ['10', '␣'], ['01', 'GATE'],
        ['GATE', '01'], ['␣', '10'], ['WEST', '00']
      ]);
      assert.deepEqual(await results.allTextContents(), ['WEST GATE', '011000']);
      assert.match(await page.locator('.frame-note').innerText(), /3 × 2 = 6 bits.*dictionary/);
      assert.ok(await page.locator('.visual').evaluate(el => el.scrollWidth <= el.clientWidth));
      await page.keyboard.press('ArrowLeft');
      await hidden();
      await page.keyboard.press('ArrowRight');
      await page.locator('[data-action="reset"]').click();
      await hidden();
      await page.close();
    }
  } finally {
    await browser.close();
  }
});

test('each RLE bracket spans its consecutive values without wrapping or revealing the missing pair', { skip }, async () => {
  const { chromium } = createRequire(import.meta.url)(playwrightModule);
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    for (const viewport of [{ width: 320, height: 844 }, { width: 1280, height: 720 }]) {
      for (const [id, values, runs, cost] of [
        ['run-length-code', [...'WWWWWWKKKWW'], [[6, 'W'], [3, 'K'], [2, 'W']], '88 bits → 33 bits'],
        ['bitmap-rle', [...'GGGGWWGG'].map(v => v === 'G' ? 'green' : 'white'), [[4, 'green'], [2, 'white'], [2, 'green']], '8 bytes → 6 bytes'],
        ['restore-sample-run', Array(6).fill('12'), [[6, '12']], '6 bytes → 2 bytes']
      ]) {
        const page = await browser.newPage({ viewport, offline: true, reducedMotion: 'reduce' });
        const diagram = page.locator('.rle-diagram');
        const labels = () => diagram.locator('.rle-run').allTextContents();
        await page.goto(entry + '#' + id);
        await diagram.waitFor();
        const initial = id === 'bitmap-rle' ? ['(4, green)', '(2, white)', '?'] : [];
        assert.deepEqual(await labels(), initial);
        if (id === 'bitmap-rle') assert.doesNotMatch(await diagram.locator('svg').getAttribute('aria-label'), /two green|2 green/i);
        await page.keyboard.press('ArrowRight');
        assert.deepEqual(await labels(), runs.map(([count, value]) => `(${count}, ${value})`));
        const drawn = await diagram.evaluate(el => {
          const cells = [...el.querySelectorAll('.rle-value, .pixel-grid rect')];
          const box = el.getBoundingClientRect();
          return {
            row: cells.map(c => c.textContent || (c.getAttribute('fill') === '#fff' ? 'white' : 'green')),
            tops: cells.map(c => c.getBoundingClientRect().top),
            spans: [...el.querySelectorAll('.rle-run')].map(group => {
              const rect = group.getBoundingClientRect();
              const label = group.firstElementChild;
              if (label.getClientRects().length !== 1 || group.scrollWidth > group.clientWidth + 1) return [];
              return [rect.left - box.left, rect.width].map(length => length / box.width * cells.length);
            })
          };
        });
        assert.deepEqual(drawn.row, values);
        assert.equal(new Set(drawn.tops).size, 1);
        let start = 0;
        for (const [i, [count]] of runs.entries()) {
          const [x, span] = drawn.spans[i];
          assert.ok(Math.abs(x - start) < .01 && Math.abs(span - count) < .01, id + ' run ' + i);
          start += count;
        }
        if (id === 'run-length-code') await page.keyboard.press('ArrowRight');
        assert.equal(await page.locator('.frame .formula').innerText(), cost);
        await page.locator('[data-action="reset"]').click();
        assert.deepEqual(await labels(), initial);
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
});

test('sampling plots align input circles, stored marks and quantisation levels', { skip }, async () => {
  const { chromium } = createRequire(import.meta.url)(playwrightModule);
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, offline: true });
    // Capture drawing coordinates before device-pixel scaling and anti-aliasing.
    await page.addInitScript(() => {
      const proto = CanvasRenderingContext2D.prototype;
      for (const method of ['scale', 'moveTo', 'lineTo', 'arc', 'fillRect']) {
        const draw = proto[method];
        proto[method] = function (...args) {
          if (this.canvas.matches('[data-wave],[data-sound-wave]')) {
            if (method === 'scale') this.canvas.plot = { circles: [], marks: [], levels: [] };
            const plot = this.canvas.plot;
            // A level spans the graph. Short flat sections of the waveform do not.
            if (method === 'lineTo' && args[1] === plot.previous[1] && args[0] - plot.previous[0] > this.canvas.clientWidth / 2) {
              plot.levels.push(args[1]);
            }
            if (method === 'moveTo' || method === 'lineTo') plot.previous = args;
            if (method === 'arc') plot.circles.push(args.slice(0, 3));
            if (method === 'fillRect') plot.marks.push(args);
          }
          return draw.apply(this, args);
        };
      }
    });
    await page.goto(entry + '#sound-sampler');
    await page.locator('[data-rate]').selectOption('16');
    await page.locator('[data-depth]').selectOption('3');
    const wave = await page.locator('[data-wave]').evaluate(canvas => canvas.plot);
    assert.equal(wave.levels.length, 8);
    assert.equal(wave.circles.length, 16);
    assert.equal(wave.marks.length, 16);
    wave.circles.forEach(([x, y, radius], i) => {
      const [left, top, width, height] = wave.marks[i];
      assert.equal(left + width / 2, x);
      assert.ok(wave.levels.includes(top + height / 2));
      assert.ok(Math.abs(top + height / 2 - y) > radius + .75 + height / 2);
    });
    await page.goto(entry + '#sound-lab');
    await page.locator('[data-sound-depth]').selectOption('2');
    for (const rate of [4000, 8000, 48000]) {
      await page.locator('[data-sound-rate]').selectOption(String(rate));
      const { levels, marks, circles } = await page.locator('[data-sound-wave]').evaluate(canvas => canvas.plot);
      assert.equal(levels.length, 4);
      assert.equal(marks.length, rate * .004);
      assert.ok(marks.every(([x, y, , h], i) => levels.includes(y + h / 2) && (!i || x > marks[i - 1][0] + marks[i - 1][2])));
      assert.equal(circles.length, 1);
      const [left, top, width, height] = marks[rate * .0015];
      const input = Number(await page.locator('[data-sound-measured]').innerText());
      const stored = Number(await page.locator('[data-sound-stored]').innerText());
      const y = value => levels[2] - value * (levels[0] - levels[2]);
      assert.ok(Math.abs(circles[0][0] - left - width / 2) < 1e-6);
      assert.ok(Math.abs(circles[0][1] - y(input)) < 1e-6);
      assert.equal(top + height / 2, y(stored));
    }
  } finally {
    await browser.close();
  }
});

test('bitmap and vector steps preserve the stored pixels and redraw the specified objects', { skip }, async () => {
  const { chromium } = createRequire(import.meta.url)(playwrightModule);
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, offline: true, reducedMotion: 'reduce' });
    const advance = () => page.locator('[data-action="advance"]').click();
    const grids = page.locator('.pixel-grid');
    const pixels = grid => grid.locator('g rect').evaluateAll(cells =>
      cells.map(cell => cell.getAttribute('fill') === '#15675a' ? '1' : '0').join(''));
    await page.goto(entry + '#unpack-an-icon');
    for (const [width, height] of [[4, 3], [3, 4]]) {
      await advance();
      assert.ok((await page.locator('.frame td').first().innerText()).startsWith(width + ' × ' + height));
      assert.equal(await grids.getAttribute('viewBox'), '0 0 ' + width + ' ' + height);
      assert.equal(await pixels(grids), '011010010110');
    }
    await page.goto(entry + '#screen-versus-image');
    await grids.nth(1).waitFor();
    const source = await pixels(grids.first()), display = await pixels(grids.last());
    assert.equal(source.length, 36);
    assert.equal(display.length, 144);
    for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) {
      assert.equal(display[y * 12 + x], source[Math.floor(y / 2) * 6 + Math.floor(x / 2)]);
    }
    await page.goto(entry + '#edit-vector-object');
    const objects = page.locator('.badge-objects');
    for (const cx of [70, 30]) {
      if (cx === 30) await advance();
      assert.deepEqual(await objects.locator('rect').evaluate(rect => ['x','y','width','height'].map(k => rect[k].baseVal.value)), [10, 10, 80, 40]);
      assert.deepEqual(await objects.locator('circle').evaluate(c => [c.cx.baseVal.value, c.cy.baseVal.value, c.r.baseVal.value]), [cx, 30, 15]);
    }
    await page.goto(entry + '#enlarge-an-icon');
    await grids.waitFor();
    const size = () => page.locator('.image-pair .pixel-grid, .image-pair circle')
      .evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().width));
    const before = await size(), bits = await pixels(grids);
    assert.equal(before.length, 2);
    assert.equal(bits.length, 36);
    await advance();
    assert.equal(await pixels(grids), bits);
    assert.deepEqual(await size(), before.map(width => width * 2));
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
    assert.equal(await page.locator('[data-bitmap-size]').innerText(), '24 × 16');
    assert.match(await imageResult.innerText(), /2 possible colours · 2 used/);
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
