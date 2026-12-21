import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {test} from 'node:test';

const runtime = process.env.AS9618_PLAYWRIGHT_MODULE;
const skip = runtime ? false : 'Set AS9618_PLAYWRIGHT_MODULE to run the offline Chrome check.';
const entry = new URL('../web/course-v3/section-3/index.html', import.meta.url).href;

for (const viewport of [{width:1280,height:720}, {width:390,height:844}]) {
  test('Section 3 · touch, SSD, sensor examples and held heater state at '+viewport.width, {skip}, async () => {
    const {chromium} = createRequire(import.meta.url)(runtime);
    const browser = await chromium.launch({channel:'chrome'});
    try {
      const page = await browser.newPage({viewport,offline:true,reducedMotion:'reduce'});
      const errors = [];
      page.on('pageerror', e=>errors.push(e.message));
      page.setDefaultTimeout(5000);
      const go = id=>page.goto(entry+'#'+id);
      const read = (selector='#stage')=>page.locator(selector).innerText();
      const click = selector=>page.locator(selector).click();
      const advance = async (steps=1)=>{ for(let i=0;i<steps;i++) await click('#next'); };
      await go('why-hardware');
      await click('#contents');
      assert.deepEqual(await page.locator('.course-links a').evaluateAll(items=>items.map(a=>a.getAttribute('href'))),
        ['../section-2/index.html','../index.html','../section-4/index.html']);
      await page.keyboard.press('Escape');
      await go('touchscreen');
      await advance();
      for (const [index,x,y] of [[0,1,1],[1,4,1],[2,3,2]]) {
        await click('[data-hw-choice="'+index+'"]');
        const svg=await page.locator('.hw-picture svg').allTextContents();
        assert.ok(svg[0].includes('column '+x+', row '+y));
        assert.ok(svg[1].includes('('+x+', '+y+')'));
      }
      await go('speakers');
      await advance();
      assert.match(await read(),/Current in the coil creates a magnetic field.*Reversing the current reverses the force/s);
      await go('flash-operation');
      assert.equal(await page.locator('.fl-intro image').getAttribute('href'),'photos/flash.webp');
      assert.equal(await page.locator('.fl-cell').count(),0);
      await click('.fl-page summary');
      assert.equal(await page.locator('.fl-selected').getAttribute('data-fl-page'),'B0/P0');
      await advance();
      assert.equal(await page.locator('[data-fl-cutaway="0"] [data-fl-electrons]').count(),1);
      assert.equal(await page.locator('[data-fl-cutaway] text').filter({hasText:'Floating gate'}).count(),2);
      await advance();
      assert.equal(await read('[data-fl-power]'),'OFF');
      assert.equal(await page.locator('[data-fl-charge="trapped"]').count(),1);
      await go('touch-summary');
      assert.match(await read(),/Capacitive.*Resistive/s);
      await advance();
      assert.match(await read(),/Infra-red grid.*Optical imaging.*Acoustic waves.*ticket machine/s);
      await go('printers-summary');
      await advance();
      assert.match(await read(),/FDM.*SLA.*DLP.*SLS.*powder bed/s);
      await go('optical-disc');
      await advance(2);
      assert.match(await read(),/Press Reset, then select Write at step 1/);
      await click('[data-action="reset"]');
      await click('[data-hw-choice="1"]');
      assert.match(await read(),/Find the pale area/);
      await advance();
      assert.match(await read(),/Mark formed/);
      await advance();
      assert.match(await read(),/Read the mark later/);
      await go('storage-mechanisms-summary');
      await advance();
      assert.match(await read(),/NAND and NOR.*Floating gate.*Control gate.*Two-transistor.*camera card/s);
      await go('buffer-transfer-task');
      assert.match(await read(),/two blocks together at the end of each second/);
      await go('buffer-summary');
      assert.match(await read(),/empty printer buffer.*interrupt.*recent frames for rewind/s);
      await go('embedded-choices');
      assert.match(await read(),/firmware directly without an operating system/);
      await go('startup-instructions');
      assert.match(await read(),/host also controls a museum display.*display’s startup code.*operating-system components in ROM/s);
      await go('paper-e3p01');
      assert.doesNotMatch(await read(),/bootstrap program/);
      await click('[data-phase="1"]');
      assert.match(await read(),/bootstrap program.*CCTV firmware if.*parts of the operating system/s);
      await go('control-summary');
      assert.match(await read(),/monitors animal movement.*controls recording/s);
      await go('gate-truth-tables');
      await advance(2);
      assert.match(await read(),/Press Reset to return to step 1, then choose another gate/);
      await click('[data-action="reset"]');
      await page.locator('[data-lg-gate]').selectOption('XOR');
      const outputs=()=>page.locator('tbody td:last-child').allTextContents();
      assert.deepEqual(await outputs(),['?','?','?','?']);
      await advance(2);
      assert.deepEqual(await outputs(),['0','1','1','0']);
      await go('table-expression');
      assert.match(await read(),/every output is opposite to C.*NOT C/s);
      await go('sensors');
      assert.equal(await page.locator('.hw-sensors svg').count(),4);
      assert.equal(await page.locator('#stage table').count(),0);
      await advance();
      assert.equal(await page.locator('table tbody tr').count(),5);
      assert.match(await read('#stage'),/Light sensor.*Visible light intensity.*daylight threshold/s);
      assert.match(await read(),/gallery logs fading daylight/);
      await go('feedback-rule');
      const after=()=>page.locator('tbody td:last-child').allTextContents();
      assert.deepEqual(await after(),['?','?','?','?']);
      await advance(2);
      assert.deepEqual(await after(),['ON','ON','?','?']);
      await advance(2);
      assert.deepEqual(await after(),['ON','ON','OFF','OFF']);
      assert.match(await read(),/heater stay on at the first 19 °C reading but stay off at the second.*ON after 17 °C and OFF after 20 °C/s);
      await click('#prev');
      assert.deepEqual(await after(),['ON','ON','OFF','?']);
      await click('[data-action="reset"]');
      assert.deepEqual(await after(),['?','?','?','?']);
      assert.deepEqual(errors,[]);
    } finally {
      await browser.close();
    }
  });
}
