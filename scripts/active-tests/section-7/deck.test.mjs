import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cpSync, mkdtempSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir, tmpdir } from 'node:os';
import { basename, join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';
import { section7DeckPapers } from '../../course-v3-section7-deck-contract.mjs';

const published = fileURLToPath(new URL('../../../web/course-v3/section-7/', import.meta.url));
const root = process.env.AS9618_SECTION7_TEST_ROOT || published;
const copy = mkdtempSync(join(tmpdir(), '9618-ethics-'));
cpSync(root, copy, { recursive: true, filter: file => basename(file) !== 'legacy' });
const entry = pathToFileURL(join(copy, 'index.html')).href;
const read = file => readFileSync(join(copy, file), 'utf8');
const sandbox = vm.createContext({window:{}});
for (const file of ['models','media/waves','teaching','ethics','ownership','ai','papers']) {
  vm.runInContext(read(file + '.js'), sandbox, { filename:file });
}
const { S7, S7Papers } = sandbox.window;
const slides = [{ id:'opening' }, ...S7.slides];
const ids = slides.map(s => s.id);
const summaries = slides.filter(s => s.summary);
const exams = slides.filter(s => s.paper || s.task);
const hash = file => createHash('sha256').update(readFileSync(file)).digest('hex');
const archive = process.env.AS9618_PAST_PAPER_ROOT || join(homedir(),'Documents/Teaching/AS CS 9618 exercise/past-papers');
const sources = JSON.parse(read('papers/sources.json'));

test('one route for every lesson, paper, summary and practice task', () => {
  assert.equal(slides.length,78);
  assert.equal(ids.length,new Set(ids).size);
  assert.equal(summaries.length,15);
  assert.equal(exams.length,26);
  assert.equal(new Set(S7.slides.map(s => s.group)).size,5);
  assert.deepEqual(new Set(exams.map(s=>s.paper).filter(Boolean)),new Set(Object.keys(S7Papers)));
  assert.equal(Object.keys(sources).length,17);
  assert.equal(Object.values(S7Papers).reduce((a,b)=>a+b.marks,0),55);
  const contract = JSON.parse(readFileSync(new URL('../../course-v3-contract.json', import.meta.url)));
  const lessons = contract.lessons.filter(lesson => lesson.section === 7);
  const paperIds = new Map(lessons.flatMap(l => l.pastPaperSlides.map(p => [p.id, p.sourceId])));
  const lessonIds = new Set(lessons.flatMap(l => l.knowledgeUnits.map(unit => unit.id)));
  assert.equal(paperIds.size,17);
  const practiceIds = lessons.flatMap(l => l.practice.map(task => task.id));
  assert.deepEqual(new Set(ids), new Set(['opening', ...lessonIds, ...paperIds.keys(), ...practiceIds]));
  for (const lesson of lessons) assert.ok(ids.includes(lesson.presentation.split('#')[1]), lesson.presentation);
  for (const s of exams) {
    const t = S7Papers[s.paper] || s.task;
    assert.ok(t.question && t.points.length && t.sample && t.marks);
    assert.ok(slides.slice(0,ids.indexOf(s.id)).some(prev=>prev.summary && prev.group===s.group));
    if (s.paper) assert.equal(paperIds.get(s.id),s.paper,s.id);
  }
  for (const s of summaries) assert.ok(lessonIds.has(s.id),s.id);
});

test('Both parts of E7D01 have licence objectives and a prior comparison of benefits', () => {
  const paper=section7DeckPapers.find(p=>p.id==='E7D01');
  assert.equal(paper.lesson,40);
  assert.deepEqual(paper.objectiveIds,['S7.05.A03','S7.05.A04']);
  const before=slides.slice(0,slides.findIndex(s=>s.paper===paper.id));
  for (const id of ['shareware','commercial','benefits-summary']) assert.ok(before.some(s=>s.id===id));
  assert.match(before.find(s=>s.id==='benefits-summary').visual,/Shareware.*Test suitability.*Commercial.*Support.*Fees/);
});

test('Tracking needs successive observations before choosing a camera', () => {
  const model=slides[ids.indexOf('tracking')];
  assert.ok(ids.indexOf('tracking') < ids.indexOf('application-summary'));
  assert.ok(ids.indexOf('application-summary') < ids.indexOf('tracking-transfer'));
  assert.match(model.draw(1,{direction:'east'}).html,/Can one position tell us/);
  assert.doesNotMatch(model.draw(2,{direction:'east'}).html,/The fox moves/);
  assert.match(model.draw(3,{direction:'east'}).html,/50, 80, 110.*start the next camera/s);
  assert.match(model.draw(3,{direction:'west'}).html,/50, 20, 5.*right camera idle/s);
  assert.match(slides[ids.indexOf('tracking-transfer')].task.sample,/matches that person/);
});

test('all 41 local question and mark scheme extracts match their manifests', () => {
  const images = new Set();
  for (const [key,paper] of Object.entries(S7Papers)) {
    for (const [side,files] of [['qp',paper.images],['ms',paper.markImages]]) {
      const list = sources[key][side].clips;
      assert.equal(files.length,list.length);
      list.forEach((clip,i)=>{
        assert.equal(files[i].src,'papers/'+clip.image);
        assert.equal(hash(join(copy,files[i].src)),clip.sha256);
        images.add(clip.image);
      });
    }
  }
  assert.equal(images.size,41);
});

test('original QP and MS identities', {skip:!existsSync(archive)}, () => {
  const originals = new Map();
  for (const paper of Object.values(sources)) for (const {file,sha256} of Object.values(paper)) {
    const [,season,year] = /9618_([sw])(\d\d)_/.exec(file);
    const folder = '20' + year + (season === 's' ? '-May-June' : '-Oct-Nov');
    if (!originals.has(file)) originals.set(file,hash(join(archive,folder,file)));
    assert.equal(originals.get(file),sha256,file);
  }
  assert.equal(originals.size,20);
});

test('amplitude envelopes come from the local 22050 Hz mono recordings', () => {
  for (const [word,expected] of Object.entries(sandbox.window.S7Waves)) {
    const buf=readFileSync(join(copy,'media/'+word+'.wav'));
    const format=buf.indexOf('fmt ')+8;
    assert.equal(buf.readUInt16LE(format+2),1);
    assert.equal(buf.readUInt32LE(format+4),22050);
    const start=buf.indexOf('data')+8, limit=start+buf.readUInt32LE(start-4);
    assert.ok(limit-start>20000);
    const actual=[];
    for(let i=start;i<limit;i+=240) {
      let peak=0;
      for(let j=i;j<Math.min(limit,i+240);j+=2)peak=Math.max(peak,Math.abs(buf.readInt16LE(j)));
      actual.push(peak/32768);
    }
    assert.equal(actual.length,expected.length);
    assert.ok(actual.every((v,i)=>Math.abs(v-expected[i])<=.000501));
  }
});

const runtime = process.env.AS9618_PLAYWRIGHT_MODULE;
const chrome = {skip:runtime ? false : 'Set AS9618_PLAYWRIGHT_MODULE to the local Playwright package.'};
let browser;
before(async()=>{ if (runtime) browser=await createRequire(import.meta.url)(runtime).chromium.launch({channel:'chrome',headless:true,chromiumSandbox:true}); });
after(async()=>{ await browser?.close(); rmSync(copy,{recursive:true,force:true}); });

async function open(viewport,run) {
  const context=await browser.newContext({viewport,offline:true,reducedMotion:'reduce',hasTouch:viewport.width===390});
  try {
    const page=await context.newPage();
    page.setDefaultTimeout(4500);
    const issues=[];
    page.on('pageerror',err=>issues.push(err.message));
    page.on('requestfailed',req=>{if(!req.failure().errorText.includes('ERR_ABORTED'))issues.push(req.url());});
    page.on('request',req=>{
      const u=req.url();
      if(u.startsWith('file:')) {
        if(relative(copy,fileURLToPath(u)).startsWith('..'))issues.push(u);
      } else if(!/^(data:|about:)/.test(u)) issues.push(u);
    });
    await page.goto(entry);
    await run(page);
    assert.deepEqual(issues,[]);
  } finally { await context.close(); }
}
async function go(page,id) {
  await page.goto(entry+'#'+id);
  await page.locator('#stage[data-slide="'+id+'"]').waitFor();
}
const click=(page,sel)=>page.locator(sel).click();
const press=(page,key='ArrowRight')=>page.keyboard.press(key);
async function check(page,id,frame=0,phase=null) {
  const state=await page.evaluate(()=>{
    const root=document.querySelector('#stage');
    const ids=[...document.querySelectorAll('[id]')].map(el=>el.id);
    // SVG text uses the coordinate system of its drawing, not an HTML scroll box.
    const wide=[document.documentElement,...root.querySelectorAll('*')].filter(el=>{
      if(el instanceof SVGTextElement && el.getClientRects().length) {
        const drawing=el.ownerSVGElement, box=el.getBoundingClientRect(), svg=drawing.getBoundingClientRect();
        // A close-up of the sign excludes the platform number and vice versa.
        if(drawing.matches('.rc-station')) {
          const x=drawing.viewBox.baseVal.x;
          if((x===197 && el.textContent==='4') || (x===31 && el.textContent==='Sortie')) return false;
        }
        return box.left<svg.left-2 || box.right>svg.right+2;
      }
      return el instanceof HTMLElement && el.clientWidth && el.scrollWidth>el.clientWidth+2;
    });
    return [root.dataset.slide,+root.dataset.frame,root.querySelector('article').getAttribute('data-phase-current'),
      Math.max(0,document.documentElement.scrollHeight-innerHeight-1),wide.map(el=>el.outerHTML.slice(0,80)),
      /[\u4e00-\u9fff]/.test(document.body.innerText),ids.length===new Set(ids).size];
  });
  assert.deepEqual(state,[id,frame,phase,0,[],false,true],id+' · '+frame+' · '+phase);
}
const steps = Object.fromEntries(slides.filter(s=>s.frames).map(s=>[s.id,s.frames.length-1]));
test('all 36 demonstrations render their complete sequence and have valid choice targets', () => {
  assert.equal(Object.keys(steps).length,36);
  assert.equal(slides.length+Object.values(steps).reduce((sum,n)=>sum+n,0),176);
  const clinic=read('media/reception.svg');
  assert.match(clinic,/>24<.*>Lee</s);
  assert.match(clinic,/>42<.*>Dev</s);
  for(const s of slides.filter(s=>s.draw)) {
    const seen=new Set();
    for(let n=0;n<s.frames.length;n++) {
      const html=s.draw(n,{}).html;
      const label=s.id+' · '+n;
      assert.ok(html && !seen.has(html),label);
      seen.add(html);
      for(const [button] of html.matchAll(/<button [^>]*>/g)) {
        const next=button.match(/data-go="([^"]+)"/)?.[1];
        if(next!==undefined) assert.ok(Number.isInteger(+next) && +next>=0 && +next<s.frames.length,label);
        const pick=button.match(/data-pick="([^"]+)"/)?.[1];
        if(!pick) continue;
        const value=button.match(/data-value="([^"]+)"/)?.[1];
        assert.ok(value,label);
        assert.ok(s.draw(Number(next??n),{[pick]:value}).html,label);
      }
    }
  }
});
const tableRows=page=>page.locator('.frame tbody tr').evaluateAll(rows=>rows.map(r=>[...r.cells].slice(1).map(c=>
  c.querySelector('.rc-letters')?.getAttribute('aria-label') ?? c.textContent.trim())));
