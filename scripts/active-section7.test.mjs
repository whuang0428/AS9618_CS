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
      for (let i=0; i<count; i++) await page.locator('#next').click();
    };
    const pick = (name,value) => stage.locator('[data-pick="'+name+'"][data-value="'+value+'"]').click();
    await go('opening');
    assert.match(await read(),/Leo.*exam notices.*Omar finds a mistake.*teacher.*software tester/is);
    await stage.locator('img').evaluate(image => image.decode());
    // The lesson link can skip the chapter opening.
    await page.goto(new URL('../lesson-038/index.html',entry).href,{waitUntil:'commit'});
    await page.locator('#stage[data-slide="professional-ethics"]').waitFor();
    const conclusion = /miss Monday|Omar must report|retest|stop checking dates/i;
    assert.match(await read(),/Leo.*Omar.*report.*school.*Monday.*Room 12.*Only report.*passed.*What would you put/is);
    assert.ok(await stage.locator('details p').isHidden());
    await stage.locator('details summary').click();
    assert.match(await read(),/Tuesday.*Room twelve/is);
    assert.doesNotMatch(await read(),conclusion);
    await pick('report','room');
    assert.match(await read(),/Room 12 was read correctly.*true.*wrongly assume/is);
    assert.doesNotMatch(await stage.locator('.sheet-paper').innerText(),/Tuesday/);
    await pick('report','both');
    assert.match(await stage.locator('.sheet-paper').innerText(),/Tuesday instead of Monday/);
    assert.doesNotMatch(await read(),conclusion);
    await step();
    assert.match(await read(),/Omar must report.*honestly.*stop checking dates.*miss Monday.*check dates.*retest/is);
    await page.locator('#prev').click();
    assert.doesNotMatch(await read(),conclusion);
    assert.ok(await stage.locator('[data-value="both"][aria-pressed="true"]').isVisible());
    await page.locator('#reset').click();
    assert.doesNotMatch(await read(),conclusion);
    assert.equal(await stage.locator('[aria-pressed="true"], details[open]').count(),0);
    await go('bcs');
    assert.match(await read(),/Public interest.*pupil could miss an exam/is);
    assert.doesNotMatch(await read(),/Report the wrong date/);
    await step();
    assert.match(await read(),/Report the wrong date/);
    await stage.locator('[data-go="4"]').click();
    assert.match(await read(),/supplier wants Leo’s private recording/);
    await step();
    assert.match(await read(),/Keep the recording private/);
    await go('ieee');
    assert.match(await read(),/Honest claims.*reads all notices correctly/is);
    await step(2);
    assert.match(await read(),/Honest claims.*Room 12 correctly.*wrong day/is);
    await step(2);
    assert.match(await read(),/Credit Omar.*Retest pending.*Only a new test/is);
    await go('professional-duties');
    const duties = [
      [/no training/, /Competence/, /expertise Omar lacks/, /audio specialist/],
      [/Leo_voice.wav/, /Confidentiality/, /expose Leo/, /authorised reviewers/],
      [/bidder offers him a gift/, /Conflict of interest/, /favour this bidder/, /independent review/],
      [/draft that says all tests passed/, /Accountability/, /before signing/, /responsible for what you sign/],
    ];
    for (const [i,[facts,duty,risk,response]] of duties.entries()) {
      assert.match(await read(),facts);
      assert.doesNotMatch(await read(),duty);
      await pick('duty'+i,'a');
      assert.match(await read(),duty);
      assert.match(await read(),risk);
      await pick('duty'+i,'b');
      assert.match(await read(),response);
      await step();
    }
    assert.match(await read(),/enforceable rules.*lawful.*Ethical judgement/is);
    await go('record-error');
    const clinic = stage.locator('img.clinic');
    await clinic.evaluate(image => image.decode());
    assert.match(await clinic.getAttribute('alt'),/Dev.*42.*24.*Lee/);
    await pick('log','hide');
    assert.match(await read(),/omitted the fault.*Ben credited.*fault omitted/is);
    assert.doesNotMatch(await read(),/Dev sees/);
    await step(2);
    assert.deepEqual(await stage.locator('.path tbody tr:last-child td').allTextContents(),['Dev sees 42 · Dev','Dev sees 24 · Lee']);
    await go('free-software');
    assert.doesNotMatch(await read(),/all four freedoms/i);
    await pick('verdict','no');
    assert.match(await read(),/Reconsider the price.*all four freedoms.*can be sold/is);
    await go('ai');
    await step(2);
    assert.match(await read(),/program predicts 7/);
    await pick('sample','slant');
    await step(2);
    assert.match(await read(),/program predicts 1/);
    await step();
    assert.equal(await stage.getAttribute('data-slide'),'training');
    assert.equal(await stage.locator('.rc-pixels').count(),3);
    assert.match(await read(),/Test.*Label hidden.*different model guessed 1 for the left image.*labelled it 7.*pixel affects future guesses/is);
    await step();
    assert.equal(await stage.locator('.rc-digits strong').nth(1).innerText(),'Label 7');
    await go('image-recognition');
    for (const [region,result] of [['platform','4'],['sign','Sortie']]) {
      await pick('region',region);
      await step();
      assert.equal(await stage.locator('.rc-letters').getAttribute('aria-label'),result);
    }
    await go('translation');
    for (const [capture,check,raw,spoken] of [['blur','no','Sorte','Type'],['blur','yes','Sorte','Exit'],['clear','no','Sortie','Exit']]) {
      await pick('capture',capture);
      await pick('check',check);
      await step();
      assert.equal(await stage.locator('.rc-letters').last().getAttribute('aria-label'),raw);
      await step(4);
      assert.equal(await stage.locator('[data-audio]').last().innerText(),spoken);
    }
    await go('speech');
    assert.equal(await stage.locator('.rc-plan').count(),0);
    await step(3);
    assert.match(await stage.locator('.rc-plan').textContent(),/Kiosk.*Exit/s);
    await go('faces');
    assert.equal(await stage.locator('.rc-face').count(),1);
    await step();
    assert.equal(await stage.locator('.rc-face').count(),2);
    assert.doesNotMatch(await read(),/No match/);
    await step();
    assert.match(await read(),/No match/);
    await pick('limit','15');
    assert.match(await read(),/suggests Sam.*false match/is);
    await go('tracking');
    await step(3);
    assert.match(await read(),/50, 80, 110.*moves right.*start the next camera/is);
    await pick('direction','west');
    await step(3);
    assert.match(await read(),/50, 20, 5.*moves left.*right camera idle/is);
    assert.deepEqual(errors,[]);
  });
}
