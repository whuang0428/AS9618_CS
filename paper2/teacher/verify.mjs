import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve,join} from 'node:path';
import {tmpdir} from 'node:os';
import {mkdir,mkdtemp,readFile,writeFile} from 'node:fs/promises';
const {chromium}=createRequire(import.meta.url)(process.env.AS9618_PLAYWRIGHT_MODULE||'playwright');
const formal=process.argv[2]==='--formal';
const root=formal?resolve(process.argv[3]||fileURLToPath(new URL('../../',import.meta.url))):
  fileURLToPath(new URL('../../dist/paper2-preview',import.meta.url));
const base=pathToFileURL(join(root,formal?'teacher/paper2/index.html':'teacher/index.html')).href;
const output=formal?(process.argv[4]||await mkdtemp(join(tmpdir(),'as9618-paper2-qa-'))):resolve(root,'../paper2-qa/teacher');
await mkdir(output,{recursive:true});
const browser=await chromium.launch({channel:'chrome'});
const failures=[],links=new Set(),results=[];
try{
  for(const [width,height] of [[1280,720],[390,844]]){
    const page=await browser.newPage({viewport:{width,height},offline:true});
    page.on('pageerror',e=>failures.push(e.message));
    page.on('requestfailed',r=>failures.push(r.url()));
    page.on('request',r=>{if(/^https?:/.test(r.url()))failures.push(r.url())});
    page.setDefaultTimeout(5000);
    await page.goto(base);
    await page.screenshot({path:join(output,'home-'+width+'.png')});
    const metrics=await page.evaluate(()=>{
      const D=window.paper2Teacher;
      const errors=[],links=new Set();
      const go=hash=>{
        history.replaceState(null,'','#'+hash);
        window.dispatchEvent(new HashChangeEvent('hashchange'));
        if(document.documentElement.scrollWidth>innerWidth+1)errors.push('overflow '+hash);
        if(/undefined|\[object Object\]/.test(document.querySelector('main').innerText))errors.push('empty field '+hash);
        for(const a of document.querySelectorAll('main a[target="_blank"]'))links.add(a.href);
      };
      go('home');
      if(document.querySelectorAll('.lesson-row').length!==45)errors.push('lessons');
      if(!D.evidence['9618/21/S/23 Q5(a)(i)'].credits.some(c=>c.includes('feedback')))errors.push('E098');
      const search=document.getElementById('query');
      search.value='BYREF';search.dispatchEvent(new Event('input'));
      if(!document.querySelector('#results .index-row'))errors.push('search BYREF');
      for(const key of ['goals','marking']){
        go(key);
        if(document.querySelectorAll('.record').length!==(key==='goals'?103:384))errors.push(key);
        const entry=Object.keys(key==='goals'?D.objectives:D.evidence)[0];
        go(key+'/'+encodeURIComponent(entry));
        if(document.querySelector('.record[open] b')?.textContent!==entry)errors.push('record '+entry);
      }
      for(const c of D.sections) go('section/'+c.n);
      for(const key of Object.keys(D.lessons)){
        go('lesson/'+key);
        document.querySelectorAll('.question,.route').forEach(el=>el.open=true);
        if(document.documentElement.scrollWidth>innerWidth+1)errors.push('exam overflow '+key);
      }
      let pauses=0,fullLabs=0,extraLabs=0;
      for(const s of D.segments){
        for(const u of s.units){
          go('segment/'+u.id);
          if(document.querySelectorAll('.segment').length!==1||document.querySelector('.segment h2')?.textContent!==s.intro)errors.push(u.id);
          if(document.querySelector('.board pre')?.textContent!==s.board)errors.push('board '+u.id);
        }
        const anchors=[...document.querySelectorAll('.segment > .pagelinks a')];
        if(anchors.length!==s.endPage-s.page+1||anchors.some((a,i)=>a.hash!=='#'+s.slides[i].id))errors.push('range '+s.id);
        if(s.n===9){
          const stops=[...document.querySelectorAll('.segment .script a')];
          const walks=s.slides.filter(p=>p.kind==='walk');
          if(!walks.every(p=>stops.some(a=>a.hash.startsWith('#'+p.id+'-')&&a.hash.replace(/-\d+$/,'')==='#'+p.id)))errors.push('pause '+s.id);
          pauses+=stops.length;
          const links=[...document.querySelectorAll('.route .pagelinks a')].map(a=>a.hash);
          for(const p of walks.filter(p=>p.id.endsWith('--experiment'))){
            if(!links.includes('#'+p.id+'--lab'))errors.push('lab '+p.id);
          }
          fullLabs+=links.filter(h=>h.endsWith('--experiment--lab')).length;
          extraLabs+=links.filter(h=>h.endsWith('--experiment')).length;
        }
      }
      if(pauses!==41||fullLabs!==11||extraLabs!==7)errors.push('section 9 links '+[pauses,fullLabs,extraLabs]);
      return {links:[...links],errors};
    });
    failures.push(...metrics.errors);
    metrics.links.forEach(a=>links.add(a));
    if(width===1280){
      for(const key of ['section/9','section/10','section/11','section/12','section/93','lesson/54','segment/s9-u01']){
        await page.goto(base+'#'+key);
        await page.waitForFunction(k=>{
          const [mode,id]=k.split('/');
          const root=document.querySelector('main a[target="_blank"]');
          const s=window.paper2Teacher.segments.find(item=>mode==='segment'?item.id===id:mode==='lesson'?item.lesson===+id:item.n===+id);
          return root?.hash==='#'+s.id;
        },key);
        await page.evaluate(()=>{
          window.print=()=>{};
          const appendix=document.getElementById('appendix');
          if(appendix)appendix.checked=true;
          document.querySelector('button[data-print=all]').click();
        });
        const file=key.replace('/','-')+'.pdf';
        const stats=await page.evaluate(()=>({segments:document.querySelectorAll('#sheets .segment').length,exams:document.querySelectorAll('#sheets .appendix').length}));
        await page.pdf({path:join(output,file),preferCSSPageSize:true,printBackground:true});
        results.push({file,...stats});
        await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
      }
    }
    if(formal){
      const first=pathToFileURL(join(root,'teacher/index.html')).href;
      assert.equal(await page.evaluate(()=>paper2Teacher.courseRoot),'../../web/course-v3/');
      await page.goto(base+'#marking');
      await page.waitForSelector('.record');
      const refs=await page.locator('a[href*="index.html#audit/"]').evaluateAll(rows=>[...new Set(rows.map(a=>a.hash.slice(7)))]);
      assert.ok(refs.length);
      await page.click('nav .paper-link');
      await page.waitForURL(first);
      assert.equal(await page.locator('.lesson-row').count(),48);
      const anchors=await page.evaluate(()=>guide.pages.map(p=>p.s+'/'+p.id));
      for(const ref of refs)assert.ok(anchors.includes(ref),ref);
      await page.click('nav .paper-link');
      await page.waitForURL(base);
      await page.goto(first+'#lesson/48');
      await page.click('.pager a[href$="#lesson/49"]');
      await page.waitForURL(base+'#lesson/49');
      await page.click('.pager a[href$="#lesson/48"]');
      await page.waitForURL(first+'#lesson/48');
      await page.goto(first+'#lesson/093');
      await page.waitForURL(base+'#lesson/93');
      const review=await page.locator('.actions a[target="_blank"]').first().getAttribute('href');
      assert.match(review,/lesson-093\/index\.html#/);
      await page.goto(new URL(review,base).href);
      await page.waitForSelector('.slide.active');
      assert.equal(await page.locator('.slide.active').getAttribute('data-lesson'),'093');
    }
    await page.close();
  }
}finally{await browser.close();}
const docs=new Map();
const walks=new Map(JSON.parse(await readFile(join(root,formal?'web/course-v3':'','section-9/pages.json'),'utf8'))
  .filter(p=>p.kind==='walk').map(p=>[p.id,p.steps]));
for(const href of links){
  const p=fileURLToPath(href),id=new URL(href).hash.slice(1);
  if(!docs.has(p))docs.set(p,await readFile(p,'utf8'));
  const stop=id.match(/^(s9-u\d+[^/]*?)-(\d+)$/);
  if(stop&&Number(stop[2])>1&&Number(stop[2])<=walks.get(stop[1])&&docs.get(p).includes('id="'+stop[1]+'"'))continue;
  if(!docs.get(p).includes('id="'+id+'"'))failures.push('missing '+href);
}
console.log(JSON.stringify({output,links:links.size,results,failures:failures.slice(0,8)}));
assert.equal(failures.length,0);
assert.equal(results.slice(0,5).reduce((n,r)=>n+r.segments,0),68);
assert.equal(results.slice(0,5).reduce((n,r)=>n+r.exams,0),46);
const counts=Object.fromEntries(results.map(r=>[r.file.slice(0,-4),r.segments]));
await writeFile(join(output,'print-counts.json'),JSON.stringify(counts,null,2)+'\n');
