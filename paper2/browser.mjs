import {createRequire} from 'node:module';
import {join,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {folder} from './build.mjs';
const {chromium}=createRequire(import.meta.url)(process.env.AS9618_PLAYWRIGHT_MODULE||'playwright');
const formal=process.argv.includes('--formal');
const dir=dirname(fileURLToPath(import.meta.url));
const out=join(dir,formal?'../web/course-v3':'../dist/paper2-preview');
const qa=join(dir,formal?'../dist/paper2-formal-qa':'../dist/paper2-qa');
await mkdir(qa,{recursive:true});
const report=[];
const failures=[];
const browser=await chromium.launch({channel:'chrome',headless:true,chromiumSandbox:true});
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
    const interactive=[9,10,11,12].includes(n);
    await page.screenshot({path:join(qa,`${n}-${width}.png`)});
    if(n===9){
      assert.deepEqual([list.length,support.length],[56,85]);
      assert.equal(list.filter(p=>p.kind==='walk').length,41);
      assert.equal(list.filter(p=>p.kind==='exam').length,9);
      assert.equal(support.filter(p=>p.kind==='experiment').length,18);
      assert.equal(support.filter(p=>p.kind==='summary').length,20);
      await page.locator('#opening.intro.active').waitFor();
      assert.equal(await page.locator('#counter').innerText(),'09');
      assert.ok(await page.locator('#prev').isDisabled());
      await page.locator('#next').click();
      const ticket=page.locator('#s9-u01.active');
      await ticket.waitFor();
      assert.equal(await page.locator('#counter').innerText(),'1 / 56');
      assert.equal(await ticket.locator('.dk-keep,.dk-result').count(),0);
      assert.deepEqual(await ticket.locator('[data-pick=task]').allTextContents(),['Seats','Cost','Poster']);
      for(const key of ['quantity','seats'])await ticket.locator('[data-pick="'+key+'"]').click();
      await page.locator('#next').click();
      assert.deepEqual(await ticket.locator('.dk-keep strong').allTextContents(),['3','8']);
      assert.match(await ticket.innerText(),/exactly the facts/);
      assert.equal(await ticket.locator('.dk-result').count(),0);
      await page.locator('#next').click();
      assert.match(await ticket.locator('.dk-result').innerText(),/3 ≤ 8/);
      await page.screenshot({path:join(qa,`model-${width}.png`),animations:'disabled'});
      await page.locator('#prev').click();
      assert.equal(await ticket.locator('.dk-result').count(),0);
      await page.locator('#prev').click();
      assert.equal(await ticket.locator('.dk-keep').count(),0);
      assert.equal(await ticket.locator('.dk-fact[aria-pressed=true]').count(),2);
      await page.locator('#reset').click();
      assert.equal(await ticket.locator('.dk-fact[aria-pressed=true]').count(),0);
      for(const [task,fields] of [['Cost',['3','$25.00']],['Poster',['School concert','$25.00','Blue']]]){
        await ticket.getByRole('button',{name:task,exact:true}).click();
        assert.equal(await ticket.locator('.dk-keep').count(),0);
        await page.locator('#next').click();
        assert.deepEqual(await ticket.locator('.dk-keep strong').allTextContents(),fields);
        await page.locator('#next').click();
        if(task==='Cost')assert.equal(await ticket.locator('.dk-lineitem strong').textContent(),'$75.00');
        else assert.equal(await ticket.locator('.dk-poster-title').textContent(),'School concert');
      }
      await page.locator('#reset').click();
      assert.equal(await ticket.locator('[data-pick=task][aria-pressed=true]').textContent(),'Seats');
    }
    const chapter={
      10:[71,164,52,24,13,12,41,'booking-number-types'],
      11:[77,176,57,21,12,14,40,'program-booking-data'],
      12:[61,115,45,29,10,7,28,'develop-booking-requirement']
    }[n];
    if(chapter){
      const [pages,extras,walks,examples,exams,labs,notes,first]=chapter;
      assert.deepEqual([list.length,support.length],[pages,extras]);
      assert.deepEqual([list,support].map(items=>items.filter(p=>p.kind==='walk').length),[walks,examples]);
      assert.equal(list.filter(p=>p.kind==='exam').length,exams);
      assert.equal(support.filter(p=>p.kind==='experiment').length,labs);
      assert.equal(support.filter(p=>p.kind==='summary').length,notes);
      await page.locator('#opening.intro.active').waitFor();
      assert.equal(await page.locator('#counter').innerText(),String(n));
      assert.ok(await page.locator('#prev').isDisabled());
      await page.locator('#next').click();
      await page.locator('#'+first+'.active').waitFor();
      assert.equal(await page.locator('#counter').innerText(),'1 / '+list.length);
    }
    if(n!==93)await checkExamples(page,url,n,width);
    const results=await page.evaluate(async ({list,support,n,interactive})=>{
      const pages=list.concat(support);
      const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
      const overflows=el=>el.scrollWidth>el.clientWidth+3;
      const go=id=>{history.replaceState(null,'','#'+id);window.dispatchEvent(new HashChangeEvent('hashchange'));};
      const api=n===10||n===11||n===12?window['S'+n]:null;
      const entry=p=>api&&p.kind==='walk'?api.stepId(p.id,1):p.id;
      const wrong=[],long=[],wide=[],cuts=[],invalid=[],summaries=[],hidden=[];
      let steps=0,routes=0;
      // Check both ways into each full lab, including the step used to return to class.
      function checkLab(id,labId=id+'--lab'){
        go(labId.endsWith('--lab')?id:labId);
        if(!$('#'+labId+'.active .p2-lab'))invalid.push('old experiment '+id);
        const start=api.stepId(id,2);
        go(start);
        const link=$('#'+id+'.active .labLink');
        if(!link){invalid.push('guided experiment '+id);return;}
        link.click();
        const panel=$('#'+labId+'.active .p2-lab');
        if(!panel){invalid.push('lab switch '+id);return;}
        const control=name=>panel.querySelector('[data-s'+n+'-action="'+name+'"]');
        const output=()=>panel.querySelector(n===10?'[data-s10-role=display]':'[data-s'+n+'-role=progress]').textContent;
        const first=output();
        const manual={records:'assign',array:'read',files:'open',stack:'push',queue:'enqueue',linked:'insert',booking:'book'};
        const request=manual[panel.dataset.s10Lab];
        (request?control(request):$('#next')).click();
        const after=output();
        if(n===11&&(!first.startsWith('Prepared')||!after.startsWith('Trace step 1 /')))invalid.push('trace '+id);
        if(n===12&&(!first.startsWith('Ready')||!after.startsWith('Step 1 /')))invalid.push('trace '+id);
        if(control('back').disabled||panel.querySelector('[data-rejected=true]'))invalid.push('lab operation '+id);
        $('#prev').click();
        if(output()!==first||control('next').disabled)invalid.push('lab rewind '+id);
        $('#next').click();
        if(output()!==after)invalid.push('lab replay '+id);
        $('#reset').click();
        if(output()!==first||!control('back').disabled)invalid.push('lab reset '+id);
        ($('#return').hidden?$('#next'):$('#return')).click();
        if(location.hash!=='#'+start||!$('#'+id+'.active'))invalid.push('lab return '+id);
      }
      if(interactive){
        const ids=selector=>all(selector).map(s=>s.id);
        if(ids('#stage > .slide:not(.support)').join()!==['opening',...list.map(p=>p.id)].join())invalid.push('main order');
        if(ids('#stage > .slide.support').join()!==support.map(p=>p.id).join())invalid.push('support order');
        const experiments=list.filter(p=>p.id.endsWith('--experiment'));
        if(experiments.length!==({9:11,10:12,11:13,12:6})[n])invalid.push('experiment count');
        for(const p of experiments){
          const link=$('#'+p.id+' .labLink');
          if(link?.hash!=='#'+p.id+'--lab'||!$(link.hash+'.support.experiment .p2-lab'))invalid.push('full lab '+p.id);
          if(api)checkLab(p.id);
        }
        if(n===11)checkLab('program-booking-arithmetic','program-booking-div-mod--experiment');
        if(n===12)checkLab('develop-booking-requirement','develop-booking-requirement--experiment');
        go('opening');
        if(!$('#opening.active h1')||overflows($('#opening')))invalid.push('cover');
      }
      const images=all('img');
      await Promise.all(images.map(async img=>{img.loading='eager';try{await img.decode();}catch{wrong.push(img.src);}}));
      for(const p of pages){
        go(entry(p));
        const s=$('.slide.active');
        if(s.id!==p.id)invalid.push(p.id);
        for(let i=0;i<p.steps;i++){
          if(i)$('#next').click();
          const frame=s.querySelector('.frame.current')||s;
          if(interactive){
            if($('.slide.active')!==s)invalid.push('early page exit '+p.id+' '+i);
            if(p.kind==='walk'){
              const selector=s.querySelector('.step select');
              if(!s.matches('.walk')||selector?.options.length!==p.steps||selector.selectedIndex!==i||
                !s.querySelector('.scene')?.innerText.trim())invalid.push('walk '+p.id+' '+i);
              if(api){
                const key=api.stepId(p.id,i+1);
                const token=key.slice(p.id.length+1);
                if(location.hash!=='#'+key||(token&&api.stepNumber(p.id,token)!==i+1))
                  invalid.push('walk bookmark '+p.id+' '+(i+1));
              }
            }
            if(n===9&&p.kind==='experiment'){
              const action=name=>s.querySelector('[data-s9-action="'+name+'"]');
              const output=()=>s.querySelector('[data-s9-role=output]');
              if(!action('reset')||!output()?.hidden)invalid.push('lab start '+p.id);
              else {
                const reveal=action('reveal');
                (reveal||$('#next')).click();
                if(output().hidden||!output().innerText.trim())invalid.push('lab result '+p.id);
                if(!reveal){
                  $('#prev').click();
                  if(!output().hidden||!action('previous').disabled)invalid.push('lab rewind '+p.id);
                  $('#next').click();
                }
                $('#reset').click();
                if(!output().hidden||$('.slide.active')!==s)invalid.push('lab reset '+p.id);
              }
            }
          }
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
          for(const el of frame.querySelectorAll('.scroll,.program pre,.sheets,.scene,.s9-code,.s9-table')){
            if(el.clientWidth&&el.scrollWidth>el.clientWidth+2)cuts.push([p.id,i+1,el.scrollWidth-el.clientWidth]);
          }
        }
      }
      if(interactive)$('#contents').click();
      const extras=all(interactive?'#outline ol details a':'#outline .extras a').map(a=>a.hash.slice(1)).sort();
      if(JSON.stringify(extras)!==JSON.stringify(support.map(entry).sort()))invalid.push('extra menu');
      if(interactive){
        const main=all('#outline li > a').map(a=>a.hash.slice(1));
        if(main.join()!==list.map(entry).join())invalid.push('main menu');
        $('#outline .close').click();
      }
      for(const old of all('[data-redirect]')){
        const target=old.closest('.slide').id;
        for(const suffix of ['','-2']){
          go(old.id+suffix);
          const expected=api&&$('#'+target+'--lab')?target+'--lab':target;
          if($('.slide.active').id!==expected)invalid.push('redirect '+old.id+suffix);
        }
      }
      for(const byKey of [false,true]){
        const advance=()=>byKey?document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true,cancelable:true})):$('#next').click();
        go(interactive?'opening':list[0].id);
        if(interactive)advance();
        for(const [idx,p] of list.entries()){
          if($('.slide.active').id!==p.id){invalid.push('jump '+p.id);break;}
          if(p.id===p.group)routes++;
          if(idx===list.length-1)break;
          let safety=0;
          while($('.slide.active').id===p.id&&safety++<400){
            if(interactive&&p.kind==='walk'&&$('.active .step select').selectedIndex!==safety-1)invalid.push('missed step '+p.id);
            advance();
          }
          if(interactive&&safety!==p.steps)invalid.push('step count '+p.id);
          if(safety>=400)invalid.push('stuck '+p.id);
          if($('.slide.active details[open].answer'))hidden.push(p.id);
        }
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
    },{list,support,n,interactive});
    const {wrong,invalid,wide,hidden,long,cuts,summaries,steps,routes,images}=results;
    report.push({width,height,n,...results});
    failures.push(...wrong,...invalid,...wide,...hidden);
    console.log({width,n,steps,routes,images,overflow:wide.length,vertical:long.length,cuts:cuts.length,summaries:summaries.length,errors:failures.slice(0,3)});
    await page.keyboard.press('Escape');
    await page.locator('#contents').click();
    await page.locator('#summaries').check();
    if(interactive)assert.equal(await page.locator('#outline ol a').count(),({9:20,10:41,11:40,12:28})[n]);
    await page.locator(interactive?'#outline ol a':'.topic').first().click();
    await page.locator('.active.summary').waitFor({timeout:3000});
    await page.screenshot({path:join(qa,`${n}-summary-${width}.png`)});
    if(n!==93){
      await page.goto(url+'#'+(interactive?support:list).find(s=>s.kind==='experiment').id);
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
  await browser.close();
  await writeFile(join(qa,'report.json'),JSON.stringify({report,failures},null,2));
}
assert.deepEqual(failures,[]);

