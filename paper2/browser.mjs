import {createRequire} from 'node:module';
import {join,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {folder} from './build.mjs';
const {chromium}=createRequire(import.meta.url)(process.env.AS9618_PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({channel:'chrome'});
const formal=process.argv.includes('--formal');
const dir=dirname(fileURLToPath(import.meta.url));
const out=join(dir,formal?'../web/course-v3':'../dist/paper2-preview');
const qa=join(dir,formal?'../dist/paper2-formal-qa':'../dist/paper2-qa');
await mkdir(qa,{recursive:true});
const report=[];
const failures=[];
try{
for(const [width,height] of [[1280,720],[390,844]]){
  const page=await browser.newPage({viewport:{width,height},offline:true});
  page.on('pageerror',e=>failures.push(e.message));
  page.on('requestfailed',r=>failures.push(r.url()));
  for(const n of [9,10,11,12,93]){
    const root=join(out,folder(n)),url=pathToFileURL(join(root,'index.html')).href;
    await page.goto(url);
    await page.locator('body.js').waitFor({timeout:6000});
    const list=JSON.parse(await readFile(join(root,'pages.json'),'utf8'));
    const support=JSON.parse(await readFile(join(root,'support.json'),'utf8'));
    await page.screenshot({path:join(qa,`${n}-${width}.png`)});
    if(n===9){
      await page.locator('#apply').click();
      await page.locator('#apply[aria-pressed=true]').waitFor();
      await page.screenshot({path:join(qa,`model-${width}.png`),animations:'disabled'});
      await page.locator('#prev').click();
    }
    if(n===10){
      const key='booking-bubble-pass--bubble';
      await page.goto(url+'#'+key+'-3');
      await page.locator('.draft.current').waitFor({timeout:4000});
      await page.screenshot({path:join(qa,`bubble-${width}.png`)});
      await page.keyboard.press('ArrowRight');
      await page.locator('.active .frame.current:not(.draft)').waitFor();
      await page.goto(url+'#'+key+'-8');
      await page.locator('.active .frame.current .enlarge').click();
      assert.ok(await page.locator('#viewer .line').count()>=15);
      await page.keyboard.press('Escape');
    }
    if(n===12)await checkLifeCycle(page,width);
    if(n!==93)await checkExamples(page,url,n,width);
    const results=await page.evaluate(async ({list,support})=>{
      const pages=list.concat(support);
      const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
      const overflows=el=>el.scrollWidth>el.clientWidth+3;
      const go=id=>{history.replaceState(null,'','#'+id);window.dispatchEvent(new HashChangeEvent('hashchange'));};
      const wrong=[],long=[],wide=[],cuts=[],invalid=[],summaries=[],hidden=[];
      let steps=0,routes=0;
      const images=all('img');
      await Promise.all(images.map(async img=>{img.loading='eager';try{await img.decode();}catch{wrong.push(img.src);}}));
      for(const p of pages){
        go(p.id);
        const s=$('.slide.active');
        if(s.id!==p.id)invalid.push(p.id);
        for(let i=0;i<p.steps;i++){
          if(i)$('#next').click();
          const frame=s.querySelector('.frame.current')||s;
          steps++;
          if(frame.matches('.draft')){
            if(frame.querySelector('template')||!frame.innerText.includes('_____'))invalid.push('draft '+p.id);
            if(!frame.nextElementSibling?.querySelector('.program'))invalid.push('missing solution '+p.id);
          }
          if(s.scrollWidth>s.clientWidth+2)wide.push(p.id);
          if(s.scrollHeight>s.clientHeight+5)long.push([p.id,i+1,s.scrollHeight-s.clientHeight]);
          if(s.matches('.summary')&&s.scrollHeight>s.clientHeight+5)summaries.push(p.id);
          if(s.querySelector('details[open].answer,details[open].mark'))hidden.push(p.id);
          if(!frame.querySelector('h1')||/undefined|\[object Object\]/.test(frame.innerText))invalid.push(p.id+' '+i);
          for(const el of frame.querySelectorAll('.scroll,.program pre,.sheets')){
            if(el.clientWidth&&el.scrollWidth>el.clientWidth+2)cuts.push([p.id,i+1,el.scrollWidth-el.clientWidth]);
          }
        }
      }
      const extras=all('#outline .extras a').map(a=>a.hash.slice(1)).sort();
      if(JSON.stringify(extras)!==JSON.stringify(support.map(p=>p.id).sort()))invalid.push('extra menu');
      for(const old of all('[data-redirect]')){
        const target=old.closest('.slide').id;
        for(const suffix of ['','-2']){
          go(old.id+suffix);
          if($('.slide.active').id!==target)invalid.push('redirect '+old.id+suffix);
        }
      }
      for(const byKey of [false,true]){
        go(list[0].id);
        for(const [idx,p] of list.entries()){
          if($('.slide.active').id!==p.id){invalid.push('jump '+p.id);break;}
          if(p.id===p.group)routes++;
          if(idx===list.length-1)break;
          let safety=0;
          while($('.slide.active').id===p.id&&safety++<400){
            if(byKey)document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true,cancelable:true}));
            else $('#next').click();
          }
          if(safety>=400)invalid.push('stuck '+p.id);
          if($('.slide.active details[open].answer'))hidden.push(p.id);
        }
      }
      if($('#apply')){
        go('s9-u01');
        if($('.result').offsetHeight)invalid.push('premature model');
        $('#apply').click();
        if(!$('.result').offsetHeight||all('.result strong').map(s=>s.textContent).join(',')!=='3,8')invalid.push('filter');
        $('#prev').click();
        if($('.result').offsetHeight)invalid.push('rewind');
        $('#next').click();$('#next').click();
        if(!$('#e067.active'))invalid.push('abstraction route');
      }
      for(const p of pages.filter(p=>p.kind==='exam')){
        go(p.id);
        const a=$('.active .answer'),m=$('.active .mark');
        if(a.open||m.open||a.offsetHeight)hidden.push(p.id);
        m.querySelector('summary').click();
        if(!m.open||a.open||!a.offsetHeight)invalid.push('mark '+p.id);
        a.querySelector('summary').click();
        if(!a.open)invalid.push('solution '+p.id);
        if(overflows(a)||overflows(m))invalid.push('answer width '+p.id);
        if(p.id==='e079b'&&a.querySelectorAll('.annotated tbody tr').length!==9)invalid.push('paired marks');
        $('#next').click();
        if(a.open||m.open)invalid.push('close '+p.id);
      }
      return {steps,routes,images:images.length,wrong,invalid,wide,hidden,long,cuts,summaries};
    },{list,support});
    const {wrong,invalid,wide,hidden,long,cuts,summaries,steps,routes,images}=results;
    report.push({width,height,n,...results});
    failures.push(...wrong,...invalid,...wide,...hidden);
    console.log({width,n,steps,routes,images,overflow:wide.length,vertical:long.length,cuts:cuts.length,summaries:summaries.length,errors:failures.slice(0,3)});
    await page.keyboard.press('Escape');
    await page.locator('#contents').click();
    await page.locator('#summaries').check();
    await page.locator('.topic').first().click();
    await page.locator('.active.summary').waitFor({timeout:3000});
    await page.screenshot({path:join(qa,`${n}-summary-${width}.png`)});
    if(n!==93){
      await page.goto(url+'#'+list.find(s=>s.kind==='experiment').id);
      await page.waitForSelector('.experiment.active',{timeout:3000});
      await page.screenshot({path:join(qa,`${n}-lab-${width}.png`)});
    }
    await page.goto(url+'#'+list.find(s=>s.kind==='exam').id);
    await page.locator('.active .zoom').first().click();
    await page.locator('#bigger').click();
    assert.equal(await page.locator('#viewer .large img').count(),1);
    await page.keyboard.press('Escape');
    await page.goto(pathToFileURL(join(root,'checks.html')).href);
    assert.ok(await page.locator('.homework').count()>0);
  }
  await page.close();
}
} finally {
  await writeFile(join(qa,'report.json'),JSON.stringify({report,failures},null,2));
  await browser.close();
}
assert.deepEqual(failures,[]);

