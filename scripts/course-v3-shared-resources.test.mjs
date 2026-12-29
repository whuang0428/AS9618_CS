import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile, mkdtemp, mkdir, copyFile, rm } from 'node:fs/promises';
import { dirname, join, resolve, relative } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import test from 'node:test';

const repo=fileURLToPath(new URL('../',import.meta.url));
const web=join(repo,'web');
const lessons=Array.from({length:44},(_,i)=>'course-v3/lesson-'+String(i+49).padStart(3,'0')+'/index.html');
const overview=[...[9,10,11,12].map(s=>'course-v3/section-'+s+'/index.html'),'course-v3/lesson-093/index.html'];
const moved=[[60,62,'E077'],[69,70,'E083'],[78,79,'E092'],[82,81,'E096']];
const retired=/["/]section5(?:-classroom\.js|\.css)|\/shared\/guided-classroom\.|\/section(?:9|1[0-2])[-.]|assets\/(?:course-v3|past-paper-questions)\//;
const circuit='assessments/figures/logic-sectionCheck.svg';

test('Paper 2 and review 093 use the approved player and local experiments',async()=>{
  const units=['foundations','algorithms','files','pointers','more-foundations','more-algorithms','more-structures'];
  const programming=['expressions','loops','routines','calls','extra-start','extra-loops','extra-calls'];
  const development=['lifecycle','charts','testing','amend'];
  const players=new Map([
    [overview[0],['section9',['desk.css','control.css','design.css','desk.js','control.js','bridge.js','design.js']]],
    [overview[1],['section10',units.flatMap(name=>[name+'.css',name+'.js'])]],
    [overview[2],['section11',programming.flatMap(name=>[name+'.css',name+'.js'])]],
    [overview[3],['section12',development.flatMap(name=>[name+'.css',name+'.js'])]]
  ]);
  for(const page of overview) {
    const html=await readFile(join(web,page),'utf8');
    assert.doesNotMatch(html,retired,page);
    const [folder,assets]=players.get(page)||[];
    const custom=folder?['deck.js','classroom.css','viewer.js','lesson.js',...assets]:[];
    for(const name of ['deck.css','labs.css','labs.js',...(custom.length?custom:['deck.js'])]) {
      assert.ok(html.includes('"'+name+'"'),page+' '+name);
      const bytes=await readFile(join(web,dirname(page),name));
      if(custom.includes(name)) assert.deepEqual(bytes,await readFile(join(repo,'paper2/player',name==='viewer.js'?'section9':folder,name)));
      else if(name.startsWith('deck.')) assert.deepEqual(bytes,await readFile(join(repo,'paper2/player',name)));
      else if(page!==overview.at(-1)) assert.ok(bytes.length,page+' '+name);
    }
    for(const name of ['pages.json','segments.json','support.json']){
      const data=JSON.parse(await readFile(join(web,dirname(page),name),'utf8'));
      assert.ok(data.length,page+' '+name);
    }
  }
});

test('all 44 compatibility entries carry their own offline destinations',async()=>{
  const routes=JSON.parse(await readFile(join(web,'course-v3/paper2-routes.json'),'utf8'));
  assert.equal(Object.keys(routes.lessons).length,45);
  for(const [index,page] of lessons.entries()) {
    const html=await readFile(join(web,page),'utf8');
    assert.doesNotMatch(html,retired,page);
    const targets=routes.lessons[index+49];
    assert.ok(html.includes(JSON.stringify(targets)),page);
    for(const key of ['','practice','summary']) assert.ok(html.includes('href="../'+targets[key]+'"'),page+' '+key);
  }
  for(const [previous,current,id] of moved) {
    const old=routes.lessons[previous], target=routes.lessons[current][id];
    assert.ok(target.endsWith('#'+id.toLowerCase()),id);
    for(const key of [id,id.toLowerCase(),'past-paper-questions','original-exam-style-question']) {
      assert.equal(old[key],target,previous+'#'+key);
    }
  }
});

test('every original Paper 2 bookmark resolves in the published course',async()=>{
  const original=JSON.parse(await readFile(join(repo,'paper2/data/bookmarks.json'),'utf8'));
  const root=join(web,'course-v3');
  const routes=JSON.parse(await readFile(join(root,'paper2-routes.json'),'utf8'));
  const targets=new Map();
  for(const [key,n] of Object.entries(original.v2)) {
    const html=await readFile(join(web,key,'index.html'),'utf8');
    assert.ok(html.includes('course-v3/lesson-'+String(n).padStart(3,'0')+'/index.html'),key);
    assert.equal(routes.v2[key],routes.lessons[n][''],key);
  }
  for(const [n,keys] of Object.entries(original.lessons)) {
    const links=routes.lessons[n];
    for(const id of keys) assert.ok(links[id],n+'#'+id);
    for(const target of Object.values(links)) {
      const [file,id]=target.split('#');
      if(!targets.has(file)) {
        const html=await readFile(join(root,file),'utf8');
        targets.set(file,new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1])));
      }
      const ids=targets.get(file);
      assert.ok(ids.has(id)||ids.has(id.replace(/-\d+$/,'')),n+' → '+target);
    }
  }
});

