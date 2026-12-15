import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { readFile, mkdtemp, mkdir, copyFile, rm } from 'node:fs/promises';
import { dirname, join, resolve, relative } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import test from 'node:test';

const repo=fileURLToPath(new URL('../',import.meta.url));
const web=join(repo,'web');
const lessons=Array.from({length:44},(_,i)=>'course-v3/lesson-'+String(i+49).padStart(3,'0')+'/index.html');
const overview=[9,10,11,12].map(s=>'course-v3/section-'+s+'/index.html');
const names=['guided-classroom.css','guided-classroom.js'];
const circuit='assessments/figures/logic-sectionCheck.svg';

test('48 classroom pages load the current shared control and style, and the assessment owns its circuit',async()=>{
  const expected=[];
  for(const name of names) {
    const bytes=await readFile(join(web,'course-v3/shared',name));
    assert.deepEqual(bytes,await readFile(join(repo,'scripts/shared',name)));
    expected.push('../shared/'+name+'?v='+createHash('sha256').update(bytes).digest('hex').slice(0,16));
  }
  for(const page of [...lessons,...overview]) {
    const html=await readFile(join(web,page),'utf8');
    assert.deepEqual([...html.matchAll(/(?:src|href)="([^"]*\/shared\/[^"]+)"/g)].map(m=>m[1]),expected,page);
    assert.doesNotMatch(html,/["/]section5(?:-classroom\.js|\.css)/);
  }
  const bank=JSON.parse(await readFile(join(repo,'scripts/assessment-bank-contract.json'),'utf8'));
  const question=bank.sets.flatMap(s=>s.questions).find(q=>q.answerDiagram==='/'+circuit);
  assert.ok(question);
  const svg=await readFile(join(web,circuit),'utf8');
  assert.match(svg,/<svg\b/);
  const html=await readFile(join(web,'assessments/index.html'),'utf8');
  assert.match(html,/<img src="figures\/logic-sectionCheck\.svg"/);
  assert.match(html,/<a class="diagram-full-size" href="figures\/logic-sectionCheck\.svg"/);
  assert.ok((await readFile(join(repo,'assessments/assessment-bank.md'),'utf8')).includes('../web/'+circuit));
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
    assert.ok(!path.startsWith('..') && !/\/section5(?:-classroom\.js|\.css)$/.test(path),path);
    assert.ok(!path.startsWith('assets/course-v3/section-3/'),path);
    await mkdir(dirname(join(copy,path)),{recursive:true});
    await copyFile(join(web,path),join(copy,path));
  }
}

const runtime=process.env.AS9618_PLAYWRIGHT_MODULE;
test('later chapters and the assessment answer work offline without old Software files or Hardware images', {
  skip:!runtime && 'Set AS9618_PLAYWRIGHT_MODULE for isolated Chrome'
},async()=>{
  const copy=await mkdtemp(join(tmpdir(),'as9618-shared-resources-'));
  const browser=await createRequire(import.meta.url)(runtime).chromium.launch({channel:'chrome'});
  try {
    const representative=[lessons[0],lessons[9],lessons[23],lessons[35]];
    for(const page of [...representative,...overview,'assessments/index.html']) await copyPage(copy,page);
    for(const viewport of [{width:1280,height:720},{width:390,height:844}]) {
      const page=await browser.newPage({offline:true,viewport});
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      page.on('requestfailed',r=>errors.push(r.url()));
      page.on('request', r=>{if (!r.url().startsWith(pathToFileURL(copy).href+'/') && !r.url().startsWith('data:')) errors.push(r.url());});
      for(const document of representative) {
        await page.goto(pathToFileURL(join(copy,document)).href);
        const lesson=page.locator('[data-s5-classroom]');
        await lesson.locator('[data-s5-mode="reading"]').click();
        assert.equal(await lesson.getAttribute('data-mode'),'reading');
        await lesson.locator('[data-s5-mode="classroom"]').click();
        const position=lesson.locator('.s5-navigation [role="status"]');
        const before=await position.innerText();
        await lesson.locator('[data-s5-next]').click();
        assert.notEqual(await position.innerText(),before,document);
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
