// Runs against freshly extracted ZIP files, without HTTP or access to the checkout's web tree.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
const [root,edition]=process.argv.slice(2);
const {chromium}=createRequire(import.meta.url)(process.env.AS9618_PLAYWRIGHT_MODULE);
const base=pathToFileURL(root+'/').href;
const routes=JSON.parse(await readFile(join(root,'routes.json'),'utf8')).lessons;
const labs=JSON.parse(await readFile(join(root,'section-9/support.json'),'utf8')).filter(p=>p.kind==='experiment');
assert.equal(labs.length,18);
assert.equal(labs.filter(p=>p.from).length,11);
for(const lab of labs){
  assert.equal(routes[lab.lesson][lab.from||lab.id],'section-9/index.html#'+lab.id);
}
const failures=[];
const chrome=await chromium.launch({channel:'chrome',headless:true,chromiumSandbox:true});
try{
  for(const [width,height] of [[1280,720],[390,844]]){
    const page=await chrome.newPage({viewport:{width,height},offline:true});
    page.setDefaultTimeout(4000);
    page.on('requestfailed',r=>failures.push(r.url()));
    page.on('pageerror',e=>failures.push(e.message));
    await page.goto(base+'index.html');
    assert.equal(await page.locator('section.row').count(),5);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.locator('.go').first().click();
    await page.locator('#opening.intro.active').waitFor();
    await page.keyboard.press('ArrowRight');
    await page.locator('#s9-u01.active').waitFor();
    assert.equal(await page.locator('.active .dk-keep').count(),0);
    await page.keyboard.press('ArrowRight');
    assert.deepEqual(await page.locator('.active .dk-keep strong').allTextContents(),['3','8']);
    await page.keyboard.press('ArrowRight');
    assert.match(await page.locator('.active .dk-result').innerText(),/3 ≤ 8/);
    await page.keyboard.press('ArrowRight');
    await page.locator('#e067.active').waitFor();
    await page.locator('#extras').click();
    await page.locator('#outline a[href="#s9-u01--summary"]').click();
    await page.locator('#s9-u01--summary.support.active').waitFor();
    await page.locator('#next').click();
    await page.locator('#e067.active').waitFor();
    await page.locator('#contents').click();
    await page.locator('#read').click();
    await page.locator('.reading').waitFor();
    assert.equal(await page.locator('.walk:visible .scene:not(:empty)').count(),41);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.slide:visible').count(),1);
    const experiment='s9-u04--experiment';
    await page.goto(base+'lesson-052/index.html#'+experiment);
    await page.locator('#'+experiment+'--lab.active .p2-lab').waitFor();
    await page.keyboard.press('ArrowRight');
    assert.match(await page.locator('.active .s9-lab-status').innerText(),/Step 1 \//);
    await page.locator('#return').click();
    await page.locator('#'+experiment+'.active .labLink').waitFor();
    for(const [n,k] of [[49,'unit-1'],[49,'s9-u01--explain-8'],[54,'e071'],[60,'e077'],[69,'e083'],[78,'e092'],[82,'e096'],[92,'summary'],[58,'practice']]){
      await page.goto(base+'lesson-0'+n+'/index.html#'+k);
      const target=routes[n][k];
      await page.waitForURL(base+target);
      const key=target.split('#')[1];
      await page.locator('#'+key).waitFor();
    }
    await page.goto(base+'lesson-093/index.html#e109');
    await page.locator('#e109.active .sheet img').first().waitFor();
    assert.ok((await page.locator('#e109.active').innerText()).includes('(c)'));
    if(edition==='teacher'){
      await page.goto(base+'review.html');
      const extras=page.locator('#supplements');
      assert.equal(await extras.locator('tbody tr').count(),783);
      await extras.locator('select').selectOption({label:'主线'});
      await extras.locator('input').fill('049');
      assert.ok(await extras.locator('tbody tr:visible').count()>0);
      assert.equal(await extras.locator('tbody tr:visible').first().locator('td').nth(1).innerText(),'主线');
      await extras.locator('input').fill('');
      await extras.locator('select').selectOption('');
      await extras.locator('details').first().locator('summary').click();
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await page.locator('a[href="teacher/index.html"]').first().click();
      await page.locator('#query').fill('BYREF');
      await page.locator('#results .index-row').first().waitFor();
    }
    await page.close();
  }
  const fallback=await chrome.newPage({offline:true,javaScriptEnabled:false});
  await fallback.goto(base+'lesson-049/index.html#unit-1');
  await fallback.locator('a').first().click();
  await fallback.locator('#s9-u01--summary').waitFor({timeout:3500});
  assert.ok(await fallback.locator('.slide:visible').count()>0);
  assert.equal(await fallback.locator('.walk:visible .scene:not(:empty)').count(),41);
  const ticket=fallback.locator('#s9-u01 .dk-ticket');
  await ticket.waitFor();
  assert.deepEqual(await ticket.locator('.dk-keep strong').allTextContents(),['3','8']);
  assert.match(await fallback.locator('#s9-u01 .dk-result').innerText(),/3 ≤ 8/);
}finally{await chrome.close();}
assert.deepEqual(failures,[]);
console.log('Extracted ZIP, both sizes and no-script fallback passed',edition);