async function checkLifeCycle(page,width){
  const active=page.locator('.slide.active .life');
  const click=key=>active.locator('[data-life-action="'+key+'"]').click({timeout:4000});
  const shot=name=>page.screenshot({path:join(qa,'cycle-'+name+'-'+width+'.png')});
  const next=()=>page.locator('#next').click();
  const scene=()=>active.getAttribute('data-life',{timeout:3500});
  assert.equal(await scene(),'analysis');
  assert.equal(await active.locator('.picked').count(),7);
  await click('minus');
  assert.equal(await active.locator('.picked').count(),6);
  await click('plus');
  await active.locator('summary').click();
  assert.match(await active.innerText(),/1 to 6 seats/);
  await shot('analysis');
  await click('minus');
  assert.match(await active.locator('.agreed').innerText(),/Accept 6/);
  await click('plus');
  await active.locator('a').nth(1).click();
  assert.equal(await scene(),'design');
  await next();
  assert.equal(await scene(),'coding');
  await click('try');
  assert.match(await active.locator('.life-response').innerText(),/Accept/);
  await click('plus');
  await click('try');
  assert.match(await active.locator('.life-response').innerText(),/Reject/);
  await shot('code');
  await click('reset');
  await next();
  assert.equal(await scene(),'testing');
  await click('run');
  assert.equal(await active.locator('.life-fail th').innerText(),'6');
  await shot('test');
  await click('fix');
  assert.equal(await active.locator('td:last-child').allTextContents().then(t=>t.filter(v=>v==='Pass').length),4);
  await click('reset');
  await next();
  assert.equal(await scene(),'maintenance');
  const versions=()=>active.locator('.life-versions output').allTextContents();
  assert.deepEqual(await versions(),['Reject','Accept']);
  await click('plus');
  assert.deepEqual(await versions(),['Reject','Accept']);
  await click('plus');
  assert.deepEqual(await versions(),['Reject','Reject']);
  await click('minus');await click('minus');
  await next();
  assert.equal(await page.locator('.slide.active').getAttribute('id'),'develop-booking-requirement--evidence');
  assert.equal(await page.locator('.slide.active tbody tr').count(),5);
  await next();
  assert.equal(await scene(),'match');
  await click('grade');
  assert.match(await active.locator('output').innerText(),/Choose all/);
  const selections=active.locator('select');
  for(const [i,v] of ['3','0','4','1','0'].entries())await selections.nth(i).selectOption(v);
  await click('grade');
  assert.match(await active.locator('output').innerText(),/4 . 5/);
  assert.equal(await active.locator('[aria-invalid=true]').count(),1);
  await selections.last().selectOption('2');await click('grade');
  assert.match(await active.locator('output').innerText(),/5 . 5/);
  await click('reset');
  for(const name of ['waterfall','iterative','rad']){
    await next();
    assert.equal(await scene(),name);
    assert.equal(await active.locator('.reviews strong').count(),name==='waterfall'?1:3);
  }
  await click('reuse');
  await click('plus');
  assert.equal(await active.locator('.mock-stepper output').innerText(),'4');
  if(width===1280)assert.ok(await active.evaluate(el=>{const s=el.closest('.slide');return s.scrollHeight<=s.clientHeight+1;}));
  await shot('rad');
  await click('reuse');
  await next();
  assert.equal(await scene(),'compare');
  await next();
  assert.equal(await page.locator('.slide.active').getAttribute('id'),'e098');
}

