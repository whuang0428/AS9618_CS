// Check the printable student supplements in either a checkout or an unpacked offline release.
import {createRequire} from 'node:module';
import {mkdtempSync,readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve,join} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';

const {chromium}=createRequire(import.meta.url)(process.env.AS9618_PLAYWRIGHT_MODULE||'playwright');
const root=process.argv[2]?pathToFileURL(resolve(process.argv[2])+'/'):new URL('../../',import.meta.url);
const tmp=mkdtempSync(join(tmpdir(),'as9618-worksheets-'));
console.log(tmp);
const contract=JSON.parse(readFileSync(new URL('../../scripts/course-v3-contract.json',import.meta.url)));
const browser=await chromium.launch({channel:'chrome',headless:true,chromiumSandbox:true});
try{
  const page=await browser.newPage({offline:true});
  const failures=[];
  page.on('pageerror',e=>failures.push(String(e)));
  page.on('requestfailed',r=>failures.push(r.url()));
  page.on('request',r=>{if(/^https?:/.test(r.url()))failures.push(r.url())});
  for(let s=1;s<=8;s++){
    const base=new URL(`web/course-v3/section-${s}/`,root);
    await page.goto(new URL('index.html',base).href);
    await page.click('#contents');
    const link=page.locator('#outline a[href="checks.html"]');
    await link.waitFor();
    const exercises=contract.lessons.filter(l=>l.section===s).flatMap(l=>l.independentChecks);
    await page.goto(new URL(await link.getAttribute('href'),base).href);
    assert.deepEqual(await page.locator('article p').evaluateAll(items=>items.map(p=>p.lastChild.textContent.trim())),exercises.map(e=>e.prompt));
    assert.deepEqual(await page.locator('article a').evaluateAll(items=>items.map(a=>a.hash.slice(1))),exercises.map(e=>e.after));
    await inspect('checks-'+s);
  }
  for(let n=38;n<=41;n++){
    const file=`web/course-v3/section-7/lessons/lesson-0${n}/index.html`;
    await page.goto(new URL(file,root).href);
    assert.ok(await page.locator('#practice article').count());
    await page.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));
    await inspect('reading-'+n);
  }
  async function inspect(label){
    for(const [width,height,media] of [[1280,720,'screen'],[390,844,'screen'],[672,1020,'print']]){
      await page.setViewportSize({width,height});
      await page.emulateMedia({media});
      const result=await page.evaluate(async()=>{
        await Promise.all([...document.images].map(i=>i.decode()));
        const ids=[...document.querySelectorAll('[id]')].map(i=>i.id);
        const fragments=[...document.querySelectorAll('a[href^="#"]')].filter(a=>!ids.includes(a.hash.slice(1)));
        const clipped=[...document.querySelectorAll('main,article,section,td,th,pre,.visual')].filter(e=>
          e.clientWidth>0 && e.scrollWidth>e.clientWidth+2 && (matchMedia('print').matches || !['auto','scroll'].includes(getComputedStyle(e).overflowX)));
        return [document.documentElement.scrollWidth-innerWidth,ids.length-new Set(ids).size,fragments.length,
          ...clipped.slice(0,3).map(e=>[e.tagName,e.className,e.clientWidth,e.scrollWidth,e.innerText.slice(0,42)])];
      });
      if(result.some(Boolean))failures.push([label,width,...result]);
    }
    const pdf=await page.pdf({path:join(tmp,label+'.pdf'),preferCSSPageSize:true});
    assert.ok(pdf.length>10000);
    await page.emulateMedia({media:'screen'});
  }
  assert.deepEqual(failures,[]);
  console.log('68 checks and four expanded Section 7 reading lessons verified at two widths and A4.');
}finally{await browser.close()}
