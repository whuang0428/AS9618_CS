import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';

const runtime = process.env.AS9618_PLAYWRIGHT_MODULE;
const skip = runtime ? false : 'Set AS9618_PLAYWRIGHT_MODULE to run the offline Chrome check.';
const entry = new URL('../web/course-v3/section-7/index.html', import.meta.url).href;

for (const viewport of [{width:1280,height:720}, {width:390,height:844}]) {
  test('Section 7 · diagnosis before answers, OCR and speech direction · '+viewport.width, {skip}, async t => {
    const {chromium} = createRequire(import.meta.url)(runtime);
    const browser = await chromium.launch({channel:'chrome',headless:true,chromiumSandbox:true});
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
    await go('opening');
    assert.match(await read(),/Leo.*exam notices.*teacher.*Omar tests.*leave out a failed test/s);
    await stage.locator('img').evaluate(image => image.decode());
    // The lesson link can skip the chapter opening.
    await page.goto(new URL('../lesson-038/index.html',entry).href,{waitUntil:'commit'});
    await page.locator('#stage[data-slide="professional-ethics"]').waitFor();
    assert.match(await read(),/Leo.*Omar tests.*school.*report.*teacher.*Room 12.*Monday.*Tuesday.*Only report.*passed.*what would you write/is);
    assert.doesNotMatch(await read(),/miss his exam|Omar reports|retest|duty to report/);
    await step();
    assert.match(await read(),/stop checking dates.*miss his exam.*true.*mislead the school/s);
    assert.doesNotMatch(await read(),/Omar reports|retest|duty to report/);
    await step();
    assert.match(await read(),/Omar reports the error.*teacher checks dates.*retest.*Professional ethics.*honestly/s);
    await stage.locator('[data-action="previous"]').click();
    assert.doesNotMatch(await read(),/Omar reports|retest|duty to report/);
    await stage.locator('[data-action="reset"]').click();
    assert.doesNotMatch(await read(),/miss his exam|Omar reports|retest|duty to report/);
    await go('bcs');
    assert.match(await read(),/Public interest.*wrong date.*Leo/s);
    await go('ieee');
    assert.match(await read(),/Honest claims.*room number correctly.*day wrong/s);
    await go('professional-duties');
    assert.doesNotMatch(await read(),/Confidentiality/);
    await step();
    assert.match(await read(),/Leo made a private voice sample.*Separate case.*Omar helps a school choose a supplier.*Back at the app company/s);
    assert.doesNotMatch(await read(),/Confidentiality|Conflict of interest/);
    await step(3);
    assert.match(await read(),/Accountability/);
    await go('record-error');
    assert.deepEqual(await stage.locator('.visit-test strong').allTextContents(),['42 · Dev','24 · Lee']);
    await step(3);
    assert.match(await read(),/42 sees record 24/);
    await go('free-software');
    assert.doesNotMatch(await read(),/All four freedoms/);
    await step();
    assert.match(await read(),/All four freedoms/);
    await go('ai');
    await step(2);
    assert.match(await read(),/program predicts 7/);
    await page.locator('#next').click();
    assert.equal(await stage.getAttribute('data-slide'),'training');
    assert.equal(await stage.locator('.bitmap').count(),3);
    assert.match(await read(),/different model guessed 1 for the left image.*labelled it 7.*Test · hidden label.*pixel affects future guesses/s);
    await step();
    assert.match(await read(),/Test · 7/);
    await go('translation');
    for (const [capture,check,raw,spoken] of [['blur','no','Sorte','Type'],['blur','yes','Sorte','Exit'],['clear','no','Sortie','Exit']]) {
      await stage.locator('[name=capture]').selectOption(capture);
      await stage.locator('[name=check]').selectOption(check);
      await step();
      assert.equal(await stage.locator('.ocr-letters').last().getAttribute('aria-label'),raw);
      await step(4);
      assert.equal(await stage.locator('[data-audio]').last().innerText(),spoken);
    }
    await go('speech');
    assert.equal(await stage.locator('.station-plan').count(),0);
    await step(3);
    assert.match(await stage.locator('.station-plan').textContent(),/Kiosk.*Exit/);
    await go('faces');
    assert.equal(await stage.locator('.portrait').count(),1);
    await step();
    assert.equal(await stage.locator('.portrait').count(),2);
    assert.doesNotMatch(await read(),/No match/);
    await step();
    assert.match(await read(),/No match/);
    assert.deepEqual(errors,[]);
  });
}
