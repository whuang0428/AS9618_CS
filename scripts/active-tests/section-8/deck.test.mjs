// Isolate the published chapter and all browser storage before exercising the deck.
import {after, test as nodeTest} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {cpSync, rmSync, mkdtempSync, readFileSync, existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';

const runtime = process.env.AS9618_PLAYWRIGHT_MODULE;
const test = (name, fn) => nodeTest(name, {skip:runtime ? false : 'Set AS9618_PLAYWRIGHT_MODULE to run offline Chrome.'}, fn);
const chromium = runtime && createRequire(import.meta.url)(runtime).chromium;
const folder = mkdtempSync(join(tmpdir(),'s8-teaching-'));
const copy = join(folder,'section-8');
after(() => rmSync(folder, {recursive:true, force:true}));
cpSync((process.env.AS9618_SECTION8_TEST_ROOT ? pathToFileURL(join(process.env.AS9618_SECTION8_TEST_ROOT, '/')) : new URL('../../../web/course-v3/section-8/', import.meta.url)),copy,{recursive:true});
const url = pathToFileURL(join(copy,'index.html')).href;
console.log('Offline copy and screenshots',folder);
const sizes=[{width:1280,height:720},{width:390,height:844}];
function chromeTest(name,fn) {
  for(const viewport of sizes) test(name+' · '+viewport.width,async()=>{
    const browser=await chromium.launch({channel:'chrome',headless:true});
    try {
      const context=await browser.newContext({viewport,offline:true,reducedMotion:'reduce',hasTouch:viewport.width===390});
      const errors=[];
      context.on('request',r=>{ if(/^https?:/.test(r.url())) errors.push(r.url()); });
      context.on('page',p=>{p.on('pageerror',error=>errors.push(error.message));p.on('requestfailed',r=>{
        if(!r.failure()?.errorText?.includes('ABORTED')) errors.push(r.url());
      });p.setDefaultTimeout(6000);});
      const page=await context.newPage();
      await page.goto(url);
      assert.deepEqual(errors,[]);
      await fn(page,viewport.width);
      assert.deepEqual(errors,[]);
    } finally {await browser.close();}
  });
}
const positions=page=>page.evaluate(()=>['opening',...S8.slides.map(x=>x.id)]);
const shot=(page,w,id)=>page.screenshot({path:join(folder,w+'-'+id+'.png'),fullPage:true});
chromeTest('Every slide, step and two-stage response',async(page,width)=>{
  const ids=await positions(page);
  for(const key of ['interface','designer','opening']){
    await page.goto(url+'#'+key);
    await page.locator('img').first().evaluate(img=>img.decode());
    await shot(page,width,key);
    assert.ok(await page.locator('body').evaluate(e=>e.scrollHeight<=innerHeight),key+' with image');
    const [photo]=await Promise.all([
      page.context().waitForEvent('page'),
      page.locator('#stage img').first().click()
    ]);
    const file=({interface:'editor',designer:'designer',opening:'library-desk'})[key];
    await photo.waitForURL(new URL('media/'+file+'.png',url).href);
    await photo.locator('img').first().evaluate(img=>img.decode());
    await photo.close();
  }
  await page.goto(url);
  assert.equal(ids.length,new Set(ids).size);
  const states=await page.evaluate(()=>{
    const frames=[];
    const breaks = new Set();

    const current=(id,n,phase=0)=>{
      const stage=document.querySelector('#stage');
      const pos=stage.dataset;
      if(pos.slide!==id||+pos.frame!==n) throw Error(id+' · wrong step '+JSON.stringify(pos));
      const phaseNow=stage.querySelector('.exam')?.dataset.phaseCurrent;
      if(phaseNow!==undefined&&+phaseNow!==phase) throw Error('Unexpected reveal '+id);
      if((phase===0&&stage.querySelector('.sample'))||(phase===1&&stage.querySelector('.sample'))||
         (phase===2&&!stage.querySelector('.sample'))) throw Error('Wrong sample '+id);
      const bad=[...stage.querySelectorAll('.visual,pre,table,th,td,.question-box,.frame,.sample,.split section,svg')].filter(el=>
        el.scrollWidth>el.clientWidth+2 && el.clientWidth>0 && el.tagName!=='TABLE');
      if(!n && !phase && innerWidth<500){
        for(const cell of stage.querySelectorAll('.visual th, .visual td')){
          const walker=document.createTreeWalker(cell,NodeFilter.SHOW_TEXT);
          for(let node=walker.nextNode();node;node=walker.nextNode()){
            for(const m of node.textContent.matchAll(/[A-Za-z0-9]+/g)){
              const range = new Range();
              range.setStart(node,m.index);
              range.setEnd(node,m.index+m[0].length);
              const boxes=range.getClientRects();
              if(boxes.length>1 && boxes[0].top!==boxes[1].top) breaks.add(id+' '+m[0]);
            }
          }
        }
      }
      frames.push({id,n,phase,h:document.body.scrollHeight,w:document.documentElement.scrollWidth,overflow:bad.map(el=>el.tagName+'.'+el.className+':'+el.scrollWidth+'>'+el.clientWidth).join()});
    };
    current('opening',0);
    for(const s of S8.slides){
      for(let n=0;n<(s.frames?.length||1);n++){
        document.querySelector('#next').click();
        current(s.id,n);
      }
      if(s.paper||s.task){
        for(const phase of [1,2]){
          document.querySelector('[data-phase="'+phase+'"]').click();
          current(s.id,0,phase);
        }
      }
    }
    if(breaks.size) frames[0].breaks=[...breaks];
    return frames;
  });
  const tooHigh=new Map(),overflow=new Map();
  for(const f of states){
    if(f.h>(width===1280?720:844)) tooHigh.set(f.id+'-'+f.phase,Math.max(tooHigh.get(f.id+'-'+f.phase)||0,f.h));
    if(f.overflow||f.w>width) overflow.set(f.id+'-'+f.phase,[f.w,f.overflow]);
  }
  assert.deepEqual(states[0].breaks || [], [], 'A word splits across table lines');
  assert.deepEqual([ids.length,states.length],[149,346]);
  console.log(width,ids.length,states.length,'incl. reveals, tall pages',Object.fromEntries(tooHigh),'overflow',Object.fromEntries(overflow));
  for(const [id,step] of Object.entries({opening:0,lookup:2,'library-er':4,'er-answer':2,'format':1,'rights':0,'order':3,'files-summary':0,'split-2nf':0,'nf-summary':0,grants:3,'interface':0,'member-definition':0,filter:3,groups:4,join:4,'combine-trace':5,'paper-e062':0,'paper-e065a':0,'paper-e8n04':0})){
    await page.goto(url+'#'+id+'~step='+step);
    await page.locator('#stage[data-slide="'+id+'"]').waitFor();
    await shot(page,width,id);
  }
  assert.equal(overflow.size,0);
  assert.equal(tooHigh.size,0);
});

const hash = async(page,id) => {
  await page.goto(url+'#'+id);
  await page.waitForFunction(key=>document.getElementById('stage').dataset.slide===key,id);
};
chromeTest('Paper-only loans and the actual workbench illustrations',async(page,width)=>{
  await hash(page,'flat-file');
  assert.deepEqual(await page.locator('.ff-list tbody tr > :first-child').allTextContents(),['201','202']);
  await page.locator('[data-action="advance"]').click();
  const loans=await page.locator('.ff-list tbody tr').evaluateAll(list=>list.map(r=>[...r.cells].map(c=>c.textContent)));
  assert.deepEqual(loans.map(r=>r[0]),['198*','199*','200*','201','202','203','204','205']);
  assert.deepEqual(loans.map(r=>r[5]),['asha','ben','asha','asha','asha','ben','chen','ben'].map(n=>n+'@school.example'));
  assert.deepEqual(await page.evaluate(()=>S8Records.rows.Loan.map(r=>r[0])),[201,202,203,204,205]);
  await hash(page,'flat-count');
  assert.deepEqual(await page.locator('.ff-totals tbody tr').evaluateAll(list=>list.map(r=>[...r.cells].slice(2).map(c=>Number(c.textContent)))),[[4,1,3],[3,1,2],[1,1,0]]);
  const illustrated=await page.evaluate(()=>S8.slides.filter(s=>s.visual?.includes('db-photo')).map(s=>s.id));
  const shown=new Set();
  for(const key of illustrated){
    await hash(page,key);
    const links=page.locator('#stage .db-photo:visible');
    for(const link of await links.all()){
      await link.locator('img').evaluate(img=>img.decode());
      assert.ok(await link.evaluate(el=>{
        const rect=el.getBoundingClientRect();
        return rect.width>0 && rect.top>=0 && rect.bottom<=innerHeight && el.href===el.querySelector('img').src;
      }),key);
      shown.add(await link.getAttribute('href'));
    }
    if(['schema-instance','dictionary','rights-results'].includes(key))await shot(page,width,key);
    assert.equal(await page.evaluate(()=>document.body.scrollHeight<=innerHeight),true,key);
  }
  for(const file of ['members','loans','member-design','new-field','nulls','groups','denied','allowed','error','correct'])assert.ok(shown.has('media/dbms-'+file+'.png'),file);
});
const state = page=>page.evaluate(()=>{
  const stage=document.getElementById('stage');
  const text=el=>el.textContent.trim().replace(/\s+/g,' ');
  return {
    id:stage.dataset.slide,step:Number(stage.dataset.frame),text:stage.innerText,phase:stage.querySelector('.exam')?.dataset.phaseCurrent,
    rows:[...stage.querySelectorAll('tbody tr,tfoot tr')].filter(r=>getComputedStyle(r).visibility!=='hidden').map(r=>[...r.cells].map(text)),
    marks:[...stage.querySelectorAll('mark')].map(text),
    paths:stage.querySelectorAll('svg path').length,
    count:stage.querySelector('.step-count')?.innerText,
    value:stage.querySelector('select')?.value,
    tie:stage.querySelector('select[name=data]')?.value === 'tie'
  };
});
function trace(s) {
  const {step:n,id,value:v,rows,marks}=s;
  const loanIDs=['201','202','203','204','205'];
  const people=['Asha','Asha','Ben','Chen','Ben'];
  const items=[['501','C7','Amina','P1','Pen','2','3'],['501','C7','Amina','P2','Pad','5','1'],['502','C7','Amina','P1','Pen','2','2']];
  const sales=[['501','C7','Amina'],['502','C7','Amina']];
  const products=[['P1','Pen','2'],['P2','Pad','5']];
  const orderLines=[['501','P1','3'],['501','P2','1'],['502','P1','2']];
  const customer=[['C7','Amina']];
  const orders=[['501','C7'],['502','C7']];
  const reveal=(records,step)=>records.map(r=>step<=n?r:r.map(()=>'—'));
  const expected=(actual,answer)=>assert.deepEqual(actual,answer,id+' · '+v+' · '+n);
  const results=(i,j)=>rows.slice(i,j).map(r=>r.at(-1));
  const shown=(items,limit=n)=>items.map((v,i)=>i<limit?v:'—');
  const text=part=>assert.ok(s.text.includes(part),id+' '+n+' missing '+part+' in '+s.text);
  switch(id){
    case 'flat-file':expected(rows.map(row=>row[0]),n?['198*','199*','200*',...loanIDs]:['201','202']);break;
    case 'repeat': {
      const email=updated=>updated?'asha.new@school.example':'asha@school.example';
      expected(rows,[...['198','200','201','202'].map((loan,i)=>[loan,'1',email(i<n)]),['1',email(n>0)]]);
      text(n+' of 4 edited');text(Math.min(1,n)+' of 1 edited');break;
    }
    case 'isolation':
      if(n===0)text('both read 5');
      else {
        text('B waits.');
        expected(rows[1].slice(1),n>=2?['Writes 6.','Writes 6 and releases the lock.']:['—','—']);
        expected(rows[2].slice(1),n===3?['Writes 6. One update is lost.','Locks the record, reads 6 and writes 7.']:['—','—']);
      }
      break;
    case 'lookup':{
      const i=loanIDs.indexOf(v);
      expected(marks,n===0?[]:[v,['1','1','2','3','2'][i],['101','102','102','103','103'][i],
        ...(n===2?[['1','1','2','3','2'][i],people[i],i===3?'8B':'8A']:[])]);
      break;
    }
    case 'format':expected(marks,n===1?['asha@school.example','8A']:n===2?['asha@school.example']:[]);break;
    case 'entities':expected(marks,[[],['1','Asha','8A'],['MemberName','Asha','Ben','Chen','Dara'],['Asha']][n]);break;
    case 'keys':expected(marks.length,[0,8,4,2][n]);break;
    case 'association':expected(marks,[[],['1','102'],['1','102','1'],['1','102','1','102']][n]);break;
    case 'library-er':{
      expected(s.paths,n);
      expected(rows,[[],[['1','1','Loan 201'],['1','1','Loan 202']],
        [['102','102','Loan 202'],['102','102','Loan 203']],
        [['1','1','Copy 101'],['1','1','Copy 102']],
        [['1','1','CARD01'],['2','2','CARD02']]][n]);break;
    }
    case 'index':expected(marks,[[],['8B','3, 4'],['8B','3, 4','3','Chen','8B'],['8B','3, 4','3','Chen','8B','4','Dara','8B']][n]);break;
    case 'scan':{
      const start=v==='8B'?2:0;
      const names=start?['Chen','Dara']:['Asha','Ben'];
      const found=k=>names.slice(0,Math.max(0,k)).join(', ')||'—';
      expected(rows.slice(4),[['Rows read',String(n),String(Math.min(n,2))],['Names found',found(n-start),found(n)]]);
      expected(rows.slice(0,4).map(r=>r.at(-2)),shown(start?['1 · Skip','2 · Skip','3 · Keep','4 · Keep']:['1 · Keep','2 · Keep','3 · Skip','4 · Skip']));
      const skip=['Not read','Not read'],kept=shown(['1 · Keep','2 · Keep']);
      expected(results(0,4),start?[...skip,...kept]:[...kept,...skip]);break;
    }
    case 'index-update':expected(results(0,4),['1, 2','3, 4',n?'1':'1, 2',n===2?'2, 3, 4':'3, 4']);break;
    case 'atomic':{
      if(n<3) expected(rows[0].slice(0,3),items[n].slice(0,3));
      expected(rows.slice(n===3?0:1),items.map((r,i)=>i<n?r:r.map(()=>'—')));
      if(n<3) expected(marks[0],items[n].slice(3).join(', '));
      break;
    }
    case 'second-nf':expected(rows,[items,[...items,...products],[...items,...sales],[...products,...sales,...orderLines]][n]);break;
    case 'third-nf':expected(rows,[...sales,...reveal(customer,1),...reveal(orders,2),...products,...orderLines]);break;
    case 'nf-journey':{
      if(v==='all'){
        expected(rows.map(r=>r[0]),['UNF','1NF','2NF','3NF']);
        expected(marks,rows[n]);
        expected(rows[3][2],'Customer (C7, Amina)');
      }else{
        if(n<2) expected(rows[0].slice(0,3),sales[0]);
        const normalised=[[],items.slice(0,2),[['Product','P1, Pen, 2'],['OrderLine','501, P1, 3'],['SalesOrder','501, C7, Amina']],
          [['SalesOrder','501, C7'],['Customer','C7, Amina']]];
        expected(rows.slice(n<2?1:0),normalised.slice(Math.max(0,n-1),n+1).flat());
      }
      break;
    }
    case 'judge-3nf':expected(results(0,4).map(t=>t.split('.')[0]),shown(['Fails 1NF','Fails 2NF','Fails 3NF','In 3NF']));break;
    case 'null-aggregate':{
      expected(results(0,3),shown(['Yes','No','Yes']));
      expected(rows.map(r=>r[1]),['0','NULL','6']);
      if(n===4) text('COUNT(Estimate) = 2');
      break;
    }
    case 'name-change':expected(results(0,3),shown(['C7 → Amina Khan','Amina Khan','Amina Khan']));expected(rows[2][1],n===3?'Amina':'—');break;
    case 'rebuild':expected(results(0,3),shown(['2','5','2']));expected(rows.map(r=>r[3]),shown(Array(3).fill('C7 · Amina')));break;
    case 'constraints':if(n) text(['no matching member','must be unique','negative fee','still needs this parent'][Number(v)]);break;
    case 'grants':expected(results(0,5),shown(['No','Yes','Yes','Yes','No'],n+1));break;
    case 'backup':{
      const old='FALSE · 6',next='TRUE · 0',early=v==='before';
      expected(rows.map(r=>r[1]),shown([old,early?old:next,next,'Unavailable',early?old:next],n+1));
      expected(results(0,5),shown(early?['None',old,old,old,old]:['None','None',next,next,next],n+1));break;
    }
    case 'processor':case 'interpret':expected(rows.filter(r=>r[1]!=='—').length,n);break;
    case 'create-table':text(['ExampleMember','MemberID INTEGER','MemberName VARCHAR(40)','PRIMARY KEY (MemberID)'][n]);break;
    case 'build':expected(results(0,3),shown(['0','0','5'],n+1));break;
    case 'filter':{
      const [both,either]={'3':['203 205','201 202 203 205'],'4':['203','201 202 203 205'],'6':['203','201 203 205']}[v];
      for(const [i,set] of [both,either].entries())expected(rows.map(r=>r[3+i]),shown(loanIDs.map(id=>set.includes(id)?'Keep':'Skip')));
      break;
    }
    case 'order': expected(rows.slice(5).map(r=>r[0]),shown(v==='two'?['203','202','201','205','204']:['203','202','205','201','204']));expected(results(5),shown(['6','4',v==='two'?'2':v,'2','0']));break;
    case 'aggregates':expected(rows.map(r=>r[2]),shown(['2','6','12','12','15']));expected(results(0,5),shown(['2 ÷ 1 = 2','6 ÷ 2 = 3','12 ÷ 3 = 4','12 ÷ 4 = 3','15 ÷ 5 = 3']));break;
    case 'groups':expected(rows.slice(5).map(r=>r.join('/')),[
      ['—/—/—'],['1/1/2'],['1/2/6'],['1/2/6','2/1/6'],['1/2/6','2/1/6','3/1/0'],['1/2/6','2/2/9','3/1/0']][n]);break;
    case 'join':expected(results(4),shown(people));break;
    case 'combine-trace':{
      const fees=s.tie?['9','4','6','4','3']:['2','4','6','0','3'];
      const members=['1','1','2','3','2'];
      const returned=['FALSE','TRUE','FALSE','TRUE','FALSE'];
      const joined=loanIDs.map((id,i)=>[id,members[i],people[i],fees[i],returned[i]]);
      const kept=joined.filter(row=>row[4]===v);
      const groups=v==='FALSE'?[['1','Asha',fees[0]],['2','Ben','6, 3']]:
        [['1','Asha','4'],['3','Chen',fees[3]]];
      if (s.tie) groups.reverse();
      const totals=groups.map(([id,name,values])=>{
        const amounts=values.split(', ').map(Number);
        return [id,name,String(amounts.length),String(amounts.reduce((a,b)=>a+b,0))];
      });
      const ordered=totals.slice().sort((a,b)=>b[3]-a[3] || a[0]-b[0]);
      expected(rows,[joined.map(([id,m,,fee,flag])=>[id,m,fee,flag]),joined,kept,groups,totals,ordered][n]);
      break;
    }
    case 'correct':text(n>=1?'SELECT Member.MemberName, Loan.Fee':'SELECT Member.MemberName, Loan.LoanID');text(n>=2?'= Loan.MemberID':'= Loan.LoanID');text(n>=3?'Returned = FALSE':'Returned = TRUE');text(n===4?'Fee DESC':'Fee ASC');break;
    case 'insert':expected(rows.map(r=>r[1]),shown(['4','5','5'],n+1));break;
    case 'update':expected(results(0,2),n===2?['TRUE, 0','FALSE, 3']:['—','—']);break;
    case 'delete':expected(rows.map(r=>r[1]),shown(['201, 202, 203, 204, 205','204 only','201, 202, 203, 205'],n+1));break;
    default:assert.ok(id.endsWith('-answer'),id);expected(rows.length,n===0?0:2);
  }
}
chromeTest('Real keys, reverse steps, experiments and reset',async(page,width)=>{
  const slides=await page.evaluate(()=>S8.slides.map(s=>[s.id,s.frames?.length||1,Boolean(s.paper||s.task)]));
  let seen=1;
  for(const [key,count,exam] of slides){
    for(let n=0;n<count;n++){
      await page.keyboard.press('ArrowRight');
      const s=await state(page);
      assert.deepEqual([s.id,s.step],[key,n]);seen++;
      if(exam)assert.equal(s.phase,'0');
      if(count>1){
        assert.equal(s.count,n+' / '+(count-1)+' done');
        trace(s);
      }
    }
  }
  assert.equal(seen,280);
  const click=sel=>page.locator(sel).click();
  for(const [key,count] of slides.filter(s=>s[1]>1)){
    await hash(page,key);
    const original=await state(page);
    const options=await page.locator('#stage select').evaluateAll(selects =>
      selects.map(select=>Array.from(select.options, option=>option.value)));
    const combinations=options.reduce((sets,values)=>sets.flatMap(set=>values.map(v=>[...set,v])),[[]]);
    for(const choice of combinations){
      for(const [i,value] of choice.entries()) await page.locator('#stage select').nth(i).selectOption(value);
      const stopped=await state(page);
      assert.equal(stopped.step,0);
      for(let n=1;n<count;n++){
        await click('[data-action=advance]');
        const s=await state(page);
        assert.equal(s.step,n);trace(s);
        assert.equal(await page.evaluate(()=>document.body.scrollHeight<=innerHeight && document.querySelector('.visual').scrollWidth<=document.querySelector('.visual').clientWidth+1),true,key+' '+n+' '+choice);
      }
      const final=await state(page);
      assert.ok(await page.locator('[data-action=advance]').isDisabled());
      await click('#next');await click('#prev');
      assert.deepEqual(await state(page),final);
      for(let n=count-2;n>=0;n--){
        if(n%2)await page.keyboard.press('ArrowLeft');else await click('#prev');
        const s=await state(page);
        assert.equal(s.step,n);trace(s);
      }
      assert.deepEqual(await state(page),stopped);
      await click('[data-action=advance]');
      await click('[data-action=reset]');
      assert.deepEqual(await state(page),original);
    }
  }
  console.log('Full route by keyboard',width,seen);
});

chromeTest('Contents, summary links, material dialogs and browser history',async(page,width)=>{
  const ids=await page.evaluate(()=>S8.slides.filter(s=>s.summary).map(s=>s.id));
  assert.equal(ids.length,18);
  for(const key of ids){
    await page.click('#contents');
    await page.click('#summary-filter');
    const links=page.locator('#outline-list a:visible');
    assert.equal(await links.count(),ids.length);
    const anchor=page.locator('#outline-list a[href="#'+key+'"]');
    const title=await anchor.innerText();
    await anchor.click();
    assert.equal(await page.locator('h1').innerText(),title);
    assert.equal(await page.evaluate(()=>document.body.scrollHeight<=innerHeight),true,key);
  }
  const attachments=await page.evaluate(()=>{
    const list=[];
    for(const page of S8.slides){
      const group=document.createElement('div');
      group.innerHTML=(page.visual||'')+(page.draw?page.draw(0,{id:'201',group:'8A',case:'0',cut:'3',time:'before',fee:'3',returned:'FALSE'}).html:'');
      for (const a of group.querySelectorAll('a')) list.push([page.id,a.getAttribute('href')]);
    }
    return list;
  });
  const config=JSON.parse(readFileSync(join(copy,'workbench','index.html'),'utf8').match(/data-dbms-config>([\s\S]*?)<\/script>/)[1]);
  const scripts=await page.evaluate(()=>S8Records.sql);
  // Projection wraps the combined SELECT list onto two lines.
  const align = sql=>sql.replace(/,\s+COUNT\(\*\) AS LoanCount/,', COUNT(*) AS LoanCount');
  assert.deepEqual({...scripts,combined:align(scripts.combined)},
    Object.fromEntries(Object.entries(config.examples).map(([k,v])=>[k,k==='combined'?align(v.sql):v.sql])));
  for(const [id,path] of attachments){
    const target=new URL(path,url);
    assert.equal(target.protocol,'file:');
    const local=path.split(/[?#]/)[0];
    assert.ok(existsSync(join(copy,local)),path);
    if(local.startsWith('workbench')){
      const key=target.searchParams.get('example');
      if(key)assert.ok(config.examples[key],key);
      continue;
    }
    if(!local.startsWith('reading')) continue;
    const node=target.hash.slice(1);
    await hash(page,id);
    await page.locator('#stage a[href="'+path+'"]').click();
    const frame=page.frameLocator('#reader-page');
    await frame.locator('#'+node).waitFor({state:'attached'});
    await frame.locator('#'+node).waitFor({state:'visible'});
    if (node==='practice') assert.equal(await frame.locator('#practice').getAttribute('open'),'');
    await page.locator('#reader .close').click();
    assert.equal((await state(page)).id,id);
  }
  await page.click('#contents');
  await page.click('a[href="reading/lesson-042/index.html"]');
  await page.frameLocator('#reader-page').locator('#s8-flat-file').waitFor();
  assert.equal(await page.locator('#reader .close').textContent(),'Return to contents ×');
  await page.locator('#reader .close').click();
  await page.click('#outline a[href="reading/lesson-047/index.html#practice"]');
  await page.frameLocator('#reader-page').locator('#practice[open]').waitFor();
  await page.locator('#reader .close').click();
  await page.click('a[href="reading/labs.html"]');
  await page.frameLocator('#reader-page').locator('#normalisation summary').first().waitFor();
  await page.locator('#reader .close').click();
  await page.locator('#outline .close').click();
  await hash(page,'paper-e056');await page.click('[data-phase="1"]');
  await page.click('#next');
  await page.goBack();await page.locator('[data-exam=paper-e056][data-phase-current="0"]').waitFor();
  await page.goForward();await page.locator('[data-exam=paper-e8d01][data-phase-current="0"]').waitFor();
  await page.goto(url+'#s8-2-1');
  await page.locator('#stage[data-slide="dbms-tour"]').waitFor();
  await page.goto(url+'#s8-checkpoint-sql');
  await page.locator('#stage[data-slide="paper-e061b"]').waitFor();
  console.log(width,ids.length,'summaries and',attachments.length,'local links');
});

chromeTest('Teacher controls, originals and all marking restrictions',async(page,width)=>{
  const questions=await page.evaluate(()=>S8.slides.filter(s=>s.task||s.paper).map(s=>s.id));
  let images=0;
  for(const key of questions){
    await hash(page,key);
    for(const phase of [0,1,2]){
      assert.equal((await state(page)).phase,String(phase));
      const panel=page.locator('.question-box');
      const bottom=await panel.evaluate(el=>{
        el.scrollTop=el.scrollHeight;
        return el.scrollHeight-el.clientHeight-el.scrollTop;
      });
      assert.ok(bottom<=1,key);
      if(key.startsWith('paper-')&&phase!==2){
        await page.locator('[data-original]').click();
        const list=await page.locator('#source img').evaluateAll(async entries=>{
          await Promise.all(entries.map(img=>img.decode()));
          return entries.map(img=>img.src);
        });
        assert.ok(list.length&&list.every(path=>path.startsWith('file:')&&path.includes(phase===0?'-qp-':'-ms-')));
        images+=list.length;
        const oldWidth=await page.locator('#source img').first().evaluate(e=>e.clientWidth);
        await page.click('#sheet-zoom');
        assert.ok(await page.locator('#source img').first().evaluate(e=>e.clientWidth)>oldWidth);
        await page.locator('#source img').last().scrollIntoViewIfNeeded();
        await page.keyboard.press('ArrowRight');
        assert.equal((await state(page)).id,key);
        await page.keyboard.press('Escape');
        await page.locator('#source').waitFor({state:'hidden'});
      }
      if(phase!==2) await page.locator('[data-phase="'+(phase+1)+'"]').click();
    }
    if(key==='paper-e065a'||key==='berths'){
      assert.equal((await state(page)).paths,key==='berths'?1:3);
      await shot(page,width,key+'-answer');
    }
    await page.click('[data-phase="0"]');
    assert.equal((await state(page)).phase,'0');
    await page.click('[data-phase="1"]');
    await page.click('#prev');await page.click('#next');
    assert.equal((await state(page)).phase,'0');
  }
  assert.equal(images,58);
  console.log(width,questions.length,'staged questions',images,'originals');
});

chromeTest('No-script entry to lessons and homework',async(page)=>{
  const context=await page.context().browser().newContext({
    viewport:page.viewportSize(),offline:true,javaScriptEnabled:false
  });
  try {
    const reader=await context.newPage();
    await reader.goto(url);
    const links=reader.locator('.fallback a');
    assert.equal(await links.count(),2);
    for(const [i,target] of ['lesson-042/index.html','lesson-047/index.html#practice'].entries()){
      const box=await links.nth(i).boundingBox();
      assert.ok(box && box.y+box.height<=reader.viewportSize().height);
      await links.nth(i).click();
      assert.ok(reader.url().endsWith(target));
      await reader.locator(i?'#practice':'[data-s8-card]').first().waitFor({state:'visible'});
      await reader.goBack();
    }
  } finally { await context.close(); }
});

chromeTest('Slide to offline PostgreSQL and back',async(page,width)=>{
  const launch=async selector=>{
    const [child]=await Promise.all([page.context().waitForEvent('page'),page.locator(selector).click()]);
    await child.locator('main[aria-busy=false]').waitFor({timeout:18000});
    return child;
  };
  await hash(page,'constraints');
  await page.click('[data-action=advance]');
  const first=await launch('#stage a.run:first-of-type');
  assert.equal(await first.inputValue('[data-dbms-field=example]'),'integrity-orphan');
  assert.ok((await first.locator('[data-dbms-field=example-note]').innerText()).includes('not executed'));
  await first.click('[data-dbms-action=run]');
  await first.locator('main[aria-busy=false]').waitFor();
  assert.equal(await first.locator('[data-dbms-field=status]').getAttribute('data-error'),'true');
  await first.click('[data-dbms-panel=data]');
  await first.selectOption('[data-dbms-field=table]','loan');
  assert.equal(await first.locator('[data-dbms-field=records] tbody tr').count(),5);
  await first.click('[data-return]');
  await first.locator('#stage[data-slide=constraints]').waitFor();
  await first.close();
  await hash(page,'combined');
  const second=await launch('#stage a.run:first-of-type');
  await second.click('[data-dbms-action=run]');
  await second.locator('main[aria-busy=false]').waitFor();
  assert.deepEqual(await second.locator('[data-dbms-field=results] tbody tr').evaluateAll(all=>all.map(r=>[...r.cells].map(c=>c.textContent))),[['2','Ben','2','9'],['1','Asha','1','2']]);
  await shot(second,width,'dbms');
  await second.close();
});