const advance='#next', previous='#prev', reset='#reset';
const pick=(page,name,value)=>click(page,'#stage [data-pick="'+name+'"][data-value="'+value+'"]');

for (const viewport of [{width:1280,height:720},{width:390,height:844}]) {
  const tag=viewport.width+' · ';
  test(tag+'button and keyboard cover every slide and intermediate state without revealing answers',chrome,()=>open(viewport, async page=>{
    for (const mode of ['keyboard','button']) {
      await go(page,'opening');
      for (const s of slides) {
        for(let n=0;n<=(steps[s.id]||0);n++) {
          if(s.id!=='opening') await (mode==='keyboard'? press(page): click(page,'#next'));
          await check(page,s.id,n,s.task||s.paper?'0':null);
          if (s.task || s.paper) assert.equal(await page.locator('.sample,[data-phase="2"],.question-box h2').count(),0);
        }
      }
    }
    for (let i=slides.length-1;i>=0;i--) {
      const s=slides[i];
      for(let n=steps[s.id]||0;n>=0;n--) {
        await check(page,s.id,n,s.task||s.paper?'0':null);
        if(i) await press(page,'ArrowLeft');
      }
    }
  }));

  test(tag+'all papers and written checks require separate teacher actions, scans zoom and dismiss',chrome,()=>open(viewport,async page=>{
    for (const s of exams) {
      await go(page,s.id);
      const task=S7Papers[s.paper]||s.task;
      for(const phase of [0,1,2]) {
        await check(page,s.id,0,String(phase));
        if(s.paper && phase<2) {
          await click(page,'[data-original]');
          const files=phase===0 ? task.images : task.markImages;
          const images=page.locator('#source img');
          assert.equal(await images.count(),files.length);
          for(let i=0;i<files.length;i++) {
            assert.equal(await images.nth(i).getAttribute('src'),files[i].src);
            await images.nth(i).evaluate(el=>el.decode());
          }
          await click(page,'#sheet-zoom');
          assert.ok(await images.first().evaluate(el=>el.clientWidth>innerWidth));
          await press(page);
          await click(page,'#sheet-zoom');
          await press(page,'Escape');
          await page.locator('#source').waitFor({state:'hidden'});
          await check(page,s.id,0,String(phase));
        }
        if(phase===0) await click(page,'[data-phase="1"]');
        if(phase===1) {
          assert.equal(await page.locator('.question-box li').count(),task.points.length);
          assert.equal(await page.locator('.sample').count(),0);
          await click(page,'[data-phase="2"]');
        }
      }
      assert.equal(await page.locator('.sample').textContent(),task.sample);
      await click(page,'[data-phase="1"]');
      await click(page,'[data-phase="0"]');
      await check(page,s.id,0,'0');
      await click(page,'[data-phase="1"]');
      await click(page,'[data-phase="2"]');
      await press(page,'ArrowLeft');
      await press(page);
      await check(page,s.id,0,'0');
    }
  }));

  test(tag+'direct summaries, navigation history, optional topics and every expanded check',chrome,()=>open(viewport,async page=>{
    for(const s of summaries) {
      await click(page,'#contents');
      await click(page,'#summary-filter');
      const links=page.locator('#outline-list a:visible');
      assert.equal(await links.count(),summaries.length);
      await click(page,'#outline-list a[href="#'+s.id+'"]');
      await check(page,s.id);
      assert.equal(await page.locator('h1').innerText(),s.title);
    }
    await page.goBack();
    await page.locator('[data-slide="'+summaries.at(-2).id+'"]').waitFor();
    await page.goForward();
    await page.locator('[data-slide="'+summaries.at(-1).id+'"]').waitFor();
    await click(page,'#contents');
    await click(page,'#outline [data-book="reading"]');
    const frame=page.frameLocator('#reader-page');
    const topics=frame.locator('main > details');
    await topics.first().waitFor();
    assert.equal(await topics.count(),9);
    const names=await topics.evaluateAll(items=>items.map(el=>el.id));
    for (let i=0;i<9;i++) {
      const topic=topics.nth(i);
      await topic.locator(':scope > summary').click();
      assert.equal(await topic.locator('details[open]').count(),0);
      await topic.locator('section > details > summary').click();
      await topic.locator('details details > summary').click();
      assert.equal(await topic.locator('details[open]').count(),2);
      assert.ok(await topic.evaluate(el=>el.ownerDocument.documentElement.scrollWidth<=el.ownerDocument.documentElement.clientWidth+1),names[i]);
      await topic.locator(':scope > summary').click();
      await topic.locator('details[open]').first().waitFor({state:'detached'});
    }
    await click(page,'#reader .close');
    await press(page,'Escape');
    await check(page,summaries.at(-1).id);
    await go(page,'training');
    await click(page,'#stage a[href="reading/index.html"]');
    await frame.locator('main > details').first().waitFor();
    await click(page,'#reader .close');
    await check(page,'training');
    await click(page,'#contents');
    await click(page,'#outline [data-book="checks"]');
    await frame.locator('#lesson-038').waitFor();
    assert.equal(await frame.locator('main section').count(),4);
    await click(page,'#reader .close');
    await check(page,'training');
    await click(page,'#contents');
    await page.locator('#find-page').fill('record-error');
    await page.locator('#find-page').press('Enter');
    await check(page,'record-error');
    for (const id of names) {
      await page.goto(new URL('reading/index.html#'+id,entry).href);
      await page.locator('#'+id+'[open]').waitFor();
    }
    await click(page,'#return');
    await page.locator('[data-slide="ai"]').waitFor();
  }));

  test(tag+'inputs, comparison values, reverse steps, resets and return from adjacent slides',chrome,()=>open(viewport,async page=>{
    const frame=page.locator('#stage .frame');
    const texts=selector=>frame.locator(selector).allTextContents();
    async function trace(id,inputs,expected) {
      await go(page,id);
      await click(page,reset);
      const initial=await frame.innerHTML();
      for(const [name,value] of Object.entries(inputs)) {
        await pick(page,name,value);
        await check(page,id);
        assert.equal(await frame.locator('[data-pick="'+name+'"][aria-pressed="true"]').getAttribute('data-value'),value);
      }
      const frames=[];
      for(let n=0;n<=steps[id];n++) {
        if(n) await click(page,advance);
        await check(page,id,n);
        await expected(await tableRows(page),n);
        frames.push(await frame.innerHTML());
        assert.equal(await page.locator('#step').innerText(),(n+1)+' / '+(steps[id]+1));
        assert.equal(await page.locator(previous).getAttribute('aria-label'),n?'Previous step':'Previous slide');
      }
      await press(page);
      assert.equal(await page.locator('#stage').getAttribute('data-slide'),ids[ids.indexOf(id)+1]);
      await press(page,'ArrowLeft');
      for(let n=steps[id];n>=0;n--) {
        await check(page,id,n);
        assert.equal(await frame.innerHTML(),frames[n],id+' · reverse '+n);
        if(n) await click(page,previous);
      }
      await click(page,advance);
      await click(page,reset);
      await check(page,id);
      assert.equal(await frame.innerHTML(),initial,id+' · reset');
    }
    const masked=(rows,n)=>rows.map((row,i)=>i<n?row:row.map(()=>'—'));
    await trace('professional-duties',{},async(_,n)=>{
      const labels=['Competence.','Confidentiality.','Conflict of interest.','Accountability.'];
      assert.deepEqual(await texts('.line strong'),n%2?[labels[(n-1)/2]]:[]);
    });
    await trace('free-software',{},async(_,n)=>assert.deepEqual(await texts('.own-right b'),
      n?['0 · Run','1 · Study and change','2 · Redistribute','3 · Share changes']:[]));
    await trace('training',{},async(_,n)=>assert.deepEqual(await texts('.rc-digits strong'),
      ['Label 7',n?'Label 7':'Label hidden',n===2?'Guess 7':'No label']));
    await trace('record-error',{},(rows,n)=>assert.deepEqual(rows,!n?[]:masked([
      ['42 selected, 24 shown','42 selected, 24 shown'],['Fail · Ben credited','Pass · fault omitted'],
      ['Old system stays in use','New version goes live'],['Dev sees 42 · Dev','Dev sees 24 · Lee']],n+1)));
    for(const grant of ['single','club']) await trace('copyright',{grant},async(_,n)=>{
      const text=await frame.innerText();
      assert.match(text,/£40/);
      assert.equal(text.includes(grant==='club'?'Permitted for members':'Outside the permission granted'),n>=1);
      assert.equal(text.includes(grant==='club'?'Limit distribution to members':'Ask Mina for wider permission'),n===2);
    });
    await trace('shareware',{},async(_,n)=>{
      assert.match(await frame.locator('.windowbar').innerText(),[/Day 30 · £0/,/Day 31 · £0/,/Day 31 · £25/][n]);
      await pick(page,'tool'+n,'edit');
      assert.match(await frame.locator('.own-status').innerText(),n===1?/Editing locked/:/Edit available/);
      await pick(page,'tool'+n,'export');
      assert.match(await frame.locator('.own-status').innerText(),n===2?/Export available/:/Export locked/);
    });
    await go(page,'source');
    await pick(page,'file','1');
    assert.match(await frame.locator('.own-code').innerText(),/15:30/);
    await pick(page,'file','2');
    assert.match(await frame.innerText(),/keep the copyright notice/i);
    await click(page,advance);
    for(const [build,time] of [['old','15:30'],['new','16:00']]) {
      await pick(page,'build',build);
      assert.deepEqual(await texts('.own-bell strong'),[time]);
      assert.deepEqual(await texts('.own-code mark'),['"'+time+'"']);
    }
    for(const support of ['yes','no']) await trace('offers',{support},(rows,n)=>{
      assert.equal(rows.length,4);
      for(const [i,row] of rows.entries()) assert.deepEqual(row,[
        ['£0/yr','£400/yr','£300/yr','30 days'][i],n>=1?(i<2?'Both':'Neither'):'—',
        n>=2?(i===1||i===2?'Yes':'No'):'—',n>=3?(i===1||(!i && support==='no')?'Fits':'Fails'):'—']);
    });
    for(const capture of ['blur','clear']) for(const check of ['no','yes']) {
      const raw=capture==='blur'?'Sorte':'Sortie',word=check==='yes'?'Sortie':raw;
      const output=word==='Sortie'?'Exit':'Type';
      for(const view of ['word','wall']) await trace('translation',{capture,check,view},(rows,n)=>assert.deepEqual(rows,masked([
        ['Sortie',raw],['Sortie',word+(check==='yes'?' ✓':'')],
        ['Sortie · way out',word==='Sortie'?'Sortie · way out':'Sorte · kind'],['Exit',output],['Exit',output]],n)));
    }
    await trace('speech',{},async(_,n)=>{
      assert.deepEqual(await texts('[data-audio="command"] span'),['Listen']);
      assert.deepEqual(await texts('.rc-score'),n?['show90%','slow10%','map80%','mat20%']:[]);
      assert.deepEqual(await texts('.rc-quote'),n>=2?['“show map”']:[]);
      assert.deepEqual((await texts('.rc-plan')).map(label=>label.replace(/\s/g,'')),n===3?['P4KioskExit']:[]);
    });
    for(const [sample,a,ta,b,tb] of [['uneven',90,90,5,10],['balanced',10,10,5,10],['improved',90,90,9,10],['same',19,20,76,80]]) {
      await trace('fairness',{sample},async(_,n)=>{
        if(!n) {
          assert.deepEqual(await texts('.imp-dotline span'),[a+' / '+ta,b+' / '+tb]);
          assert.deepEqual(await frame.locator('.imp-dots').evaluateAll(groups=>groups.map(group=>
            [group.children.length,group.querySelectorAll('.imp-miss').length])),[[ta,ta-a],[tb,tb-b]]);
        }
        const rates=[[a,ta],[b,tb],[a+b,ta+tb]].slice(0,n===0?0:n+1);
        assert.deepEqual(await texts('.imp-rate strong'),rates.map(([correct,total])=>100*correct/total+'%'));
        if(n===2) assert.match(await frame.innerText(),new RegExp('Overall · '+(a+b)+' / '+(ta+tb)+' correct'));
      });
    }
    const num=v=>v.toLocaleString('en-GB');
    for (const [plan,per] of [['planned',1100],['lowerFee',900],['highReview',1550]]) for(const m of [1,6,12]) {
      await trace('costs',{plan,months:String(m)},async(_,n)=>{
        const months=n>=2?m:1;
        assert.deepEqual(await texts('.imp-totals b'),['£'+num(1200*months),n?'£'+num(per*months+(n===3?600:0)):'?']);
        if(n<2) {
          const bill=await texts('.imp-bill dd');
          assert.equal(bill.length,4);
          assert.equal(bill.reduce((sum,item)=>sum+Number(item.replace(/[£,]/g,'')),0),per);
          assert.match(await frame.innerText(),/£600 for set-up, once/);
        } else if(n===2) assert.match(await frame.innerText(),/no set-up charge/);
        else assert.match(await frame.innerText(),/\+ £600/);
      });
    }
    for (const [load,use] of [['efficient',11160],['intensive',12360]]) for(const [life,m,allocation] of [['long',60,240],['short',12,1200]]) {
      await trace('energy',{load,life},async(_,n)=>{
        assert.deepEqual(await texts('.imp-load b'),n?['12,000 kWh',num(use+(n===3?allocation:0))+' kWh']:['1,000 kWh','? kWh']);
        const text=await frame.innerText();
        assert.equal(text.includes('Manufacture '+num(allocation)),n>=2);
        if(n===2) assert.ok(text.includes('1,200 × 12 ÷ '+m+' = '+num(allocation)));
        if(n===3) assert.ok(text.includes(num(use)+' + '+num(allocation)+' = '+num(use+allocation)));
      });
    }
    for(const [sample,a,b] of [['new',19,2],['slant',6,15]]) {
      await go(page,'ai');
      await pick(page,'sample',sample);
      await press(page);
      assert.deepEqual(await frame.locator('.rc-pixels').evaluateAll(gs=>gs.map(g=>
        [g.querySelectorAll('i').length,g.querySelectorAll('.rc-diff').length])),[[35,0],[35,a],[35,b]]);
    }
  }));

  test(tag+'real image state, audio playback, stop, changing input and leaving the slide',chrome,()=>open(viewport,async page=>{
    await page.addInitScript(()=>{
      window.played=[];
      window.Audio=class extends Audio { constructor(src){super(src); window.played.push(this);} };
    });
    await page.goto(entry+'#translation');
    await page.reload();
    const photo=page.locator('.rc-ocr thead th:last-child svg');
    // Independent element captures can rasterise fractional SVG edges differently.
    // The centred scene can move when the explanation changes height.
    // Sample its current bounds in the whole screen, including the blurred lettering.
    async function imageBytes() {
      const bounds=await photo.boundingBox();
      assert.ok(bounds?.width>0 && bounds?.height>0);
      const png=await page.screenshot({fullPage:true});
      const rgba=await page.evaluate(async({image,box})=>{
        const raw=Uint8Array.from(atob(image),c=>c.charCodeAt(0));
        const bitmap=await createImageBitmap(new Blob([raw],{type:'image/png'}));
        const canvas=new OffscreenCanvas(bitmap.width,bitmap.height);
        const ctx=canvas.getContext('2d');
        ctx.drawImage(bitmap,0,0);
        const pixels=ctx.getImageData(Math.ceil(box.x),Math.ceil(box.y),Math.floor(box.width)-1,Math.floor(box.height)-1);
        return Array.from(pixels.data);
      },{image:png.toString('base64'),box:bounds});
      return Buffer.from(rgba);
    }
    const first=await imageBytes();
    for(let i=0;i<5;i++)await press(page);
    const blurred=await imageBytes();
    const play=async word=>{
      await click(page,'[data-audio="'+word+'"]');
      await page.waitForFunction(w=>{
        const clip=window.played.at(-1);
        return clip?.src.endsWith(w+'.wav') && clip.currentTime>0 && !clip.paused;
      },word);
    };
    const silent=async()=>assert.equal(await page.evaluate(()=>window.played.every(el=>el.paused)),true);
    await play('exit');
    await click(page,'[data-audio="exit"]');
    await silent();
    await play('type');
    await pick(page,'check','yes');
    await silent();
    await check(page,'translation');
    assert.ok(first.equals(await imageBytes()));
    for(let i=0;i<5;i++)await press(page);
    assert.ok(blurred.equals(await imageBytes()));
    assert.deepEqual((await tableRows(page))[4],['Exit','Exit']);
    await pick(page,'capture','clear');
    assert.ok(!first.equals(await imageBytes()));
    await click(page,reset);
    assert.ok(first.equals(await imageBytes()));
    await go(page,'speech');
    await play('command');
    await press(page);
    await silent();
    await play('command');
    await press(page,'ArrowLeft');
    await press(page,'ArrowLeft');
    await silent();
    await go(page,'professional-ethics');
    await play('notice');
    await click(page,'#contents');
    await silent();
    await press(page,'Escape');
    await play('notice');
    await pick(page,'report','both');
    await silent();
  }));
}
