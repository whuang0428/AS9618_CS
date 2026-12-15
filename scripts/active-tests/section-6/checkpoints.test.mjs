import test from 'node:test';
import assert from 'node:assert/strict';
import { copyFile, cp, mkdtemp, readFile, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';

const chapter = process.env.AS9618_S6_CHECKPOINT_DIR || process.env.AS9618_SECTION6_TEST_ROOT || fileURLToPath(new URL('../../../web/course-v3/section-6/',import.meta.url));
const sets = {
  security: [['E045',2],['E6S01',2],['E6S02',3],['E6S03',5],['E6S04',4],['E6S05',4]],
  integrity: [['E6I01',5],['E049',2],['E6I02',5],['E6I03',2],['E6I04',3]]
};
const chapterFile = name => readFile(join(chapter,name));
const html = (await chapterFile('checkpoints.html')).toString();
const sources = JSON.parse(await chapterFile('papers/sources.json'));
const context = {window:{}};
runInNewContext((await chapterFile('papers.js')).toString(),context);
const papers = context.window.S6Papers;
const unescape = text => text.replaceAll('&amp;','&').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"');

test('checkpoint order, marks, teacher feedback and all original QP/MS images match the source register',async()=>{
  assert.deepEqual([...html.matchAll(/class="question" id="[^"]+" data-paper="([^"]+)" data-marks="(\d+)"/g)].map(x=>[x[1],Number(x[2])]),Object.values(sets).flat());
  for(const [key,entries] of Object.entries(sets)) {
    assert.ok(html.includes('id="'+key+'" data-total="'+entries.reduce((n,[,marks])=>n+marks,0)+'"'));
    for(const [id] of entries) {
      const start=html.indexOf('id="'+key+'-'+id.toLowerCase()+'"');
      const item=unescape(html.slice(start,html.indexOf('</article>',start)));
      assert.ok(item.includes(papers[id].source),id);
      for(const point of papers[id].points) assert.ok(item.includes(point),id);
      for(const line of papers[id].sample.split('\n')) assert.ok(item.includes(line),id);
      const expected = [...sources[id].qp.clips,...sources[id].ms.clips];
      assert.deepEqual([...item.matchAll(/<img loading="lazy" src="papers\/([^"]+)"/g)].map(m=>m[1]),expected.map(img=>img.image));
      for(const img of expected) {
        assert.equal(createHash('sha256').update(await chapterFile('papers/'+img.image)).digest('hex'),img.sha256);
      }
    }
  }
  assert.match(html,/2 teacher marks · scored separately from the 20-mark checkpoint/);
  assert.doesNotMatch(html,/legacy\/|\.\.\/|https?:|<details[^>]*\sopen(?:\s|>)/);
});

const runtime=process.env.AS9618_PLAYWRIGHT_MODULE;
test('isolated offline checkpoint pages preserve teacher reveals, bookended original scans, bookmarks and blank print sheets', {
  skip:!runtime && 'Set AS9618_PLAYWRIGHT_MODULE to the installed Playwright package'
},async()=>{
  const copy=await mkdtemp(join(tmpdir(),'9618-local-checkpoints-'));
  const {chromium}=createRequire(import.meta.url)(runtime);
  const browser=await chromium.launch({channel:'chrome'});
  try {
    for(const file of ['checkpoints.html','checkpoints.css','checkpoints.js']) await copyFile(join(chapter,file),join(copy,file));
    await cp(join(chapter,'papers'),join(copy,'papers'),{recursive:true});
    const entry=pathToFileURL(join(copy,'checkpoints.html')).href;
    for(const viewport of [{width:1280,height:720},{width:390,height:844}]) {
      const page=await browser.newPage({viewport,offline:true,reducedMotion:'reduce'});
      const failures=[];
      page.on('pageerror',e=>failures.push(e.message));
      page.on('requestfailed',r=>failures.push(r.url()));
      page.on('request',r=>{if(!r.url().startsWith(pathToFileURL(copy).href+'/')) failures.push(r.url());});
      for(const [key,entries] of Object.entries(sets)) {
        await page.goto(entry+'#'+key);
        const scope=page.locator('#'+key);
        for(const [index,[id]] of entries.entries()) {
          await scope.locator('[data-paper="'+id+'"]:visible').waitFor();
          const item=scope.locator('.question:visible');
          assert.equal(await item.getAttribute('data-paper'),id);
          assert.equal(await item.locator('details[open]').count(),0);
          assert.equal(await item.locator('.sample > summary').isVisible(),false);
          for(const role of ['question','scheme']) {
            if(role==='scheme') await item.locator('.marking > summary').click();
            const group=role==='question'?item.locator(':scope > .facsimiles'):item.locator('.feedback .facsimiles');
            await group.locator('summary').click();
            for(const link of await group.locator('a.scan').all()) {
              await link.click();
              const img=page.locator('#scan-view[open] img');
              await img.evaluate(i=>i.decode());
              await page.locator('#zoom').click();
              assert.equal(await img.evaluate(i=>i.offsetWidth===i.naturalWidth),true);
              await page.keyboard.press('Escape');
            }
          }
          await item.locator('.sample > summary').click();
          assert.ok(await item.getByText('Teacher-written sample answer',{exact:true}).isVisible());
          if(index+1<entries.length) await scope.locator('[data-next]').click();
        }
        await page.emulateMedia({media:'print'});
        assert.equal(await page.locator('.question:visible').count(),entries.length);
        assert.equal(await page.locator('.question details:visible').count(),0);
        assert.ok(await page.locator('.writing:visible').first().evaluate(e=>e.offsetHeight>0));
        const pdf=await page.pdf({format:'A4',printBackground:true});
        assert.equal(pdf.subarray(0,5).toString(),'%PDF-');
        await page.emulateMedia({media:'screen'});
        await scope.locator('[data-back]').click();
        await scope.locator('[data-paper="'+entries.at(-2)[0]+'"]:visible').waitFor();
        assert.equal(await scope.locator('.question:visible details[open]').count(),0);
        for(const [id] of entries){
          await page.goto(entry+'#'+key+'-'+id.toLowerCase());
          await scope.locator('[data-paper="'+id+'"]:visible').waitFor();
          assert.equal(await page.locator('.question:visible').getAttribute('data-paper'),id);
          assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
        }
      }
      await page.goto(entry+'#exit-ticket');
      assert.equal(await page.locator('.question:visible').getAttribute('data-marks'),'2');
      await page.locator('#exit-ticket .marking > summary').click();
      await page.locator('#exit-ticket .sample > summary').click();
      assert.match(await page.locator('#exit-ticket .sample[open] p').innerText(),/application has them decrypted/);
      assert.deepEqual(failures,[]);
      await page.close();
    }
    const fallback=await browser.newPage({javaScriptEnabled:false,offline:true});
    await fallback.goto(entry+'#integrity-e6i03');
    assert.equal(await fallback.locator('.question:visible').count(),5);
    assert.ok(await fallback.locator('#integrity-e6i03').isVisible());
    await fallback.locator('#integrity-e6i03 .marking > summary').click();
    assert.ok(await fallback.locator('#integrity-e6i03 .sample > summary').isVisible());
    await fallback.close();
  } finally {
    await browser.close();
    await rm(copy,{recursive:true,force:true});
  }
});
