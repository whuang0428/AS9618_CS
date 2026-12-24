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
  assert.match(model.draw(1,{direction:'east'}).note,/insufficient/);
  assert.match(model.draw(3,{direction:'east'}).note,/Activate the next camera/);
  assert.match(model.draw(3,{direction:'west'}).note,/idle/);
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
before(async()=>{ if (runtime) browser=await createRequire(import.meta.url)(runtime).chromium.launch({channel:'chrome'}); });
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
    const wide=[document.documentElement,...root.querySelectorAll('*')].filter(el=>el.clientWidth && el.scrollWidth>el.clientWidth+2);
    return [root.dataset.slide,+root.dataset.frame,root.querySelector('article').getAttribute('data-phase-current'),
      Math.max(0,document.documentElement.scrollHeight-innerHeight-1),wide.map(el=>el.outerHTML.slice(0,80)),
      /[\u4e00-\u9fff]/.test(document.body.innerText),ids.length===new Set(ids).size];
  });
  assert.deepEqual(state,[id,frame,phase,0,[],false,true],id+' · '+frame+' · '+phase);
}
const steps={
  'professional-duties':4, 'free-software':1, training:2, faces:2, tracking:3,
  'professional-ethics':2,'membership-example':2,'record-error':3,judgement:2,copyright:2,
  'rights-example':2,shareware:2,offers:3,'licence-example':2,ai:2,translation:5,speech:3,fairness:2,
  'application-example':2,costs:3,'profit-example':2,energy:3,'energy-example':2
};
const tableRows=page=>page.locator('.frame tbody tr').evaluateAll(rows=>rows.map(r=>[...r.cells].slice(1).map(c=>c.textContent.trim())));
const advance='[data-action="advance"]', previous='[data-action="previous"]', reset='[data-action="reset"]';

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
    await click(page,'#outline .course-links a[href="reading/index.html"]');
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
    await click(page,'.reading');
    await frame.locator('main > details').first().waitFor();
    await click(page,'#reader .close');
    await check(page,'training');
    for (const id of names) {
      await page.goto(new URL('reading/index.html#'+id,entry).href);
      await page.locator('#'+id+'[open]').waitFor();
    }
    await click(page,'#return');
    await page.locator('[data-slide="ai"]').waitFor();
  }));

  test(tag+'inputs, comparison values, reverse steps, resets and return from adjacent slides',chrome,()=>open(viewport,async page=>{
    async function trace(id,inputs,expected) {
      await go(page,id);
      await click(page,reset);
      const initial=await page.locator('select').evaluateAll(list=>list.map(s=>s.value));
      for(const [name,value] of Object.entries(inputs)) {
        await page.locator('[name="'+name+'"]').selectOption(value);
        await check(page,id);
      }
      const frames=[];
      for(let n=0;n<=steps[id];n++) {
        if(n) await click(page,advance);
        await check(page,id,n);
        frames.push(await tableRows(page));
        expected(frames[n],n);
        assert.equal(await page.locator(advance).isDisabled(),n===steps[id]);
      }
      await press(page);
      await press(page,'ArrowLeft');
      for(let n=steps[id];n>=0;n--) {
        await check(page,id,n);
        assert.deepEqual(await tableRows(page),frames[n]);
        if(n) await click(page,previous);
      }
      assert.equal(await page.locator(previous).isDisabled(),true);
      await click(page,advance);
      await click(page,reset);
      await check(page,id);
      assert.deepEqual(await page.locator('select').evaluateAll(list=>list.map(s=>s.value)),initial);
    }
    const masked=(rows,n)=>rows.map((row,i)=>i<n?row:row.map(()=>'—'));
    await trace('professional-duties',{},(rows,n)=>{
      assert.deepEqual(rows.map(row=>row[0].split('.')[0]),n?['Competence','Confidentiality','Conflict of interest','Accountability'].map((label,i)=>i<n?label:'—'):[]);
    });
    await trace('free-software',{},(rows,n)=>assert.deepEqual(rows.map(row=>row[0]),n?['0 · Run','1 · Study and change','2 · Redistribute','3 · Share changes']:Array(4).fill('—')));
    await trace('training',{},(rows,n)=>assert.deepEqual(rows.map(row=>row[0]!=='—'),[true,n>=1,n>=2]));
    await go(page,'record-error');
    assert.deepEqual(await page.locator('.visit-test strong').allTextContents(),['42 · Dev','24 · Lee']);
    await trace('record-error',{},(rows,n)=>assert.deepEqual(rows.slice(1),!n?[]:masked([
      ['Fail · Ben credited','Pass · report omitted'],['Old system stays in use','New version goes live'],
      ['42 sees record 42','42 sees record 24']],n)));
    for(const grant of ['single','club']) await trace('copyright',{grant},(rows,n)=>{
      assert.match(rows[1][0],/£40/);
      assert.deepEqual(rows.slice(3),masked(grant==='club'?[['Permitted for members'],['Limit distribution to members.']]:
        [['Outside the permission granted'],['Ask Mina for wider permission first.']],n));
    });
    await trace('shareware',{},(rows,n)=>assert.deepEqual(rows,[
      ['£0',n?'£0':'—',n===2?'£25':'—'],['Available',n?'Locked':'—',n===2?'Available':'—'],
      ['Locked',n?'Locked':'—',n===2?'Available':'—']]));
    for(const support of ['yes','no']) await trace('offers',{support},(rows,n)=>{
      for(const [i,row] of rows.entries()) assert.deepEqual(row,[
        ['£0/yr','£400/yr','£300/yr','30 days'][i],n>=1?(i<2?'Both':'Neither'):'—',
        n>=2?(i===1||i===2?'Yes':'No'):'—',n>=3?(i===1||(!i && support==='no')?'Fits':'Fails'):'—']);
    });
    for(const capture of ['blur','clear']) for(const check of ['no','yes']) {
      const raw=capture==='blur'?'Sorte':'Sortie',word=check==='yes'?'Sortie':raw;
      const output=word==='Sortie'?'Exit':'Type';
      for(const view of ['word','wall']) await trace('translation',{capture,check,view},(rows,n)=>assert.deepEqual(rows,masked([
        ['Sortie',raw],['Sortie',word+' · '+(check==='yes'?'verified':'unchecked')],
        ['Sortie · way out',word==='Sortie'?'Sortie · way out':'Sorte · kind'],['Exit',output],['Exit',output]],n)));
    }
    await trace('speech',{},(rows,n)=>{
      assert.equal(rows[0][0],'Listen');
      assert.match(rows[1][0],n?/show · 90%.*map · 80%/:/^—$/);
      assert.equal(rows[2][0],n>=2?'show map':'—');
      assert.equal(rows[3][0],n===3?'P4KioskExit':'—');
    });
    for(const [sample,a,b,total,rate] of [['uneven',90,5,100,95],['balanced',10,5,20,75],['improved',90,9,100,99]]) {
      await trace('fairness',{sample},(rows,n)=>assert.deepEqual(rows,[
        [a+' / '+a,n?'100%':'—'],[b+' / 10',n?10*b+'%':'—'],n===2?[(a+b)+' / '+total,rate+'%']:['—','—']]));
    }
    const num=v=>v.toLocaleString('en-GB');
    for (const [plan,per] of [['planned',1100],['lowerFee',900],['highReview',1550]]) for(const m of [1,6,12]) {
      await trace('costs',{plan,months:String(m)},(rows,n)=>{
        assert.deepEqual([rows[1],rows[2],rows[4]],masked([
          ['1,200',num(per)],[num(1200*m),num(per*m)],[num(1200*m),num(per*m+600)]],n));
        assert.deepEqual(rows[3],['0','600']);
      });
    }
    for (const [load,use] of [['efficient',11160],['intensive',12360]]) for(const [life,m,allocation] of [['long',60,240],['short',12,1200]]) {
      await trace('energy',{load,life},(rows,n)=>{
        assert.deepEqual(rows[1],n?['12,000',num(use)]:['—','—']);
        assert.deepEqual(rows[2],['0 extra',n>=2?'1,200 × 12 ÷ '+m+' = '+num(allocation):'—']);
        assert.deepEqual(rows[3],n===3?['12,000',num(use+allocation)]:['—','—']);
      });
    }
    await go(page,'ai');
    await press(page);
    assert.deepEqual(await page.locator('.glyph').evaluateAll(gs=>gs.map(g=>[g.querySelectorAll('i').length,g.querySelectorAll('.diff').length])),[[35,0],[35,19],[35,2]]);
  }));

  test(tag+'real image state, audio playback, stop, changing input and leaving the slide',chrome,()=>open(viewport,async page=>{
    await page.addInitScript(()=>{
      window.played=[];
      window.Audio=class extends Audio { constructor(src){super(src); window.played.push(this);} };
    });
    await page.goto(entry+'#translation');
    await page.reload();
    const photo=page.locator('.reader-scene thead th:last-child svg');
    // Independent element captures can rasterise fractional SVG edges differently.
    // Sample the same area of the whole screen, including the blurred lettering.
    const bounds=await photo.boundingBox();
    async function imageBytes() {
      assert.deepEqual(await photo.boundingBox(),bounds);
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
    await page.locator('[name="check"]').selectOption('yes');
    await silent();
    await check(page,'translation');
    assert.ok(first.equals(await imageBytes()));
    for(let i=0;i<5;i++)await press(page);
    assert.ok(blurred.equals(await imageBytes()));
    assert.deepEqual((await tableRows(page))[4],['Exit','Exit']);
    await page.locator('[name="capture"]').selectOption('clear');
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
  }));
}
