import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import test from 'node:test';

export function flashChecks(chapter) {
  const entry = new URL('#flash-operation', chapter);
  const modulePath=process.env.AS9618_PLAYWRIGHT_MODULE;
  const options={skip:modulePath?false:'Set AS9618_PLAYWRIGHT_MODULE to the installed Playwright package.'};
  const widths=[{width:1280,height:720},{width:390,height:844}];

  async function readArray(page) {
    return page.locator('.fl-row').evaluateAll(rows=>rows.map(row=>
      Array.from(row.querySelectorAll('[data-fl-bit]'),cell=>cell.dataset.flBit).join('')));
  }

  async function checkLayout(page,width) {
    const {wide,cardWide,over}=await page.evaluate(()=>{
      const card=document.querySelector('.visual');
      return {wide:document.documentElement.scrollWidth>innerWidth+1,
        cardWide:card.scrollWidth>card.clientWidth+1,
        over:document.querySelector('article').getBoundingClientRect().bottom-document.querySelector('.controls').getBoundingClientRect().top};
    });
    assert.equal(wide,false,'Page exceeds viewport width');
    assert.equal(cardWide,false,'Diagram exceeds its card');
    if(width===1280) assert.ok(over<=2,'Frame reaches behind navigation');
  }

  async function runSequence(page,{pattern,writePage,eraseBlock},width) {
    const names=['B0/P0','B0/P1','B1/P0','B1/P1'];
    const select=(key,value)=>page.locator('[data-fl-setting="'+key+'"]').selectOption(String(value));
    const step=async button=>{
      await page.locator('[data-action="'+button+'"]').click();
      await checkLayout(page,width);
    };
    const read=()=>page.locator('[data-fl-reg]').innerText();
    const address=()=>page.locator('[data-fl-bus]').innerText();
    const cellText=()=>page.locator('.fl-cell').innerText();
    const initial=['11','00','11','10'];
    const programmed=initial.slice();
    programmed[writePage]=pattern;
    const erased=programmed.slice();
    erased[eraseBlock*2]=erased[eraseBlock*2+1]='11';

    await select('pattern',pattern);
    await select('writePage',writePage);
    assert.deepEqual(await readArray(page),initial);
    assert.equal(await read(),'—');
    await step('advance');
    assert.deepEqual(await readArray(page),programmed);
    assert.equal(await page.locator('[data-fl-route]').getAttribute('data-fl-route'),'to-array');
    assert.equal((await page.locator('[data-fl-route] text').textContent()).trim(),pattern);
    assert.equal(await page.locator('[data-fl-supply]').getAttribute('data-fl-supply'),'connected');
    for(const column of [0,1]){
      const physical=page.locator('[data-fl-cutaway="'+column+'"]');
      assert.ok((await physical.textContent()).includes(pattern[column]==='0'?'Electrons enter':'Programming inhibited'));
      assert.equal(await physical.locator('[data-fl-electrons]').count(),pattern[column]==='0'?1:0);
    }
    await step('advance');
    assert.equal(await page.locator('[data-fl-power]').innerText(),'OFF');
    assert.equal(await address(),'None');
    assert.equal(await read(),'—');
    assert.equal(await page.locator('[data-fl-setting="column"]').count(),0);
    assert.equal(await page.locator('[data-fl-supply]').getAttribute('data-fl-supply'),'open');
    assert.equal(await page.locator('[data-fl-cutaway][data-fl-charge="trapped"]').count(),1);
    assert.equal(await page.locator('[data-fl-electrons]').count(),0);
    assert.equal(await page.locator('.fl-selected,.fl-target,[data-fl-route]').count(),0);
    assert.deepEqual(await readArray(page),programmed);
    await step('advance');
    assert.equal(await page.locator('[data-fl-power]').innerText(),'ON');
    await select('readPage',(writePage+1)%4);
    assert.equal(await address(),names[(writePage+1)%4]);
    assert.equal(await page.locator('.fl-selected').getAttribute('data-fl-page'),await address());
    await select('readPage',writePage);
    await step('advance');
    assert.equal(await read(),'—');
    for(const column of [0,1]){
      await select('column',column);
      assert.ok((await cellText()).includes(pattern[column]==='1'?'Current flows at the test voltage':'No detectable current'));
    }
    await step('advance');
    assert.equal(await read(),pattern);
    assert.equal(await page.locator('[data-fl-route]').getAttribute('data-fl-route'),'from-page');
    assert.equal((await page.locator('[data-fl-route] text').textContent()).trim(),pattern);
    for(const pageNumber of [0,1,2,3]){
      await select('readPage',pageNumber);
      assert.equal(await read(),programmed[pageNumber]);
    }
    await step('advance');
    await select('eraseBlock',eraseBlock);
    assert.equal(await page.locator('.fl-target .fl-row').count(),0,'Erase preview must still hide the answer');
    assert.deepEqual(await readArray(page),programmed);
    // Include one wrong guess. The physical erase must use the command, independently of the student's selection.
    const guess=page.getByRole('button',{name:'Predict '+names[(1-eraseBlock)*2]+' will be erased'});
    assert.equal(await guess.getAttribute('aria-pressed'),'false');
    await guess.click();
    assert.equal(await guess.getAttribute('aria-pressed'),'true');
    await guess.press('Space');
    assert.equal(await guess.getAttribute('aria-pressed'),'false');
    await guess.press('Enter');
    assert.equal(await guess.getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('.fl-guess').count(),1);
    await step('advance');
    assert.deepEqual(await readArray(page),erased);
    assert.equal(await page.locator('.fl-target .fl-row').count(),2);
    await step('previous');
    assert.equal(await guess.getAttribute('aria-pressed'),'true');
    assert.deepEqual(await readArray(page),programmed);
    await step('advance');
    await step('advance');
    assert.equal(await read(),'11');
    for(const pageNumber of [0,1,2,3]){
      await select('verifyPage',pageNumber);
      assert.equal(await read(),erased[pageNumber]);
    }
    // Preserve the completed experiment when the presenter crosses the slide boundary and reverses.
    await select('verifyPage',3);
    await page.locator('#next').click();
    assert.notEqual(new URL(page.url()).hash,entry.hash);
    await page.locator('#prev').click();
    assert.equal(new URL(page.url()).hash,entry.hash);
    assert.equal(await page.locator('.step-count').innerText(),'Step 9 / 9');
    assert.equal(await address(),names[3]);
    assert.equal(await read(),erased[3]);
    assert.deepEqual(await readArray(page),erased);
    await step('reset');
    assert.equal(await page.locator('.step-count').innerText(),'Step 1 / 9');
    assert.deepEqual(await readArray(page),initial);
    assert.equal(await page.locator('[data-fl-setting="pattern"]').inputValue(),'01');
    for(let index=0;index<6;index++) await step('advance');
    await select('eraseBlock',eraseBlock);
    assert.equal(await page.locator('.fl-guess').count(),0,'Reset clears circles for the same block');
    await step('reset');
  }

  test('NAND flash page program, power loss, electronic addressing and block erase',options,async()=>{
    const {chromium}=createRequire(import.meta.url)(modulePath);
    const browser=await chromium.launch({channel:'chrome'});
    try{
      for(const viewport of widths){
        const context=await browser.newContext({viewport,offline:true,reducedMotion:'reduce'});
        const page=await context.newPage();
        const errors=[];
        page.on('pageerror',e=>errors.push(e.message));
        page.on('requestfailed',r=>errors.push(r.url()));
        await page.goto(entry.href);
        await runSequence(page,{pattern:'01',writePage:0,eraseBlock:0},viewport.width);
        await runSequence(page,{pattern:'10',writePage:2,eraseBlock:1},viewport.width);
        await runSequence(page,{pattern:'01',writePage:0,eraseBlock:1},viewport.width);
        assert.deepEqual(errors,[]);
        await context.close();
      }
    }finally{await browser.close();}
  });
}
