import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import test from 'node:test';

export function logicChecks(entry) {
  const modulePath = process.env.AS9618_PLAYWRIGHT_MODULE;
  const options = {skip: modulePath ? false : 'Set AS9618_PLAYWRIGHT_MODULE to the installed Playwright package.'};

  async function checkSymbols(page) {
    const symbols = await page.locator('#stage .lg-gate').evaluateAll(gates => gates.map(gate => ({
      name: gate.dataset.gate,
      curves: gate.querySelectorAll('.lg-xor-curve').length,
      bubbles: [...gate.querySelectorAll('circle')].map(circle => {
        const {width,height} = circle.getBoundingClientRect();
        return width > 0 && Math.abs(width - height) < 0.1;
      })
    })));
    assert.ok(symbols.length);
    for (const {name, curves, bubbles} of symbols) {
      assert.equal(curves, name === 'XOR' ? 1 : 0, name);
      assert.deepEqual(bubbles, ['NOT','NAND','NOR'].includes(name) ? [true] : [], name);
    }
  }

  async function setInputs(page, names, bits) {
    for (let i = 0; i < names.length; i++) {
      const button = page.locator('[data-lg-switch="' + names[i] + '"]');
      if ((await button.getAttribute('aria-pressed') === 'true') !== (bits[i] === '1')) await button.click();
    }
  }

  async function singleGateTables(page) {
    await page.goto(entry.href + '#gate-truth-tables');
    // In the order 0,1 or 00,01,10,11. These expected values do not use the slide's gate evaluator.
    const columns = {NOT:'10', AND:'0001', OR:'0111', NAND:'1110', NOR:'1000', XOR:'0110'};
    for (const [name, column] of Object.entries(columns)) {
      const unary = name === 'NOT';
      await page.locator('[data-lg-gate]').selectOption(name);
      await checkSymbols(page);
      assert.equal(await page.locator('[data-lg-switch="B"]').isVisible(), !unary);
      for (let row = 0; row < column.length; row++) {
        const input = row.toString(2).padStart(unary ? 1 : 2, '0');
        await setInputs(page, unary ? 'A' : 'AB', input);
        const selected = page.locator('.lg-readings tr.lg-selected td');
        assert.equal((await selected.allTextContents()).join(''), input + '?');
        await page.locator('[data-action="advance"]').click();
        assert.equal((await selected.allTextContents()).join(''), input + column[row], name + ' ' + input);
        assert.equal(await page.locator('.lg-readings svg text').last().textContent(), 'Q ' + column[row]);
        await page.locator('[data-action="previous"]').click();
      }
      await page.locator('[data-action="advance"]').click();
      await page.locator('[data-action="advance"]').click();
      assert.equal((await page.locator('.lg-readings tbody tr td:last-child').allTextContents()).join(''), column);
      await page.locator('[data-lg-restore]').click();
      assert.equal(await page.locator('[data-lg-gate]').inputValue(), name);
      assert.equal(await page.locator('.lg-lab').getAttribute('data-values'), '01');
      await page.locator('[data-action="reset"]').click();
      assert.equal(await page.locator('[data-lg-gate]').inputValue(), 'AND');
      assert.equal(await page.locator('.lg-lab').getAttribute('data-values'), '01');
    }
  }

  async function traceCircuit(page) {
    await page.goto(entry.href + '#trace-circuit');
    const read = async () => (await page.locator('.lg-readings tbody td').allTextContents()).join('');
    // X = A XOR B, Y = NOT C, Q = X AND Y.
    const columns = ['00111100','10101010','00101000'];
    for (let row = 0; row < 8; row++) {
      const input = row.toString(2).padStart(3, '0');
      await setInputs(page,'ABC',input);
      for (let frame = 0; frame <= 3; frame++) {
        const states = columns.map((col,i) => i < frame ? col[row] : '?');
        assert.equal(await read(), input + states.join(''));
        assert.deepEqual((await page.locator('.lg-readings svg text').allTextContents()).slice(-3),
          states.map((state,i) => ['X','Y','Q'][i] + ' ' + state));
        if (frame < 3) await page.keyboard.press('ArrowRight');
      }
      await page.keyboard.press('ArrowLeft');
      assert.equal(await read(), input + columns[0][row] + columns[1][row] + '?');
      await page.locator('[data-action="reset"]').click();
      assert.equal(await read(), '010???');
    }
  }

  async function checkConstructedCircuit(page, narrow) {
    await page.goto(entry.href + '#table-circuit');
    const diagram = page.locator('.lg-wide');
    assert.equal(await diagram.locator('.lg-gate').count(),5); // three inverters and two cascaded AND gates
    await page.keyboard.press('ArrowRight');
    assert.equal(await diagram.locator('.lg-gate').count(),8); // another inverter and two AND gates
    await page.keyboard.press('ArrowRight');
    assert.equal(await diagram.locator('.lg-gate').count(),9); // final OR
    await checkSymbols(page);
    assert.equal(await diagram.locator('text').last().textContent(),'Q');
    if (narrow) {
      const box = await diagram.evaluate(el => ({visible:el.clientWidth, full:el.scrollWidth}));
      assert.ok(box.visible < box.full);
      await diagram.focus();
      await page.keyboard.press('ArrowRight');
      assert.ok(await diagram.evaluate(el => el.scrollLeft > 0));
      assert.equal(new URL(page.url()).hash,'#table-circuit');
      await page.keyboard.press('ArrowLeft');
      assert.equal(await diagram.evaluate(el => el.scrollLeft),0);
    }
    await page.locator('[data-action="reset"]').click();
    assert.equal(await diagram.locator('.lg-gate').count(),5);
  }

  test('offline logic labs: every input, intermediate wire, truth-table row and reset', options, async () => {
    const {chromium} = createRequire(import.meta.url)(modulePath);
    const browser = await chromium.launch({channel:'chrome'});
    try {
      for (const viewport of [{width:1280,height:720},{width:390,height:844}]) {
        const context = await browser.newContext({viewport, offline:true, reducedMotion:'reduce'});
        const page = await context.newPage();
        page.setDefaultTimeout(4000);
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        await singleGateTables(page);
        await traceCircuit(page);
        await checkConstructedCircuit(page, viewport.width === 390);
        assert.deepEqual(errors,[]);
        await context.close();
      }
    } finally {
      await browser.close();
    }
  });
}