test('the assessment owns its circuit',async()=>{
  const bank=JSON.parse(await readFile(join(repo,'scripts/assessment-bank-contract.json'),'utf8'));
  const question=bank.sets.flatMap(s=>s.questions).find(q=>q.answerDiagram==='/'+circuit);
  assert.ok(question);
  const svg=await readFile(join(web,circuit),'utf8');
  assert.match(svg,/<svg\b/);
  const html=await readFile(join(web,'assessments/index.html'),'utf8');
  assert.match(html,/<img src="figures\/logic-sectionCheck\.svg"/);
  assert.match(html,/<a class="diagram-full-size" href="figures\/logic-sectionCheck\.svg"/);
  assert.ok((await readFile(join(repo,'docs/章节测验与模拟卷-含答案.md'),'utf8')).includes('../web/'+circuit));
});

// Copy the documents and only their referenced scripts, styles and pictures.
async function copyPage(copy,name) {
  const html=await readFile(join(web,name),'utf8');
  const urls=[...html.matchAll(/<(?:script[^>]*?src|link[^>]*?href|img[^>]*?src)="([^"]+)"/g)];
  const paths=new Set([name]);
  for(const [,raw] of urls) {
    if(/^(?:[a-z]+:|\/\/|#)/i.test(raw)) continue;
    paths.add(relative(web,resolve(web,dirname(name),raw.split(/[?#]/)[0])));
  }
  for(const path of paths) {
    assert.ok(!path.startsWith('..') && !retired.test(path),path);
    await mkdir(dirname(join(copy,path)),{recursive:true});
    await copyFile(join(web,path),join(copy,path));
  }
}

const runtime=process.env.AS9618_PLAYWRIGHT_MODULE;
test('Paper 2, review 093 and the assessment answer work offline without retired assets', {
  skip:!runtime && 'Set AS9618_PLAYWRIGHT_MODULE for isolated Chrome'
},async()=>{
  const copy=await mkdtemp(join(tmpdir(),'as9618-shared-resources-'));
  const browser=await createRequire(import.meta.url)(runtime).chromium.launch({channel:'chrome'});
  try {
    const representative=[lessons[0],lessons[9],lessons[23],lessons[35],overview.at(-1)];
    const previous=moved.map(([n])=>lessons[n-49]);
    for(const page of new Set([...representative,...previous,...overview,'assessments/index.html'])) await copyPage(copy,page);
    await copyPage(copy,'course-v3/lesson-093/checks.html');
    const review=JSON.parse(await readFile(join(web,'course-v3/paper2-routes.json'),'utf8')).lessons[93];
    const original=JSON.parse(await readFile(join(repo,'paper2/data/bookmarks.json'),'utf8'));
    for(const viewport of [{width:1280,height:720},{width:390,height:844}]) {
      const page=await browser.newPage({offline:true,viewport});
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      page.on('requestfailed',r=>errors.push(r.url()));
      page.on('request', r=>{if (!r.url().startsWith(pathToFileURL(copy).href+'/') && !r.url().startsWith('data:')) errors.push(r.url());});
      for(const [index,document] of representative.entries()) {
        await page.goto(pathToFileURL(join(copy,document)).href);
        await page.locator('body.js .slide.active').waitFor({timeout:5000});
        assert.equal(fileURLToPath(page.url()),join(copy,overview[index]));
        await page.locator('#contents').click();
        await page.locator('#read').click();
        assert.ok(await page.locator('body.reading').isVisible(),document);
        await page.keyboard.press('Escape');
        assert.equal(await page.locator('.slide:visible').count(),1,document);
        const before=page.url();
        if(await page.locator('#apply').isVisible()) await page.locator('#apply').click();
        await page.locator('#next').click();
        assert.notEqual(page.url(),before,document);
      }
      for(const [n,,id] of moved) {
        await page.goto(pathToFileURL(join(copy,lessons[n-49])).href+'?from=bookmark#past-paper-questions');
        await page.locator('body.js .slide.active#'+id.toLowerCase()).waitFor({timeout:5000});
        assert.equal(new URL(page.url()).search,'?from=bookmark');
      }
      for(const id of original.lessons[93]){
        const destination=pathToFileURL(join(copy,overview.at(-1))).href+'?bookmark='+id+'#'+id;
        await page.goto(destination);
        const expected=review[id].split('#');
        await page.waitForURL(url=>url.pathname.endsWith('/'+expected[0]) && url.hash==='#'+expected[1],{timeout:5000});
        await page.locator('#'+expected[1]).waitFor({state:'visible',timeout:5000});
      }
      await page.goto(pathToFileURL(join(copy,'assessments/index.html')).href);
      const image=page.locator('img[src="figures/logic-sectionCheck.svg"]');
      const feedback=image.locator('xpath=ancestor::details[1]');
      await feedback.locator(':scope > summary').click();
      await image.evaluate(img=>img.decode());
      assert.ok(await image.isVisible());
      await page.goto(await feedback.locator('a.diagram-full-size').first().evaluate(a=>a.href));
      assert.equal(await page.locator('svg').count(),1);
      assert.deepEqual(errors,[]);
      await page.close();
    }
  } finally {await browser.close();await rm(copy,{recursive:true,force:true});}
});