async function checkExamples(page,url,n,width){
  const here=page.locator('.slide.active');
  const by=sel=>here.locator(sel);
  const visit=async (id,step=1)=>{
    const guided=n===10||n===11||n===12;
    const key=guided?await page.evaluate(([n,id,step])=>window['S'+n].stepId(id,step),[n,id,step]):id;
    await page.goto(url+'#'+key);
    await page.locator('#'+id+'.active').waitFor({timeout:4000});
    if(guided)assert.equal(await by('.step select').inputValue(),String(step-1));
  };
  const click=sel=>by(sel).click({timeout:4000});
  const contains=async (sel,text)=>assert.ok((await by(sel).innerText()).includes(text),sel+' should show '+text);
  const snap=name=>page.screenshot({path:join(qa,`${name}-${width}.png`),animations:'disabled'});
  const next=async (count=1)=>{
    for(let i=0;i<count;i++)await page.locator('#next').click();
  };
  const pick=(key,value)=>click('button[data-pick="'+key+'"][data-value="'+value+'"]');
  const reset=()=>page.locator('#reset').click();
  const toStep=i=>by('.step select').selectOption(String(i));
  if(n===9){
    await visit('s9-u02');
    await next(2);
    const results=()=>by('.dk-result').allTextContents();
    assert.deepEqual(await results(),['2 ≤ 8 ? TRUE · Accept','2 ≤ 8 ? TRUE · Accept']);
    await pick('show','B');
    assert.equal(await by('.step select').inputValue(),'0');
    await next(2);
    assert.deepEqual(await results(),['2 ≤ 8 ? TRUE · Accept','2 ≤ 0 ? FALSE · Reject']);
    await snap('show-model');
    await pick('tickets',9);
    await next(2);
    assert.deepEqual(await results(),['9 ≤ 8 ? FALSE · Reject','9 ≤ 0 ? FALSE · Reject']);
    await reset();
    for(const [key,value] of [['show','A'],['tickets','2']]){
      assert.equal(await by('[data-pick="'+key+'"][aria-pressed=true]').getAttribute('data-value'),value);
    }
    await visit('s9-u07--check');
    assert.equal(await by('.answer svg').isVisible(),false);
    await click('.answer summary');
    await click('.answer .drawing .enlarge');
    assert.ok(await page.locator('#viewer svg').isVisible());
    await page.keyboard.press('Escape');
    await visit('s9-u08--gates');
    const route=()=>by('.c9-on text').textContent();
    await next(3);
    assert.equal(await route(),'OUTPUT "Stop"');
    await click('.c9-row [data-go="4"]');
    await next(3);
    assert.equal(await route(),'OUTPUT "Adult"');
    assert.deepEqual(await by('tbody tr').evaluateAll(rows=>rows.map(r=>Array.from(r.cells,c=>c.textContent))),
      [['99','Stop','Stop','Stop'],['100','Adult','Stop','Adult'],['120','Adult','Stop','Adult'],
        ['139','Adult','Stop','Adult'],['140','Solo','Solo','Solo']]);
    await pick('cm',140);
    await next(3);
    assert.equal(await route(),'OUTPUT "Solo"');
    await snap('gate');
    await reset();
    assert.equal(await by('[data-pick=cm][aria-pressed=true]').getAttribute('data-value'),'120');
    await visit('s9-u10--experiment');
    const totals=()=>by('.s9-split .c9-row > b').allTextContents();
    await toStep(4);
    assert.deepEqual(await totals(),['Total = 2','Total = 2']);
    for(const pair of [[2,0],[2,0],[3,1]]){
      await next();
      assert.deepEqual(await totals(),pair.map(v=>'Total = '+v));
    }
    await toStep(14);
    assert.deepEqual(await totals(),['Total = 8','Total = 2']);
    await visit('s9-u10--accumulate');
    await toStep(3);
    const gap=()=>by('.s9-code code').evaluateAll(lines=>lines.slice(5,7).map(l=>l.textContent.trim()));
    const blanks=await gap();
    assert.ok(blanks.length===2&&blanks.every(l=>/^_+$/.test(l)));
    await next();
    assert.deepEqual(await gap(),['IF Size >= 4 THEN',blanks[1]]);
    await next();
    assert.deepEqual(await gap(),['IF Size >= 4 THEN','Total ← Total + Size']);
    await toStep(10);
    assert.deepEqual(await by('tbody td:last-child').allTextContents(),['0','4','10','10']);
    for(const [old,now] of [[2,3],[3,4],[4,6],[5,11]]){
      await page.goto(url+'#s9-u10--accumulate-'+old);
      await page.waitForURL(url+'#s9-u10--accumulate-'+String(now).padStart(2,'0'),{timeout:4000});
      assert.equal(await by('.step select').inputValue(),String(now-1));
      await page.reload();
      assert.equal(await by('.step select').inputValue(),String(now-1));
    }
    assert.deepEqual(await by('tbody td:last-child').allTextContents(),['0','4','10','10']);
    await visit('s9-u11--experiment--lab');
    // Same-segment navigation retains the current page. A fresh bookmark
    // instead returns to the demonstration paired with the lab.
    await page.locator('#return').click();
    assert.equal(await here.getAttribute('id'),'s9-u10--accumulate');
    await visit('s9-u11--experiment--lab');
    await page.reload();
    await page.goto(url+'#summary');
    await page.locator('#s9-u11--summary.active').waitFor({timeout:4000});
    await next();
    assert.equal(await here.getAttribute('id'),'s9-u11--experiment');
    await visit('s9-u14--check');
    assert.equal(await by('.frame').count(),4);
    for(let i=0;i<4;i++){
      const frame=by('.frame.current');
      const answer=frame.locator('.answer');
      assert.equal(await answer.isVisible(),false);
      assert.equal(await frame.locator('.mark summary').textContent(),'Check your reasoning');
      await frame.locator('.mark summary').click();
      assert.ok(await frame.locator('.mark[open] .copy').isVisible());
      assert.equal(await answer.evaluate(el=>el.open),false);
      assert.equal(await answer.locator('summary').textContent(),'Sample answer · '+'ABCD'[i]);
      await answer.locator('summary').click();
      assert.ok(await answer.locator('figure').isVisible());
      await next();
      assert.equal(await page.locator('#s9-u14--check .feedback details[open]').count(),0);
    }
    await visit('s9-u15--part2');
    for(const [key,result] of [['early',1],['short',0],['again',2]]){
      await pick('run',key);
      await toStep(await by('.step option').count()-1);
      await contains('.s9-tag','Count = '+result);
    }
    await reset();
    await visit('s9-u19');
    await next(3);
    await contains('.d9-slip','3 × 3 = 9');
    await by('.d9-range input').fill('3');
    assert.equal(await by('.step select').inputValue(),'0');
    await next(3);
    await contains('.d9-slip','3 × 2 = 6');
    await reset();
    assert.equal(await by('.d9-range input').inputValue(),'3.5');
  }
  if(n===10){
    await visit('booking-number-types',5);
    await pick('id','number');
    await contains('.f10-readout','“72” ≠ “0072”');
    await reset();
    await visit('booking-record-fields--experiment');
    await pick('edit','earlier');
    await next(3);
    await contains('.x10-ask','TRUE OR FALSE is TRUE');
    await pick('edit','fraction');
    await next(3);
    await contains('.x10-ask','Rejected');
    await reset();

    await visit('booking-one-dimensional-choice--lookup',6);
    for(const [value,result] of [[4,'FALSE'],[8,'Outside range'],[2,'TRUE'],[-1,'Outside range']]){
      await pick('score',value);
      await next();
      assert.equal(await by('.f10-screen samp').textContent(),'');
      await next();
      assert.equal(await by('.f10-screen samp').textContent(),result);
      assert.equal(await by('.f10-array .f10-on').count(),result==='Outside range'?0:1);
      if(value===8)await snap('lookup');
    }
    await reset();
    assert.equal(await by('.step select').inputValue(),'0');
    await visit('booking-two-dimensional-choice');
    for(const [seat,pos] of [[9,'3, 2'],[6,'2, 3'],[3,'1, 4']]){
      await pick('seat',seat);
      assert.equal(await by('.a10-seats [aria-pressed=true]').textContent(),'F');
      await next(4);
      assert.equal(await by('.a10-seats [aria-pressed=true]').textContent(),'T');
      await contains('.x10-code','Seats['+pos+'] ← TRUE');
      if(seat===3)await contains('.x10-ask','out of bounds');
      else assert.equal(await by('.a10-cross').textContent(),'F');
      if(seat===6)await snap('seating');
    }
    await reset();
    await visit('booking-nested-traversal--experiment');
    for(const total of [0,2,6,7,10,10,15]){
      assert.equal(await by('tfoot td:last-child').textContent(),String(total));
      if(total!==15)await next(2);
    }
    await visit('booking-linear-search-code--experiment');
    for(const [target,position] of [[9,-1],[3,2]]){
      await pick('target',target);
      await toStep(await by('.step option').count()-1);
      assert.equal(await by('.a10-print b').textContent(),String(position));
    }
    await reset();

    // Old handouts link directly to the blank swap and the published listing.
    const sort='booking-bubble-pass--bubble';
    await page.goto(url+'#'+sort+'-3');
    await page.locator('#'+sort+'.active').waitFor();
    await contains('.x10-code','_____');
    await snap('bubble');
    await page.keyboard.press('ArrowRight');
    await contains('.x10-code','Temp ← Race[J, C]');
    await next(2);
    const pair=()=>by('.a10-grid tbody tr:first-child td').allTextContents();
    assert.deepEqual(await pair(),['2','31']);
    await contains('.x10-ask','original 6 survives');
    await next(4);
    assert.deepEqual(await pair(),['2','48']);
    await page.goto(url+'#'+sort+'-8');
    await click('.a10-listing .enlarge');
    assert.ok(await page.locator('#viewer[open] .x10-code code').count()>=15);
    assert.match(await page.locator('#viewer .x10-code').innerText(),/ENDPROCEDURE/);
    await page.keyboard.press('Escape');

    await visit('booking-file-read-eof',7);
    await contains('.scene','""');
    await toStep(12);
    await contains('.x10-ask','Three successful reads, four EOF tests');
    await pick('source','empty');
    await next(3);
    await contains('.x10-ask','no reads');
    await reset();
    await visit('booking-queue-circular-array--experiment',10);
    await contains('.scene','2 · 1 · 5');
    await contains('.scene','C · D · E · F · G');
    await visit('booking-implementation-guards',4);
    await contains('.scene','FreeHead is now 3');
    await next(3);
    await contains('.scene','Next[2] ← 1');
    await snap('linked');
    await visit('booking-complete-outcome--experiment',6);
    await pick('repeat','new');
    await next(5);
    await contains('.scene','Jo · Dee');
    await reset();
  }
  if(n===11){
    await visit('program-loop-equivalence');
    const reads=async (count,whileBody,repeatBody)=>{
      const counts=await by('tbody tr:nth-child(-n+2) td:not(:first-child)').allTextContents();
      assert.deepEqual(counts.map(Number),[count,count,whileBody,repeatBody]);
    };
    for(let i=1;i<=3;i++){
      await next();
      await reads(i,i-1,i);
      await next();
    }
    assert.deepEqual(await by('.lp11-stream span:not(.past,.here)').allTextContents(),['5']);
    await contains('.x11-ask','Both accept 3');
    await snap('twin-loops');
    await page.locator('#prev').click();
    await page.locator('#prev').click();
    await reads(2,1,2);
    await pick('run','first');
    await next(2);
    await reads(1,0,1);
    await contains('.x11-ask','Both accept 6');
    await reset();
    await reads(0,0,0);
    await visit('program-booking-arithmetic');
    for(const min of [59,60,125]){
      await pick('minutes',min);
      await next();
      await contains('.ex11-rule',min+' DIV 60 = '+Math.floor(min/60));
      await next();
      await contains('.ex11-rule',min+' MOD 60 = '+min%60);
    }
    await visit('program-pair-sums');
    for(const weight of [4,3]){
      await pick('pack',weight);
      const sums=new Set();
      for(const value of [0,weight,2,2+weight,4,4+weight]){
        await next();
        sums.add(value);
        assert.equal(await by('.lp11-flags .here small').textContent(),String(value));
        assert.equal(await by('.lp11-flags .yes').count(),sums.size);
      }
      if(weight===4)await snap('pair-sums');
      await page.locator('#prev').click();
      assert.equal(await by('.lp11-flags .yes').count(),sums.size-1);
    }
    await reset();
    await visit('program-capacity-flow',6);
    await contains('.lp11-read samp','1 · 0, 5');
    await click('.scene svg[role=img]');
    assert.equal(await page.locator('#viewer svg').count(),1);
    await page.keyboard.press('Escape');
    await next(4);
    await contains('.lp11-read samp','1 · 5');
    await visit('program-booking-string-positions--strings',7);
    await contains('.r11-screen samp','007/AB');
    await next();
    await contains('.r11-screen samp','9/WX');
    await visit('program-booking-complete-interfaces--experiment',26);
    assert.deepEqual(await by('tbody td').allTextContents(),['2','3','3','1']);
    await toStep(62);
    await contains('.ca11-screen samp','9, 2');
    await contains('.x11-note','Next unread input: 6');
    await snap('complete-program');
    await reset();
  }
  if(n===12){
    const prev=()=>page.locator('#prev').click();
    const add=()=>click('[aria-label="Add one seat"]');
    const row=async (i,expected)=>assert.deepEqual(await by('tbody tr').nth(i).locator('td').allTextContents(),expected);
    const results=()=>by('tbody tr td:last-child').allTextContents();
    const text=async expected=>assert.ok((await by('.scene').innerText()).replace(/\s+/g,' ').includes(expected),expected);

    await visit('develop-booking-requirement');
    await contains('.lc12-count samp','7');
    await click('[aria-label="Remove one seat"]');
    await contains('.lc12-count samp','6');
    await next(2);
    await contains('.x12-lead','1 to 6 inclusive');
    await next();
    await contains('.lc12-read samp','Accept');
    await add();
    await contains('.lc12-read samp','Reject');
    await snap('cycle-analysis');
    await reset();
    await visit('develop-booking-requirement--design',3);
    await contains('.lc12-read samp','TRUE');
    await pick('n',0);
    await contains('.lc12-read samp','FALSE');
    await reset();
    await visit('develop-booking-requirement--coding',4);
    assert.equal(await by('.lc12-read samp').first().innerText(),'Accept');
    await add();
    assert.equal(await by('.lc12-read samp').first().innerText(),'Reject');
    await next();
    assert.equal(await by('.lc12-read samp').last().innerText(),'Accept');
    await snap('cycle-code');
    await reset();
    await visit('develop-booking-requirement--testing',3);
    await row(2,['6','Accept','Reject','Fail']);
    await snap('cycle-test');
    await next(3);
    assert.deepEqual(await results(),['Pass','Pass','Pass','Pass']);
    await reset();
    await visit('develop-booking-requirement--maintenance',3);
    assert.deepEqual(await results(),['Reject','Accept']);
    await add();
    assert.deepEqual(await results(),['Reject','Accept']);
    await add();
    assert.deepEqual(await results(),['Reject','Reject']);
    await reset();
    await visit('develop-booking-requirement--evidence');
    for(const stage of ['Analysis','Design','Coding','Testing','Maintenance']){
      await contains('.lc12-read samp',stage);
      await next();
    }
    await page.locator('#develop-booking-requirement--match.active').waitFor();
    for(const [i,v] of [3,0,4,1,0].entries()){
      await pick('action'+i,v);
      await next();
    }
    await contains('.x12-tag','4 / 5 correct');
    assert.equal(await by('tbody tr td:last-child mark').count(),1);
    await prev();
    await pick('action4',2);
    await next();
    await contains('.x12-tag','5 / 5 correct');
    await reset();
    for(const [id,reviews] of [['waterfall',1],['iterations',3],['rad-choice',3]]){
      await visit('develop-'+id);
      assert.equal(await by('.lc12-art path').count(),reviews);
    }
    await next(2);
    await add();
    await contains('.lc12-picker samp','4');
    await snap('cycle-rad');
    await add();await add();
    assert.ok(await by('[aria-label="Add one seat"]').isDisabled());
    await reset();
    await visit('develop-booking-requirement--compare',4);
    await next();
    await page.locator('#e098.active').waitFor();

    await visit('develop-module-code--experiment',3);
    await row(0,['3','12.50','—','0']);
    await next();
    await row(0,['3','12.50','37.50','0']);
    await next(2);
    await row(0,['3','12.50','37.50','2']);
    await visit('develop-state-events',4);
    await text('self-loop');
    await row(2,['Off','Reset','Off']);
    await snap('lamp');
    await pick('run','change');
    await next(3);
    await row(2,['Off','Press','On']);
    await reset();
    await visit('develop-state-events--experiment',4);
    await row(2,['Confirmed','pay','Confirmed','Ignored']);
    await pick('request',7);
    await next();
    await row(0,['Draft','submit','Draft','Warn']);
    await reset();
    await visit('develop-state-events--arrows');
    const arrows=()=>by('svg path[marker-end]').count();
    assert.equal(await arrows(),1);
    await next(2);
    assert.equal(await arrows(),3);
    await text('back to Busy');
    await snap('draw-state');
    await prev();
    assert.equal(await arrows(),2);
    await reset();
    assert.equal(await arrows(),1);
    await visit('develop-error-types--watch',8);
    await text('Watch N · 1');
    await text('Output 1 1');
    await pick('patch','fixed');
    await next(3);
    await text('Watch N · 2');
    await next(4);
    await text('Watch N · 3');
    await text('Output 1 2');
    await text('FALSE');
    await snap('watch');
    await reset();
    await visit('develop-manual-review--paths',5);
    await text('2 of 2');
    await row(0,['3','Accept','Accept','Pass']);
    await row(1,['7','Reject','Reject','Pass']);
    await next(2);
    await row(2,['6','Accept','Reject','Fail']);
    await pick('probe',0);
    await next(2);
    await row(2,['0','Reject','Reject','Pass']);
    await reset();
    await visit('develop-test-strategy--scale');
    for(const [mass,possible,reply] of [[4,'No','No reading'],[5.5,'No','No reading'],[25,'Yes','Accept'],[26,'Yes','Reject']]){
      await pick('grams',mass+'g');
      await next(2);
      await row(0,[mass+' g',possible,reply]);
    }
    await reset();
    await visit('develop-amend-interface--decode');
    for(const [left,right] of [['A,B','Li'],['','20'],['0|9','abc,2'],['1234567890','']]){
      await by('[data-pick=name1]').fill(left);
      await by('[data-pick=name2]').fill(right);
      await next(4);
      await contains('.a12-tape small','End of line');
      await row(0,['1',String(left.length),JSON.stringify(left)]);
      await row(1,['2',String(right.length),JSON.stringify(right)]);
      await prev();
      assert.equal(await by('.step select').inputValue(),'3');
    }
    await reset();
    assert.equal(await by('.a12-tape div').textContent(),'03A,B02Li');
    await next(2);
    await snap('record');
    await reset();
  }
}
