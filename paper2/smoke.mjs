// Runs against freshly extracted ZIP files, without HTTP or access to the checkout's web tree.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
const [root,edition]=process.argv.slice(2);
const {chromium}=createRequire(import.meta.url)(process.env.AS9618_PLAYWRIGHT_MODULE);
const chrome=await chromium.launch({channel:'chrome'});
const base=pathToFileURL(root+'/').href;
const routes=JSON.parse(await readFile(join(root,'routes.json'),'utf8')).lessons;
const failures=[];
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
    await page.locator('#s9-u01.active').waitFor();
    await page.keyboard.press('ArrowRight');
    await page.locator('.filtered .result').waitFor();
    await page.keyboard.press('ArrowRight');
    await page.locator('#e067.active').waitFor();
    await page.locator('#extras').click();
    await page.locator('#outline .summaryLink:visible').last().click();
    await page.locator('.support.active').waitFor();
    await page.locator('#next').click();
    await page.locator('#e067.active').waitFor();
    await page.locator('#contents').click();
    await page.locator('#read').click();
    await page.locator('.reading').waitFor();
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.slide:visible').count(),1);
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
  await fallback.locator('.booking .result').waitFor();
}finally{await chrome.close();}
assert.deepEqual(failures,[]);
console.log('Extracted ZIP, both sizes and no-script fallback passed',edition);
