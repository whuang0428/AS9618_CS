import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';

const runtime = process.env.AS9618_PLAYWRIGHT_MODULE;
const skip = runtime ? false : 'Set AS9618_PLAYWRIGHT_MODULE to run the offline Chrome check.';
const entry = new URL('../web/course-v3/section-5/index.html', import.meta.url).href;

for (const viewport of [{width:1280,height:720}, {width:390,height:844}]) {
  test('Section 5 · prediction, library calls and debugger checkpoints · '+viewport.width, {skip}, async t => {
    const {chromium} = createRequire(import.meta.url)(runtime);
    const browser = await chromium.launch({channel:'chrome',headless:true});
    t.after(() => browser.close());
    const page = await browser.newPage({viewport,offline:true,reducedMotion:'reduce'});
    const errors = [];
    page.on('pageerror',e=>errors.push(e.message));
    const stage = page.locator('#stage');
    const read = () => stage.innerText();
    const go = async id => {
      await page.goto(entry+'#'+id);
      await page.locator('#stage[data-slide="'+id+'"]').waitFor();
    };
    const step = async (count=1) => {
      for (let i=0; i<count; i++) await stage.locator('[data-action="advance"]').click();
    };
    await go('os-management-summary');
    assert.doesNotMatch(await read(), /Allocate, protect/);
    await step(5);
    assert.match(await read(), /drivers, buffers and interrupts/);
    await go('utility-analysis');
    const widths = await stage.locator('.space-use span').evaluateAll(nodes=>nodes.map(x=>x.getBoundingClientRect().width));
    const total = widths.reduce((a,b)=>a+b);
    assert.deepEqual(widths.map(w=>Math.round(100*w/total)),[70,25,5]);
    await go('program-libraries');
    assert.doesNotMatch(await read(), /9 cm/);
    await step();
    assert.match(await read(), /9 cm/);
    assert.doesNotMatch(await read(), /Draw each side/);
    await step();
    assert.match(await read(), /Draw each side 9 cm/);
    await go('library-call');
    await stage.locator('select[name=area]').selectOption('-4');
    await step(3);
    assert.match(await read(),/No call[\s\S]*Invalid area/);
    await go('library-selection');
    assert.doesNotMatch(await read(),/WritePNG uses the required/);
    await step();
    assert.match(await read(),/WritePNG uses the required/);
    await go('interpreter-loop');
    await stage.locator('[data-step="10"]').click();
    assert.match(await stage.locator('.step-count').innerText(), /11 \/ 13/);
    await step(2);
    assert.match(await stage.locator('.frame').innerText(),/Output\s+0\s+4/);
    await go('debugger-workbench');
    for (const qty of [3,5]) {
      await stage.locator('select').selectOption(String(qty));
      for (const [jump,price] of [[3,2],[9,4]]) {
        await stage.locator('[data-step="'+jump+'"]').click();
        assert.match(await read(), /Before line 2 · Cost 0/);
        await step();
        assert.match(await read(), new RegExp('Before line 3 · Cost '+qty*price));
        assert.match(await read(), /Console output\s+—/);
        await step();
        assert.match(await read(), new RegExp('Console output\\s+'+qty*price));
      }
    }
    assert.deepEqual(errors,[]);
  });
}
