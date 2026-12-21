import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {test} from 'node:test';

const runtime = process.env.AS9618_PLAYWRIGHT_MODULE;
const skip = runtime ? false : 'Set AS9618_PLAYWRIGHT_MODULE to run the offline Chrome check.';
const entry = new URL('../web/course-v3/section-1/index.html', import.meta.url).href;

for (const viewport of [{width:1280,height:720}, {width:390,height:844}]) {
  test('Section 1 · locker counts, RGB bytes, carry, paper layout and image checks at '+viewport.width, {skip}, async () => {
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
      await go('count-patterns');
      await advance(2);
      assert.match(await read(),/2ⁿ\s+0 to 2ⁿ − 1.*sensor sends 10 bits/s);
      await go('bcd-money');
      await advance();
      assert.deepEqual(await page.locator('.frame tbody tr:last-child td').allTextContents(),['Bit','0','0','0','1','1']);
      assert.match(await read(),/fraction 0.2 returns.*0011 repeats/s);
      await go('bcd-application');
      assert.match(await read(),/BIOS.*0010 0011.*23/s);
      await advance();
      assert.match(await read(),/barcode reader.*07/s);
      await go('number-applications-summary');
      assert.match(await read(),/0000 0111/);
      assert.match(await read(),/042/);
      await go('twos-weight');
      await advance(2);
      assert.match(await read(),/invert all bits and add 1.*11111001/s);
      await go('sample-a-voltage');
      assert.match(await read(),/Input amplitude.*Level.*Code.*0\.62.*scale from 0 to 1.*1 ms = 0\.001 s/s);
      await advance(6);
      assert.match(await read(),/other input amplitudes/);
      await go('sample-level-accuracy');
      await advance(2);
      assert.match(await read(),/sampling accuracy.*maximum rounding error/s);
      await go('sound-sampler');
      assert.match(await read(),/Halfway between levels.*rounds up/s);
      await go('sample-time-gaps');
      await advance();
      assert.match(await read(),/more closely in time.*amplitude steps stay the same/s);
      await go('bitmap-header');
      assert.match(await read(),/file type identifying a bitmap/);
      await go('vector-drawing-list');
      assert.match(await read(),/mathematically defined shape.*properties/s);
      await go('lossy-lossless-summary');
      assert.match(await read(),/lower picture resolution.*slow links in sync/s);
      await go('sound-settings-summary');
      assert.match(await read(),/time accuracy.*bits per sample.*amplitude levels.*quantisation errors.*amplitude accuracy/s);
      await go('compression-methods-summary');
      assert.match(await read(),/dictionary references.*RLE stores/s);
      assert.match(await read(),/BBBBAAB.*bat research archive/s);
      await go('minimum-width');
      assert.match(await read(),/00\s+01\s+10\s+11/);
      await advance();
      assert.match(await read(),/33\s+6 bits/);
      assert.doesNotMatch(await read(),/11111/);
      await go('hex-colour-values');
      assert.equal(await read('mark'),'A0');
      await advance();
      assert.deepEqual(await page.locator('mark').allTextContents(),['A0','00']);
      assert.deepEqual(await page.locator('.rgb-pair figure div').evaluateAll(items=>
        items.map(el=>getComputedStyle(el).backgroundColor)),['rgb(36, 160, 111)','rgb(36, 0, 111)']);
      await go('twos-wrap');
      for (let column=1;column<=4;column++) {
        await advance();
        const carries = await page.locator('tr:nth-last-child(2) td:not(:first-child)').allTextContents();
        assert.equal(carries.filter(x=>x==='1').length,column);
      }
      await advance();
      assert.deepEqual(await page.locator('.register-boundary b').allTextContents(),['1','0 0 0 0']);
      await go('paper-x04');
      assert.equal(await page.locator('[aria-label="Blank answer"]').count(),3);
      assert.ok(await page.locator('.question-table').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
      await click('[data-original]');
      await page.locator('#source[open]').waitFor();
      await go('compression-by-medium');
      assert.equal(await page.locator('dialog[open]').count(),0);
      await advance(2);
      assert.match(await read(),/80 identical tree symbols/);
      assert.doesNotMatch(await read(),/Edit only its coordinates/);
      await advance();
      assert.match(await read(),/Edit only its coordinates/);
      await go('photo-preview');
      await page.waitForFunction(()=>document.querySelector('.leaf-values')?.innerText.includes('Original'));
      const pixels=await page.locator('.leaf-preview canvas').evaluateAll(items=>
        items.map(el=>[...el.getContext('2d').getImageData(el.width/2,el.height/2,1,1).data.slice(0,3)]));
      for(let i=0;i<6;i+=2) assert.deepEqual(pixels[i],pixels[i+1]);
      assert.ok(pixels[2].every(v=>v%17===0));
      assert.deepEqual(pixels[4],pixels[0].map((v,i)=>Math.abs(v-pixels[2][i])*30));
      assert.ok(pixels[4].some(v=>v>0));
      assert.deepEqual(errors,[]);
    } finally {
      await browser.close();
    }
  });
}
