import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import test from 'node:test';

export function bufferChecks(entry) {
  const modulePath = process.env.AS9618_PLAYWRIGHT_MODULE;
  const options = {skip:modulePath ? false : 'Set AS9618_PLAYWRIGHT_MODULE to the installed Playwright package.'};
  const checkpoints = {
    0: {queue:['','','','','','',''], sender:['BCDEF','CDEF','DEF','EF','F','',''], release:5},
    2: {queue:['BC','CD','DE','EF','F','',''], sender:['DEF','EF','F','','','',''], release:3},
    4: {queue:['BCDE','CDEF','DEF','EF','F','',''], sender:['F','','','','','',''], release:1}
  };

  async function checkLanes(page, capacities, frame, rate) {
    const preHandoff = frame === 0;
    const time = preHandoff ? 0 : frame - 1;
    const n = Math.min(6, time * rate);
    const completed = 'ABCDEF'.slice(0,n);
    const timeText = preHandoff ? 'Before handoff · 0 s' : 'Elapsed · '+time+' s';
    assert.equal(await page.locator('.bf-time').innerText(),timeText);
    for (const cap of capacities) {
      const ref = checkpoints[cap];
      const expected = {
        sender:preHandoff ? 'ABCDEF' : ref.sender[n],
        queue:preHandoff ? '' : ref.queue[n],
        writing:preHandoff ? '' : ('ABCDEF'[n] || ''),
        written:completed,
        freeAt:preHandoff || n < ref.release ? '' : String(ref.release/rate)
      };
      const lane = page.locator('.bf-lane[data-slots="'+cap+'"]');
      assert.deepEqual(await lane.evaluate(el=>({
        sender:el.dataset.sender,queue:el.dataset.queue,writing:el.dataset.writing,
        written:el.dataset.written,freeAt:el.dataset.freeAt
      })),expected);
      const visible = lane.locator('svg:visible');
      assert.deepEqual(await visible.locator('.bf-strip').allTextContents(),
        [expected.sender || '—',expected.writing || '—',expected.written || '—']);
      assert.equal((await visible.locator('.bf-slot-word').allTextContents()).join('').replaceAll('·',''),expected.queue);
      assert.equal(await visible.locator('.bf-screen-word').textContent(),
        preHandoff ? 'READY' : expected.sender ? 'WAIT' : 'FREE');
      assert.equal(await visible.locator('.bf-lit').count(),expected.writing ? 1 : 0);
    }
  }

  test('buffer comparisons preserve six blocks, FIFO order, release times and equal write rates', options, async () => {
    const {chromium} = createRequire(import.meta.url)(modulePath);
    const browser = await chromium.launch({channel:'chrome'});
    try {
      for (const viewport of [{width:1280,height:720},{width:390,height:844}]) {
        const context = await browser.newContext({viewport,offline:true,reducedMotion:'reduce'});
        const page = await context.newPage();
        page.setDefaultTimeout(4000);
        const errors = [];
        page.on('pageerror',e=>errors.push(e.message));
        for (const [id,capacities] of [['buffer',[0,4]],['buffer-capacity',[2,4]]]) {
          await page.goto(entry.href+'#'+id);
          for (const rate of [1,2]) {
            await page.locator('[name="writer-rate"]').selectOption(String(rate));
            for (let frame=0; frame<8; frame++) {
              if (frame) await page.locator('#next').click();
              await checkLanes(page,capacities,frame,rate);
              const reading = await page.evaluate(() => {
                const routes = document.querySelector('.bf-routes').getBoundingClientRect();
                const article = document.querySelector('#stage article').getBoundingClientRect();
                const footer = document.querySelector('.controls').getBoundingClientRect();
                const [first,second] = [...document.querySelectorAll('.bf-lane')].map(el=>el.getBoundingClientRect());
                return {width:document.documentElement.scrollWidth,routesBottom:routes.bottom,
                  stacked:Math.abs(first.left-second.left)<1 && first.bottom<=second.top+1,
                  routesTop:routes.top,bottom:article.bottom,footer:footer.top};
              });
              assert.ok(reading.width <= viewport.width, id+' horizontal overflow');
              assert.ok(reading.stacked,id+' compare aligned routes from top to bottom');
              assert.ok(reading.routesTop >= 0 && reading.routesBottom <= reading.footer+1, id+' both routes should fit');
              if (viewport.width === 1280) assert.ok(reading.bottom <= reading.footer+1, id+' projection footer');
            }
            await page.keyboard.press('ArrowLeft');
            await checkLanes(page,capacities,6,rate);
            await page.locator('[data-action="reset"]').click();
            await checkLanes(page,capacities,0,1);
            assert.equal(await page.locator('[name="writer-rate"]').inputValue(),'1');
          }
          await page.keyboard.press('ArrowRight');
          await page.keyboard.press('ArrowRight');
          await page.locator('[name="writer-rate"]').selectOption('2');
          await checkLanes(page,capacities,2,2);
          await page.locator('[name="writer-rate"]').selectOption('1');
          await checkLanes(page,capacities,2,1);
          await page.locator('[name="writer-rate"]').selectOption('2');
          for (let frame=2; frame<8; frame++) await page.locator('#next').click();
          assert.notEqual(new URL(page.url()).hash,'#'+id);
          await page.locator('#prev').click();
          assert.equal(new URL(page.url()).hash,'#'+id);
          assert.equal(await page.locator('[name="writer-rate"]').inputValue(),'2');
          await checkLanes(page,capacities,7,2);
          await page.locator('[data-action="reset"]').click();
          assert.equal(await page.locator('[name="writer-rate"]').inputValue(),'1');
          await checkLanes(page,capacities,0,1);
        }
        assert.deepEqual(errors,[]);
        await context.close();
      }
    } finally { await browser.close(); }
  });
}
