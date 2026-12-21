import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { cp, mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { chapterFile, chapterPath } from './chapter-root.mjs';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const runtime = process.env.AS9618_PLAYWRIGHT_MODULE;
const options = {skip: runtime ? false : 'Set AS9618_PLAYWRIGHT_MODULE to an installed Playwright package.'};
let browser, page, copied, entry;
before(async () => {
  if (!runtime) return;
  copied = await mkdtemp(path.join(os.tmpdir(),'9618-integrity-test-'));
  await cp(chapterPath,copied,{recursive:true,filter:chapterFile});
  entry = pathToFileURL(path.join(copied,'index.html')).href;
  browser = await createRequire(import.meta.url)(runtime).chromium.launch({channel:'chrome'});
  page = await browser.newPage({offline:true,viewport:{width:1280,height:720},reducedMotion:'reduce'});
});
after(async () => {
  await browser?.close();
  if (copied) await rm(copied,{recursive:true,force:true});
});

// Drive the actual frame controls, save the displayed cells, then walk every frame back.
async function frames(id,inputs = {}) {
  await page.goto(entry+'#'+id);
  await page.locator(`[data-slide="${id}"] .frame-tools`).waitFor();
  await page.locator('[data-action="reset"]').click();
  for (const [key,index] of Object.entries(inputs)) await page.locator(`[data-int-input="${key}"]`).selectOption(String(index));
  return page.evaluate(() => {
    const frames=[], frame=document.querySelector('.frame'), next=document.querySelector('[data-action="advance"]');
    const back=document.querySelector('[data-action="previous"]');
    function read() {
      const rows=Array.from(frame.querySelectorAll('table tbody tr'),row=>Array.from(row.cells,c=>c.textContent));
      return {rows,cards:Array.from(frame.querySelectorAll('.int-cards b'),c=>c.textContent),note:frame.querySelector('.int-note').textContent};
    }
    frames.push(read());
    while (!next.disabled) { next.click(); frames.push(read()); }
    for(let i=frames.length-2;i>=0;i--) {
      back.click();
      if(JSON.stringify(read())!==JSON.stringify(frames[i])) throw Error('Back differed at frame '+i);
    }
    return frames;
  });
}

test('Entry checks operate on the same values and expose independent verification evidence',options,async()=>{
  for(const [record,expect] of [['Pass','Fail'],['Pass','Pass'],['Fail','Fail']].entries()) {
    const f=await frames('validation-verification',{record});
    assert.deepEqual(f[1].rows.map(r=>r[2]),[expect[0],'Predict']);
    assert.deepEqual(f[2].rows.map(r=>r[2]),expect);
  }
  for(const [value,expect] of [['Fail','Pass'],['Pass','Pass'],['Pass','Pass'],['Fail','Fail']].entries()) {
    const f=await frames('range-limit',{value});
    assert.equal(f[1].rows[1][2],expect[1]);
    assert.deepEqual(f[2].rows.map(r=>r[2]),expect);
  }
  for(const [id,expect] of ['PPFF','PPPF','PPPP','PFFF','FFFF'].entries()) {
    const f=await frames('id-rules',{id});
    assert.equal(f[1].rows[3][2],'Predict');
    assert.equal(f[2].rows.map(r=>r[2][0]).join(''),expect);
  }
  for(const [copy,result] of ['Mismatch','Match'].entries()) {
    const f=await frames('entry-verification',{copy});
    assert.deepEqual(f[1].rows.map(r=>r[2]),['Mismatch',result]);
    assert.match(f[1].note, copy ? /agree on QP81.*neither matches QP18/ : /cannot tell which.*second entry, QP18/);
    assert.match(f[2].note, /Correct the record to QP18.*card itself could still be wrong/);
    assert.deepEqual(f[2].rows,f[1].rows);
  }
});

test('Type checks distinguish an allowed character class, a pattern and an integer range',options,async()=>{
  const code=await frames('type-check',{field:0});
  assert.deepEqual(code[1].rows.map(r=>r[2]),Array(4).fill('Predict'));
  assert.deepEqual(code[2].rows,[
    ['AB0123','Pass','Pass'],['A10123','Pass','Fail'],['AB#123','Fail','Fail'],['AB123','Pass','Fail']
  ]);
  const mark=await frames('type-check',{field:1});
  assert.deepEqual(mark[2].rows,[
    ['42','Pass','Pass'],['42.5','Fail','Not run'],['76','Pass','Fail'],['forty','Fail','Not run']
  ]);
});

test('Check digit reveals one weighted product and subtotal at a time, including the zero digit',options,async()=>{
  const cases=[[[12,7,6,6],[0,12,19,25,31],9,'Pass'],[[12,7,6,6],[0,12,19,25,31],9,'Fail'],[[6,4,18,2],[0,6,10,28,30],0,'Pass'],[[12,2,21,6],[0,12,14,35,41],9,'Pass']];
  for(const [code,[products,sums,digit,result]] of cases.entries()) {
    const f=await frames('check-digit',{code});
    assert.equal(f.length,7);
    for(let i=0;i<=4;i++) {
      assert.equal(Number(f[i].cards[0]),sums[i]);
      assert.deepEqual(f[i].rows[2].slice(1),products.map((n,c)=>c<i?String(n):'·'));
      assert.equal(f[i].cards[1],'?');
    }
    assert.equal(Number(f[5].cards[1]),digit);
    assert.ok(f[6].note.startsWith(result));
  }
});

test('Byte parity retains even and odd conventions on one input through every bit',options,async()=>{
  for(const [word,[counts,complete]] of [ [[0,1,1,2,3,3,3,4],['10110010','10110011']], [[0,1,1,1,1,1,2,3],['10000111','10000110']] ].entries()) {
    const f=await frames('byte-parity',{word});
    assert.deepEqual(f.slice(0,8).map(s=>Number(s.cards[1])),counts);
    assert.deepEqual(f[8].rows.map(r=>r[2]),complete);
  }
  for(const [change,expected] of [[['11110010','11110011'],['5 ones','6 ones'],'Fail'],[['11010010','11010011'],['4 ones','5 ones'],'Pass'],[['10110010','10110011'],['4 ones','5 ones'],'Pass']].entries()){
    const f=await frames('byte-parity-transfer',{change});
    assert.deepEqual(f[1].rows.map(r=>r[2]),expected[0]);
    assert.deepEqual(f[2].rows.map(r=>r[3]),expected[1]);
    assert.deepEqual(f[3].rows.map(r=>r[3]),[expected[2],expected[2]]);
  }
});

test('Block construction creates three row bits then eight column bits in either convention',options,async()=>{
  for(const [odd,rows] of [['10110010','01100101','11000110','00010001'],['10110011','01100100','11000111','11101111']].entries()){
    const f=await frames('block-parity-build',{odd});
    assert.equal(f.length,13);
    for(const [step,s] of f.entries()) {
      const nr=Math.min(3,step), nc=Math.max(0,Math.min(8,step-3));
      assert.deepEqual(s.cards,[`${nr}/3`,`${nc}/8`]);
      for (let r=0;r<3;r++) {
        assert.equal(s.rows[r][8],r<nr?rows[r][7]:'·');
        assert.equal(s.rows[r][9],r<nr?String([4,3,4][r]):'·');
      }
      const beforeBottomBit=odd?[2,2,2,1,0,2,2,2]:[2,2,2,1,0,2,2,1];
      assert.deepEqual(s.rows[4].slice(1,9),beforeBottomBit.map((n,c)=>c<nc?String(n):'·'));
      assert.equal(s.rows[3].slice(1,9).join(''),rows[3].slice(0,nc)+'·'.repeat(8-nc));
    }
    for (const row of rows) assert.equal([...row].filter(b=>b==='1').length%2,odd);
    for (let c=0;c<8;c++) assert.equal(rows.filter(row=>row[c]==='1').length%2,odd);
  }
});

test('Block checking counts every received row and column and only corrects the one-bit case',options,async()=>{
  const cases=[[[4,4,3,2],[2,1,2,2,0,2,2,2],'Fail · R3','Fail · rows 3 / cols 2'],[[2,4,4,2],[1,2,2,1,0,2,2,2],'Pass · all 3','Fail · rows — / cols 1,4'],[[2,4,4,2],[0,2,2,2,0,2,2,2],'Pass · all 3','Pass · all'],[[4,4,4,2],[2,2,2,2,0,2,2,2],'Pass · all 3','Pass · all']];
  for(const [change,[rows,cols,byte,block]] of cases.entries()) {
    const f=await frames('block-parity-check',{change});
    assert.equal(f.length,15);
    for(let s=0;s<=13;s++) {
      assert.deepEqual(f[s].rows.slice(0,4).map(r=>r[9]),rows.map((n,r)=>r<s?String(n):'·'));
      assert.deepEqual(f[s].rows[4].slice(1,9),cols.map((n,c)=>c<s-4?String(n):'·'));
      if(s>=3) assert.equal(f[s].cards[0],byte);
    }
    assert.equal(f[13].cards[1],block);
    if(change===0){
      assert.equal(f[13].rows[2][2],'0');
      assert.equal(f[14].rows[2][2],'1');
      assert.deepEqual(f[14].rows[4].slice(1,9),['2','2','2','2','0','2','2','2']);
      assert.deepEqual(f[14].cards,[byte,'Recheck passes']);
    } else assert.deepEqual(f[14].rows,f[13].rows);
  }
});

test('Checksum preserves the sent value while every receiver sum advances, including cancelling errors',options,async()=>{
  const expected=[[[84,205,282],[[85,206,283],[85,205,282],[84,205,282]],26],[[200,256,260],[[201,257,261],[201,256,260],[200,256,260]],4]];
  for(const [block,[out,arrivals,reference]] of expected.entries()) for(const [change,incoming] of arrivals.entries()) {
    const f=await frames('checksum',{block,change});
    assert.equal(f.length,11);
    assert.deepEqual(f.map(s=>+s.rows[2][1]),[0,...out,...Array(7).fill(out[2])]);
    assert.deepEqual(f.map(s=>+s.rows[2][2]),[0,0,0,0,0,0,...incoming,incoming[2],incoming[2]]);
    for(let i=0;i<11;i++) assert.equal(f[i].cards[0],i<5?'—':String(reference));
    assert.equal(f[9].rows[3][2],String(reference+(change===0?1:0)));
    assert.equal(f[10].cards[1],change===0?'Mismatch':'Match');
  }
});

test('Integrity teaching fits projection and keeps both method results together at phone width',options,async()=>{
  for(const viewport of [{width:1280,height:720},{width:390,height:844}]) {
    await page.setViewportSize(viewport);
    await page.goto(entry+'#validation-verification');
    const slides=await page.evaluate(()=>[...window.S6Integrity,...window.S6Review].filter(s=>s.visual).map(s=>s.id));
    for(const id of slides) {
      await page.goto(entry+'#'+id);
      await page.locator(`[data-slide="${id}"] .visual`).waitFor();
      const checks=await page.evaluate(()=>{
        const problems=[];
        const root=document.querySelector('.visual');
        const next=root.querySelector('[data-action="advance"]');
        const width=document.documentElement.clientWidth;
        let frame=1;
        do {
          const bottom=document.querySelector('footer').getBoundingClientRect().top;
          if(document.documentElement.scrollWidth>width+1 || root.scrollWidth>root.clientWidth+1) problems.push(`horizontal overflow at frame ${frame}`);
          if(width>=850 && document.documentElement.scrollHeight>innerHeight+1) problems.push(`projection height ${document.documentElement.scrollHeight} at frame ${frame}`);
          if(width<600 && next && next.disabled) {
            // Compare same-frame outcomes; the rest of the phone page can scroll.
            const comparison=root.querySelector('.int-cards:last-of-type') || root.querySelector('table');
            if(comparison && comparison.getBoundingClientRect().bottom>bottom+1) problems.push(`comparison below controls at frame ${frame}`);
          }
          if(!next || next.disabled) break;
          next.click();frame++;
        } while(true);
        return problems;
      });
      assert.deepEqual(checks,[],viewport.width+'px · '+id+': '+checks.join(', '));
    }
  }
});

test('Summary links open the editable parity and checksum labs locally and return to the slide',options,async()=>{
  for(const viewport of [{width:1280,height:720},{width:390,height:844}]) {
    await page.setViewportSize(viewport);
    for(const [slide,tool] of [['parity-summary','parity'],['checksum-summary','checksum']]) {
      await page.goto(entry+'#'+slide);
      await page.locator(`[data-s6-activity="${tool}"]`).click();
      const lab=page.locator(`#activity-viewer [data-s6-lab="${tool}"]`);
      await lab.waitFor({state:'visible'});
      const next=lab.locator('[data-s6-action="next"]');
      const stage=lab.locator('[data-s6-stage]');
      if(tool==='parity') {
        await lab.locator('[data-s6-field="data"]').fill('0000001');
        await next.click();
        const bits=await stage.locator('tbody tr:first-child td').allTextContents();
        assert.equal(bits.join(''),'00000011');
      } else {
        await lab.locator('[data-s6-field="original"]').fill('150, 115');
        await lab.locator('[data-s6-field="scenario"]').selectOption('custom');
        await lab.locator('[data-s6-field="received"]').fill('151, 115');
        for(let i=0;i<4;i++) await next.click();
        const cells=stage.locator('.s6-reading tbody tr');
        assert.deepEqual(await cells.nth(2).locator('td').allTextContents(),['9','10']);
        assert.equal(await cells.last().locator('td').last().textContent(),'10 ≠ 9 · error detected');
      }
      await page.locator('[data-activity-close]').click();
      assert.equal(await page.locator('#stage').getAttribute('data-slide'),slide);
      assert.equal(await page.locator('#activity-viewer').isVisible(),false);
    }
  }
});

test('The figures identify the tested positions and bounds without their explanation',options,async()=>{
  for(const viewport of [{width:1280,height:720},{width:390,height:844}]) {
    await page.setViewportSize(viewport);
    await page.goto(entry+'#range-limit');
    const tracks=page.locator('.int-scale');
    assert.equal(await tracks.count(),2);
    assert.deepEqual(await tracks.first().locator('em').allTextContents(),['0','2','8','10']);
    await page.locator('[data-int-input="value"]').selectOption('2');
    const bounds=await tracks.evaluateAll(nodes=>nodes.map(node=>{
      const rect=node.getBoundingClientRect(),marker=node.querySelector('b').getBoundingClientRect();
      const band=node.querySelector('i').getBoundingClientRect();
      return [((marker.left+marker.right)/2-rect.left)/rect.width,(band.left-rect.left)/rect.width,(band.right-rect.left)/rect.width].map(n=>Math.round(n*100));
    }));
    assert.deepEqual(bounds,[[80,20,80],[80,0,80]]);
    await page.goto(entry+'#id-rules');
    await page.locator('[data-int-input="id"]').selectOption('3');
    await page.locator('[data-action="advance"]').click();
    const slots=page.locator('.int-id-slots > span');
    assert.deepEqual(await slots.locator('small').allTextContents(),['A–Z','A–Z','0–9','0–9','0–9','0–9']);
    assert.deepEqual(await slots.locator('b').allTextContents(),['A','B','1','2','3','·']);
    assert.equal(await page.locator('.int-id-slots .int-bad-bit').count(),1);
    await page.goto(entry+'#byte-parity-transfer');
    await page.locator('[data-int-input="change"]').selectOption('1');
    await page.locator('[data-action="advance"]').click();
    assert.deepEqual(await page.locator('.int-flip').evaluateAll(items=>items.map(n=>n.getAttribute('aria-label'))),
      ['changed bit 2: 1','changed bit 3: 0','changed bit 2: 1','changed bit 3: 0']);
  }
});