async function checkExamples(page,url,n,width){
  const here=page.locator('.slide.active');
  const by=sel=>here.locator(sel);
  const visit=async id=>{
    await page.goto(url+'#'+id);
    await page.locator('#'+id+'.active').waitFor({timeout:4000});
  };
  const click=sel=>by(sel).click({timeout:4000});
  const contains=async (sel,text)=>assert.ok((await by(sel).innerText()).includes(text),sel+' should show '+text);
  const snap=name=>page.screenshot({path:join(qa,`${name}-${width}.png`),animations:'disabled'});
  if(n===9){
    await visit('s9-u02');
    await click('[data-seat=check]');
    await contains('[role=status]','8 free. Accept');
    await by('[name=show]').selectOption('B');
    await click('[data-seat=check]');
    await contains('[role=status]','0 free. Reject. Venue total: Accept');
    await snap('show-model');
    await by('[name=tickets]').selectOption('9');
    await click('[data-seat=check]');
    await contains('[role=status]','Venue total: Reject');
    await click('[data-seat=reset]');
    assert.equal(await by('[name=tickets]').inputValue(),'2');
    await visit('s9-u07--check');
    assert.equal(await by('.answer svg').isVisible(),false);
    await click('.answer summary');
    await click('.answer .drawing .enlarge');
    assert.ok(await page.locator('#viewer svg').isVisible());
    await page.keyboard.press('Escape');
    await visit('s9-u08--gates');
    await click('[data-gate=run]');
    await contains('[role=status]','Stop');
    await click('[data-gate=swap]');
    await click('[data-gate=run]');
    await contains('[role=status]','Adult');
    await by('.s9-gates select').selectOption('140');
    await click('[data-gate=run]');
    await contains('[role=status]','Solo');
    await snap('gate');
    await click('[data-gate=reset]');
    await visit('s9-u19');
    await click('[data-bill=show]');
    await contains('.s9-meter output','3 × 3 = 9');
    await by('.s9-parking input').fill('3');
    await click('[data-bill=show]');
    await contains('.s9-meter output','3 × 2 = 6');
    await click('[data-bill=reset]');
  }
  if(n===10){
    await visit('booking-one-dimensional-choice--lookup');
    for(const [value,result] of [[4,'Allowed[4] = FALSE'],[8,'No array access'],[3,'Allowed[3] = TRUE'],['reset','Pick a score']]){
      await click('[data-score="'+value+'"]');
      await contains('.s10-lookup output',result);
      if(value===8)await snap('lookup');
    }
    await visit('booking-two-dimensional-choice');
    for(const pos of ['3, 2','2, 3']){
      await click('.s10-seating [data-seat="'+pos+'"]');
      assert.equal(await by('.s10-seating [aria-pressed=true]').count(),1);
      await contains('.s10-location','Seats['+pos+'] ← TRUE');
    }
    await snap('seating');
    await visit('booking-implementation-guards');
    await page.keyboard.press('ArrowRight');
    await snap('linked');
  }
  if(n===11){
    await visit('program-loop-equivalence');
    for(let i=0;i<3;i++)await click('[data-twin=next]');
    await contains('[role=status]','3 reads');
    await contains('[role=status]','5 unread');
    await contains('[data-count=while]','2');
    await contains('[data-count=repeat]','3');
    assert.ok(await by('[data-twin=next]').isDisabled());
    await snap('twin-loops');
    await click('[data-twin=back]');
    await contains('[role=status]','2 reads');
    await by('.s11-twins select').selectOption('6,2');
    await click('[data-twin=next]');
    await contains('[data-count=while]','0');
    await contains('[data-count=repeat]','1');
    await click('[data-twin=reset]');
    await contains('[data-count=repeat]','0');
    await visit('program-booking-arithmetic');
    for(const min of [59,60,125]){
      await click('[data-minutes="'+min+'"]');
      await contains('.s11-results',min+' DIV 60 = '+Math.floor(min/60));
      await contains('.s11-results',min+' MOD 60 = '+min%60);
    }
    await visit('program-pair-sums');
    for(const weight of ['4','3']){
      if(weight==='3')await by('.s11-pairs select').selectOption(weight);
      for(let i=0;i<6;i++)await click('[data-pair=next]');
      assert.equal(await by('.s11-flags b.s11-picked').count(),weight==='4'?5:6);
      if(weight==='4')await snap('pair-sums');
      await click('[data-pair=back]');
    }
    await click('[data-pair=reset]');
    await visit('program-capacity-flow');
    await click('.drawing .enlarge');
    assert.equal(await page.locator('#viewer svg').count(),1);
    await page.keyboard.press('Escape');
  }
  if(n===12){
    await visit('develop-state-events--arrows');
    await click('[data-next-row]');await click('[data-next-row]');
    await contains('[role=status]','self-loop');
    await snap('draw-state');
    await click('[data-prev-row]');
    await contains('[role=status]','1 / 3');
    await click('[data-clear-rows]');
    await contains('[role=status]','0 / 3');
    await visit('develop-error-types--watch');
    for(let i=0;i<8;i++)await click('[data-step-code]');
    await contains('[data-log]','1, 1');
    await click('[data-patch-code]');
    for(let i=0;i<9;i++)await click('[data-step-code]');
    await contains('[data-log]','1, 2');
    await contains('[data-n]','3');
    await snap('watch');
    await click('[data-watch-reset]');
    await contains('[data-n]','1');
    await visit('develop-test-strategy--scale');
    for(const [mass,reply] of [[4,'cannot reach'],[5.5,'cannot reach'],[25,'Valid extreme'],[26,'rejection']]){
      await click('[data-grams="'+mass+'"]');
      await contains('[role=status]',reply);
    }
    await click('[data-tare]');
    await visit('develop-state-events');
    for(const event of ['Press','Press','Reset'])await click('[data-event="'+event+'"]');
    await contains('.s12-switch [role=status]','self-loop');
    assert.equal(await by('[data-arc="OffReset"].used').count(),1);
    await snap('lamp');
    await click('[data-event=Clear]');
    await visit('develop-manual-review--paths');
    for(const v of [3,7,6]){
      await click('[data-probe="'+v+'"]');
      await contains('.s12-boxes [role=status]',v===6?'Fail':'Pass');
      if(v===7){
        await click('.s12-boxes .split summary');
        await contains('[data-paths]','2 / 2');
      }
    }
    await click('[data-clear]');
    await visit('develop-amend-interface--decode');
    const first=by('.s12-record input').first(),second=by('.s12-record input').last();
    for(const [left,right] of [['A,B','Li'],['','20'],['0|9','abc,2'],['1234567890','']]){
      await first.fill(left);await second.fill(right);
      for(let i=0;i<4;i++)await click('[data-read]');
      await contains('.s12-record [role=status]','“'+left+'” and “'+right+'”');
      await click('[data-back]');
      await contains('[data-position]','3 / 4');
    }
    await click('[data-restart]');
    await click('[data-read]');await click('[data-read]');
    await snap('record');
    await click('[data-restart]');
  }
}
