import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import test from 'node:test';

export function memoryChecks(entry) {
  const directory = new URL('.', entry).href;
  const modulePath = process.env.AS9618_PLAYWRIGHT_MODULE;
  const options = {skip: modulePath ? false : 'Set AS9618_PLAYWRIGHT_MODULE to the installed Playwright package.'};

  async function checkDiagramLayout(page) {
    const issues = await page.locator('#stage').evaluate(stage => {
      const problems = [];
      if (document.documentElement.scrollWidth > innerWidth + 1) problems.push('Horizontal page overflow');
      const slide = stage.querySelector('article').getBoundingClientRect();
      const footer = document.querySelector('footer.controls').getBoundingClientRect();
      if (innerWidth === 1280 && slide.bottom > footer.top + 2) {
        problems.push(stage.querySelector('.step-count').textContent + ' extends ' +
          Math.round(slide.bottom - footer.top) + 'px under navigation');
      }
      for (const svg of stage.querySelectorAll('svg[viewBox]')) {
        const box = svg.getBoundingClientRect();
        if (!box.width || !box.height) continue;
        const feedback = svg.querySelector('[data-mc-wire="feedback"]');
        if (svg.querySelectorAll('.mc-junction').length !== (feedback ? 1 : 0)) {
          problems.push('Only the Q feedback branch needs a junction dot');
        }
        const badges = [...svg.querySelectorAll('.mc-signal rect')];
        for (const wire of svg.querySelectorAll('.mc-wire')) {
          const length = wire.getTotalLength();
          for (let i = 0; i <= length; i++) {
            const point = wire.getPointAtLength(i);
            if (badges.some(rect => rect.isPointInFill(point))) {
              problems.push('Signal label covers wire ' + wire.dataset.mcWire);
              break;
            }
          }
        }
        const labels = [];
        for (const text of svg.querySelectorAll('text')) {
          const label = text.getBoundingClientRect();
          if (label.width && (label.left < box.left - 1 || label.right > box.right + 1 ||
              label.top < box.top - 1 || label.bottom > box.bottom + 1)) {
            problems.push('Clipped diagram label: ' + text.textContent);
          }
          for (const previous of labels) {
            const r = previous.box;
            const width = Math.min(label.right, r.right) - Math.max(label.left, r.left);
            const height = Math.min(label.bottom, r.bottom) - Math.max(label.top, r.top);
            if (width > 2 && height > 2) problems.push('Overlapping labels: ' + previous.text + ' / ' + text.textContent);
          }
          labels.push({box:label, text:text.textContent});
        }
      }
      return problems;
    });
    assert.deepEqual(issues, []);
  }

  // Columns are Set, Reset, the left NOR output, the right NOR output (stored Q).
  // In the second and fifth rows only the gate directly driven by the switch has responded.
  const latchTrace = ['0010', '1000', '1001', '0001', '0100', '0110', '0010', '0010'];

  async function checkLatch(page, expected) {
    const circuit = page.locator('#stage svg:visible').filter({has:page.locator('[data-mc-wire="feedback"]')});
    const signals = await circuit.evaluate(svg => {
      const values = {};
      for (const wire of svg.querySelectorAll('[data-mc-wire]')) {
        const path = wire.matches('path,polyline,line') ? wire : wire.querySelector('path,polyline,line');
        if (!path || path.getTotalLength() <= 0) throw new Error('Missing conductor for ' + wire.dataset.mcWire);
        values[wire.dataset.mcWire] = wire.dataset.level;
      }
      return values;
    });
    assert.equal(signals.s + signals.r + signals.x + signals.q, expected);
    assert.equal(signals.feedback, signals.q, 'The wire feeding the left gate carries the actual right output');
    assert.equal(await circuit.locator('[data-mc-lamp]').getAttribute('data-level'), signals.q);
    const {s,r,x,q} = signals;
    assert.deepEqual(await circuit.locator('.mc-signal text').allTextContents(), [s,r,q,x,q]);
    assert.equal(await circuit.locator('.mc-lamp-label').textContent(), q === '1' ? 'Lamp ON' : 'Lamp OFF');
    const nor = (left,right) => left === '0' && right === '0' ? '1' : '0';
    const output = (lead,current,target) => lead + (current === target ? ' = ' : ' was ') + current;
    assert.deepEqual(await page.locator('.mc-reading strong').allTextContents(),
      [output('X',x,nor(s,q)), output('Q',q,nor(x,r))]);
  }

  async function exerciseLatch(page) {
    const next = () => page.locator('#next').click();
    const back = () => page.locator('#prev').click();
    for (let i = 0; i < latchTrace.length; i++) {
      if (i) await next();
      await checkLatch(page, latchTrace[i]);
      await checkDiagramLayout(page);
    }
    const act = command => page.locator('[data-mc-input="' + command + '"]').click();
    await act('set'); await checkLatch(page, '1001');
    await act('release'); await checkLatch(page, '0001');
    await act('reset'); await checkLatch(page, '0110');
    await act('release'); await checkLatch(page, '0010');
    // Leave the experiment with the same released switches but the other stored state.
    await act('set'); await act('release');
    await next(); assert.equal(new URL(page.url()).hash, '#sram-dram-refresh');
    await back(); await checkLatch(page, '0001');
    for (let i = latchTrace.length - 2; i >= 0; i--) {
      await back();
      await checkLatch(page, latchTrace[i]);
    }
    await page.locator('[data-action="reset"]').click();
    for (let i = 1; i < latchTrace.length; i++) await next();
    await checkLatch(page, '0010');
  }

  async function checkMemory(page, charge, reading) {
    const gauge = page.locator('[data-mc-charge]');
    const core = page.locator('.mc-compare svg').filter({has:page.locator('[data-mc-wire="q"]')});
    const powered = reading !== 'Lost';
    assert.equal(await core.locator('[data-mc-wire="q"]').getAttribute('data-level'), powered ? '1' : '?');
    assert.equal(await core.locator('[data-mc-wire="x"]').getAttribute('data-level'), powered ? '0' : '?');
    assert.equal(await gauge.getAttribute('data-level'), String(charge));
    const fill = await gauge.evaluate(el => {
      const scale = el.closest('svg').querySelector('.mc-gauge');
      return Math.round(100 * el.getBBox().height / scale.getBBox().height);
    });
    assert.equal(fill, powered ? charge : 0, 'Displayed charge height follows the model');
    assert.equal(await page.locator('[data-mc-dram]').textContent(), reading);
    assert.equal(await page.locator('[data-mc-sram]').textContent(), reading === 'Lost' ? 'Lost' : '1');
  }

  async function exerciseRefresh(page) {
    const refresh = page.locator('select[name="refresh"]');
    for (const mode of ['on','off']) {
      await refresh.selectOption(mode);
      const levels = mode === 'on' ? [100,61,100,61,'unknown'] : [100,61,33,15,'unknown'];
      const readings = mode === 'on' ? ['1','1','1','1','Lost'] : ['1','1','Unreliable','Unreliable','Lost'];
      for (let i = 0; i < levels.length; i++) {
        if (i) await page.locator('#next').click();
        await checkMemory(page, levels[i], readings[i]);
        await checkDiagramLayout(page);
      }
      await page.locator('#next').click();
      await page.locator('#prev').click();
      assert.equal(await refresh.inputValue(), mode);
      for (let i = levels.length - 2; i >= 0; i--) {
        await page.locator('#prev').click();
        await checkMemory(page, levels[i], readings[i]);
      }
    }
    await page.locator('[data-action="reset"]').click();
    assert.equal(await refresh.inputValue(), 'on');
    await checkMemory(page, 100, '1');
  }

  test('offline SRAM feedback and DRAM retention at projection and phone sizes', options, async () => {
    const {chromium} = createRequire(import.meta.url)(modulePath);
    const browser = await chromium.launch({channel:'chrome'});
    try {
      for (const viewport of [{width:1280, height:720}, {width:390, height:844}]) {
        const context = await browser.newContext({viewport, offline:true, reducedMotion:'reduce'});
        const page = await context.newPage();
        page.setDefaultTimeout(3500);
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        page.on('requestfailed', request => errors.push(request.url()));
        page.on('request', request => { if (!request.url().startsWith(directory)) errors.push(request.url()); });
        await page.goto(entry.href + '#sram-dram-cells');
        await exerciseLatch(page);
        await page.goto(entry.href + '#sram-dram-refresh');
        await exerciseRefresh(page);
        assert.deepEqual(errors, []);
        await context.close();
      }
    } finally {
      await browser.close();
    }
  });
}
