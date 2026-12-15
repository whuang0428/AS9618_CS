import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';

const runtime = process.env.AS9618_PLAYWRIGHT_MODULE;
const skip = runtime ? false : 'Set AS9618_PLAYWRIGHT_MODULE to run the offline Chrome check.';
const entry = new URL('../web/course-v3/section-6/index.html', import.meta.url).href;

for (const viewport of [{width:1280,height:720}, {width:390,height:844}]) {
  test('Section 6 · fictional records, check digits and parity checkpoints · '+viewport.width, {skip}, async t => {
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
    await go('password-authentication');
    assert.doesNotMatch(await read(),/Opened · read only/);
    assert.equal(await stage.locator('.id-field').count(),4);
    assert.equal(await stage.locator('form,input').count(),0);
    await stage.getByRole('button',{name:'Check sign-ins'}).click();
    assert.match(await read(),/Match\s+Mismatch/);
    assert.doesNotMatch(await read(),/Opened · read only/);
    await stage.getByRole('button',{name:'Show access'}).click();
    assert.match(await read(),/Opened · read only\s+None/);
    await go('virus-and-spyware');
    await stage.locator('[data-photo="simulated-scan-report.svg"]').click();
    const viewer = page.locator('#photo-viewer');
    await viewer.locator('img').evaluate(img => img.decode());
    assert.match(await viewer.innerText(), /Simulated scan report/);
    await viewer.locator('[data-photo-close]').click();
    await go('check-digit');
    // 4276 and 4726 differ by 10 in the weighted sum, so the transposition passes.
    for (const [index,digit,supplied] of [[0,9,9],[1,9,8],[2,0,0],[3,9,9]]) {
      await stage.locator('select').selectOption({index});
      assert.doesNotMatch(await read(),/47269|47268|24620|42769/);
      await step(4);
      assert.deepEqual(await stage.locator('.int-cards b').allTextContents().then(x=>x.slice(1)),['?','?']);
      await step();
      assert.deepEqual(await stage.locator('.int-cards b').allTextContents().then(x=>x.slice(1)),[String(digit),String(supplied)]);
      await step();
      assert.match(await read(),digit===supplied?/digits agree/:/digits differ/);
    }
    await go('block-parity-build');
    await stage.locator('[data-step="3"]').click();
    assert.equal(await stage.getAttribute('data-frame'),'3');
    await stage.locator('[data-step="11"]').click();
    assert.equal(await stage.getAttribute('data-frame'),'11');
    await go('block-parity-check');
    await stage.locator('[data-step="12"]').click();
    assert.equal(await stage.locator('.int-intersection').count(),0);
    await step();
    assert.equal(await stage.locator('.int-intersection').innerText(),'0');
    await step();
    assert.equal(await stage.locator('.int-intersection').innerText(),'1');
    await stage.locator('select').selectOption({index:2});
    await stage.locator('[data-step="12"]').click();
    await step();
    assert.match(await read(), /four corners changed/);
    assert.equal(await stage.locator('.int-intersection').count(),0);
    assert.deepEqual(errors,[]);
  });
}
