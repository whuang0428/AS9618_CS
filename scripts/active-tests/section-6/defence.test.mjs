import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { cpSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import vm from 'node:vm';

import { chapterFile, chapterPath as root } from './chapter-root.mjs';
const context = vm.createContext({window:{}});
vm.runInContext(readFileSync(join(root,'security.js'),'utf8'),context);
const examples = context.window.S6Security.filter(s => s.frames && /Protecting computer|Threats and|Choosing security/.test(s.group));
const byId = id => examples.find(s => s.id === id);

test('access and file-protection decisions distinguish the user, operation and copy', () => {
  const firewall = byId('firewall-rules');
  for (const port of ['443','22']) {
    const frame = {};
    const host = {querySelector: k => k === 'select' ? {value:port} : frame};
    firewall.onFrame(host,2);
    assert.equal((frame.innerHTML.match(/Pending/g)||[]).length,2);
    firewall.onFrame(host,3);
    const receipts = frame.innerHTML.split('Receipt')[1].split('</tr>')[0];
    assert.equal(receipts.replace(/<[^>]+>/g,''),port==='443'?'Delivered · 1Blocked · 0':'Blocked · 0Delivered · 1');
  }
  const access = byId('hackers-access').frames.map(f => f.html);
  assert.ok(access[1].includes('Matches') && !access[1].includes('1 · Mix.wav'));
  assert.ok(access[2].includes('Approved on enrolled device') && !access[2].includes('1 · Mix.wav'));
  assert.ok(access[3].includes('Denied') && access[3].includes('1 · Mix.wav'));
  const choice = byId('security-selection').frames.map(f => f.html);
  assert.equal((choice[1].match(/Shelf 9 requested/g)||[]).length,3);
  assert.equal((choice[2].match(/Write denied/g)||[]).length,2);
  assert.equal((choice[2].match(/Write permitted/g)||[]).length,1);
  assert.equal((choice[3].match(/No key on this device/g)||[]).length,2);
  assert.equal((choice[3].match(/Readable copy/g)||[]).length,1);
});

const runtime = process.env.AS9618_PLAYWRIGHT_MODULE;
test('offline Chrome shows both traces and the intended destination at every step', {
  skip: runtime ? false : 'Set AS9618_PLAYWRIGHT_MODULE for the two offline browser sizes.'
}, async t => {
  const tmp = mkdtempSync(join(tmpdir(),'as9618-defence-'));
  t.after(() => rmSync(tmp,{recursive:true,force:true}));
  cpSync(root,join(tmp,'copy'),{recursive:true,filter:chapterFile});
  const url = pathToFileURL(join(tmp,'copy/index.html')).href;
  const browser = await createRequire(import.meta.url)(runtime).chromium.launch({channel:'chrome'});
  t.after(()=>browser.close());
  for (const [width,height] of [[1280,720],[390,844]]) {
    const ctx = await browser.newContext({viewport:{width,height},offline:true,reducedMotion:'reduce'});
    const page = await ctx.newPage(); await page.goto(url);
    for (const slide of examples) {
      await page.evaluate(id=>location.hash=id,slide.id);
      await page.waitForFunction(id=>document.querySelector('#stage').dataset.slide===id,slide.id);
      const frames = [];
      for (let i=0; i<slide.frames.length; i++) {
        await page.evaluate(()=>window.scrollTo(0,0));
        const readout = await page.locator('#stage .frame').evaluate(el=>{
          const observations=[...el.querySelectorAll('.df-comparison,.df-zone,.visit-window,.df-sitekey')];
          return {text:el.innerText, overflow:document.body.scrollWidth-innerWidth,
            rectangles:observations.map(o=>{const r=o.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom];})};
        });
        assert.ok(readout.rectangles.length>0,slide.id);
        assert.ok(readout.overflow<=1,slide.id+' page overflow');
        for (const [left,top,right,bottom] of readout.rectangles) {
          assert.ok(left>=0 && top>=0 && right<=width+1 && bottom<=height+1,
            slide.id+' '+width+'px step '+i+' evidence at '+[left,top,right,bottom].join(','));
        }
        frames.push(readout.text);
        if(i+1<slide.frames.length) await page.keyboard.press('ArrowRight');
      }
      const previous=page.locator('[data-action="previous"]');
      await previous.click();
      assert.equal(await page.locator('#stage .frame').innerText(),frames.at(-2));
      await page.locator('[data-action="reset"]').click();
      assert.equal(await page.locator('#stage .frame').innerText(),frames[0]);
      if (slide.id === 'firewall-rules') {
        await page.getByLabel('Destination port').selectOption('22');
        const next = page.locator('[data-action="advance"]');
        while (await next.isEnabled()) await next.click();
        const receipts = page.locator('.df-comparison tbody tr').last();
        assert.deepEqual(await receipts.locator('td').allTextContents(),['Blocked · 0','Delivered · 1']);
      }
    }
    await ctx.close();
  }
});
