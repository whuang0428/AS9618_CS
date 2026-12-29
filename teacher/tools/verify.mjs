// AS9618_PLAYWRIGHT_MODULE=/path/to/playwright node teacher/tools/verify.mjs [unpacked-root] [--paper1-only]
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {existsSync,mkdtempSync,readFileSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve,join} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)(process.env.AS9618_PLAYWRIGHT_MODULE||'playwright');
const unpacked=process.argv.slice(2).find(arg=>arg!=='--paper1-only');
const root=unpacked?pathToFileURL(resolve(unpacked)+'/'):new URL('../../',import.meta.url);
const source=new URL('teacher/index.html',root);
const tmp=mkdtempSync(join(tmpdir(),'as9618-qa-'));
console.log(tmp);
const failures=[];
const links=new Set();
const browser=await chromium.launch({channel:'chrome',headless:true,chromiumSandbox:true});
try {
  const context=await browser.newContext({offline:true,viewport:{width:1280,height:720}});
  const page=await context.newPage();
  page.setDefaultTimeout(5000);
  page.on('pageerror',e=>failures.push(String(e)));
  page.on('requestfailed',r=>failures.push(r.url()));
  page.on('request',r=>{if(/^https?:/.test(r.url()))failures.push(r.url())});
  await page.goto(unpacked?new URL('index.html',root).href:source.href);
  await page.waitForSelector('.lesson-row');
  assert.equal(await page.locator('.lesson-row').count(),48);
  const go=async hash=>{
    await page.evaluate(async hash=>{
      if(location.hash===hash)return;
      await new Promise(resolve=>{
        window.addEventListener('hashchange',resolve,{once:true});
        location.hash=hash;
      });
    },hash);
  };
  const inspect=async()=>{
    const [extra,urls,errors]=await page.evaluate(()=>{
      const a=[...document.links].map(a=>a.href);
      const sel='main .question, main .record, main .compact, .test details, .slide-note, .note-steps';
      document.querySelectorAll(sel).forEach(e=>e.open=true);
      return [document.documentElement.scrollWidth-innerWidth,a,document.body.innerText.match(/\bundefined\b|NaN 分/g)];
    });
    if(extra>1||errors)failures.push([page.url(),extra,errors]);
    urls.forEach(url=>links.add(url));
  };
  const shot=async name=>page.screenshot({path:join(tmp,name+'.png')});
  for(const width of [1280,390]) {
    await page.setViewportSize({width,height:width===1280?720:844});
    await go('#home');
    await shot('home'+width);
    await inspect();
    for(const k of ['047','SQL','二进制','E028','第8章','沿博物馆终端的一次访问']) {
      await page.fill('#query',k);
      assert.ok(await page.locator('.lesson-row').count(),k);
    }
    for(let s=1;s<=9;s++){
      await go('#chapter/'+s);
      await inspect();
    }
    for(let l=1;l<=48;l++){
      await go('#lesson/'+l);
      const correct=await page.evaluate(l=>{
        const expected=guide.lessons[l].segments.flatMap(seg=>seg.notes).filter(e=>Array.isArray(e.note));
        const rows=[...document.querySelectorAll('main .slide-note')];
        return rows.length===expected.length&&rows.every((el,i)=>{
          const {page,note}=expected[i];
          const fields=[...el.querySelectorAll('.note-topic, dd')].map(field=>field.textContent);
          return !el.open&&el.dataset.note===page.id&&el.nextElementSibling.getAttribute('href')===page.href
            &&JSON.stringify(fields)===JSON.stringify(note);
        });
      },l);
      assert.ok(correct,'Chinese text, order or slide links in lesson '+l);
      if(l===23||l===48){
        const first=page.locator('.slide-note').first();
        const summary=first.locator('summary').first();
        await summary.click();
        assert.ok(await first.locator('.note-body').isVisible());
        assert.equal(await page.locator('.slide-note[open]').count(),1);
        await shot('notes-'+l+'-'+width);
        await summary.click();
        assert.ok(await first.locator('.note-body').isHidden());
      }
      if(l===47)await shot('sql'+width);
      await inspect();
    }
    for(const name of ['REVIEW','retirement','media']){
      await go('#report/'+name);
      assert.ok(await page.locator('.report table').count());
      await inspect();
    }
    for(const name of ['goals','audit','retire']){
      await go('#'+name);
      await inspect();
      if(name==='retire'){
        await page.selectOption('#group','可直接删除');
        await page.locator('button[data-move="1"]').first().click();
        assert.match(await page.locator('.counts').first().innerText(),/51–100/);
      }else if(name==='goals'){
        await page.selectOption('#kind','check');
        assert.equal(await page.locator('.record').count(),45);
      }else{
        await page.selectOption('#severity','P0');
        assert.equal(await page.locator('.record').count(),3);
        await page.fill('#query','126');
        assert.equal(await page.locator('.record').count(),1);
      }
      await inspect();
    }
    await go('#marking');
    assert.match(await page.locator('.counts').first().innerText(),/共 916 项/);
    await inspect();
    await page.selectOption('#usage','yes');
    assert.match(await page.locator('.counts').first().innerText(),/共 260 项/);
    await page.selectOption('#usage','');
    await page.fill('#query','type check');
    assert.ok(await page.locator('.record a[href$="#type-check"]').count()>=2);
    assert.match(await page.locator('.record summary').first().innerText(),/type check.*alphanumeric/i);
    await inspect();
    await page.selectOption('#paper','2');
    await page.fill('#query','21/S/25 Q1(b)');
    assert.equal(await page.locator('.record').count(),1);
    assert.equal(await page.locator('.record a[href$="#s9-u11"]').count(),1);
    assert.equal(await page.locator('.record a[href*="paper2/index.html#marking/"]').count(),1);
    await inspect();
    await go('#audit/8/combine-trace');
    assert.ok(await page.locator('#spot[open]').isVisible());
    await shot('audit'+width);
    await page.locator('#spot .actions a').nth(1).click();
    await page.waitForSelector('.read .segment');
    assert.match(page.url(),/#lesson\/47\//);
    await go('#lesson/16');
    assert.ok(await page.locator('a[href$="#3d-printer"]').count());
    console.log('Offline layouts and navigation',width);
  }
  const catalog=await page.evaluate(()=>[...guide.pages.flatMap(p=>[p.href,...(p.question?.images.flat()||[]).map(f=>'../web/course-v3/section-'+p.s+'/'+f)]),...guide.review.map(q=>'../web/course-v3/lesson-048/index.html#'+q.anchor)]);
  for(const href of catalog)links.add(new URL(href,source).href);
  const anchors=await page.evaluate(()=>[...new Set(teacherMarking.marking.flatMap(m=>m.anchors))]
    .map(id=>teacherMarking.teaching[id].href));
  for(const href of anchors)links.add(new URL(href,source).href);
  const valid=await page.evaluate(()=>guide.pages.map(p=>p.s+'/'+p.id));
  let external=0;
  for(const url of links){
    const target=new URL(url);
    if(target.protocol==='https:'){
      assert.ok(['www.cambridgeinternational.org','commons.wikimedia.org','creativecommons.org'].includes(target.host));
      external++;
      continue;
    }
    const file=fileURLToPath(target);
    if(!existsSync(file))failures.push(url);
    const s=file.match(/section-([1-8])\/index.html$/);
    if(s&&target.hash)assert.ok(valid.includes(s[1]+'/'+target.hash.slice(1)),url);
    if((/(?:lesson-\d+|section-(?:9|1[012]))\/index\.html$/.test(file)||file.endsWith('/checks.html'))&&target.hash)assert.ok(readFileSync(file,'utf8').includes('id="'+target.hash.slice(1)+'"'),url);
  }
  console.log(links.size-external,'distinct local links checked,',external,'web citations not fetched');
  const slides=await page.evaluate(()=>guide.pages.map(p=>[p.s,p.href,p.title]));
  const deck=await context.newPage();
  deck.on('pageerror',e=>failures.push(e.message));
  deck.on('request',r=>{if(/^https?:/.test(r.url()))failures.push(r.url())});
  for(let s=1;s<=8;s++){
    const group=slides.filter(row=>row[0]===s);
    // Start in the middle, then visit every other bookmark out of reading order.
    await deck.goto(new URL(group.at(-1)[1],source).href);
    await deck.waitForSelector('#stage h1');
    await deck.evaluate(async rows=>{
      for(const [,href,title] of rows.reverse()){
        const hash='#'+href.split('#')[1];
        if(hash!==location.hash)await new Promise(resolve=>{
          window.addEventListener('hashchange',resolve,{once:true});
          location.hash=hash;
        });
        const norm=t=>t.replace(/\s+/g,' ').trim();
        const actual=document.querySelector('#stage h1').innerText;
        if(norm(actual)!==norm(title))throw Error(href+' opened '+actual+' instead of '+title);
      }
    },group);
  }
  await deck.close();
  console.log(slides.length,'English bookmark titles confirmed');
  await page.setViewportSize({width:1280,height:720});
  await page.evaluate(()=>window.print=()=>{});
  await page.emulateMedia({media:'print'});
  const print=async(type,index,label,extra=false,notes=false)=>{
    const size=await page.evaluate(({type,index,extra,notes})=>{
      document.querySelector('#print-questions').checked=extra;
      document.querySelector('#print-notes').checked=notes;
      const button=document.querySelectorAll('[data-print="'+type+'"]')[index];
      const key=Number(button.dataset.key);
      const scope=type==='part'?[guide.segments[key]]:type==='lesson'?guide.lessons[key].segments:guide.segments.filter(seg=>seg.s===key);
      const expected=notes?scope.flatMap(seg=>seg.notes.filter(e=>Array.isArray(e.note))):[];
      if(scope[0].l===48)expected.sort((a,b)=>Number(!!a.page.summary)-Number(!!b.page.summary));
      const questions=extra&&scope.some(seg=>seg.questions.length||guide.goals.some(g=>g.check&&g.teaching.at(-1).seg===seg));
      button.click();
      const sheets=document.querySelector('#sheets');
      const sections=[...sheets.querySelectorAll('.core')];
      const printed=[...sheets.querySelectorAll('.printed-note')];
      if(sections.length!==scope.length||printed.length!==expected.length||printed.some((el,i)=>
        el.dataset.note!==expected[i].page.id||!expected[i].note.every(t=>el.textContent.includes(t))))throw Error('Incorrect print scope');
      if(!!sheets.querySelector('.appendix:not(.note-appendix)')!==questions)throw Error('Incorrect question appendix');
      const max=Math.max(...sections.map(el=>el.getBoundingClientRect().height));
      return [sections.length,Math.round(max),sheets.scrollWidth>sheets.clientWidth+1,printed.length,questions];
    },{type,index,extra,notes});
    const pdf=await page.pdf({path:join(tmp,label+'.pdf'),preferCSSPageSize:true,printBackground:false});
    const pages=(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length;
    console.log(label,'segments',size[0],'notes',size[3],'pages',pages);
    const appended=size[3]>0||size[4];
    if(!size[0]||size[2]||(appended?pages<=size[0]:pages!==size[0]))failures.push([label,pages,size]);
    await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
    assert.equal(await page.locator('#sheets > *').count(),0);
  };
  await go('#lesson/47');
  for(const [type,index] of [['part',4],['lesson',0]]){
    await print(type,index,type);
    await print(type,index,type+'-questions',true);
    await print(type,index,type+'-notes',false,true);
    await print(type,index,type+'-both',true,true);
  }
  await go('#lesson/23');
  await print('part',0,'no-questions',true,true);
  await go('#lesson/48');
  await print('part',3,'review-unit',false,true);
  await print('lesson',0,'review',true);
  await print('lesson',0,'review-both',true,true);
  for(let s=1;s<=9;s++) {
    await go('#chapter/'+s);
    await print('chapter',0,'chapter-'+s);
    await print('chapter',0,'with-notes-'+s,false,true);
    if(s===4)await print('chapter',0,'chapter-both',true,true);
    if(s!==9)await print('chapter',0,'with-questions-'+s,true);
  }
  assert.deepEqual(failures,[]);
}finally{await browser.close()}
if(!process.argv.includes('--paper1-only'))execFileSync(process.execPath,[fileURLToPath(new URL('../../paper2/teacher/verify.mjs',import.meta.url)),
  '--formal',fileURLToPath(root),join(tmp,'paper2')],{stdio:'inherit'});

