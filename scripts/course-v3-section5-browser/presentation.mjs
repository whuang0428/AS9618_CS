import {after, before, test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {cp, mkdtemp, readFile, rm} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {runInNewContext} from 'node:vm';

export function presentationChecks(entryFile) {
  const local = fileURLToPath(new URL('.', entryFile));
  const runtime = process.env.AS9618_PLAYWRIGHT_MODULE;
  const browserTest = {skip:runtime ? false : 'Set AS9618_PLAYWRIGHT_MODULE to an installed Playwright module.'};
  let browser, copy, entry;
  before(async () => {
    if (!runtime) return;
    copy = await mkdtemp(path.join(tmpdir(), '9618-software-offline-'));
    await cp(local, copy, {recursive:true, filter:file => !file.endsWith('/tests') && !file.endsWith('.md')});
    entry = pathToFileURL(path.join(copy,'index.html')).href;
    browser = await createRequire(import.meta.url)(runtime).chromium.launch({channel:'chrome'});
  });
  after(async () => {
    await browser?.close();
    if (copy) await rm(copy, {recursive:true, force:true});
  });

  test('each original question and scheme crop matches the verified source register', async () => {
    const data = JSON.parse(await readFile(path.join(local,'papers/sources.json')));
    assert.equal(Object.keys(data).length, 14);
    const images = new Set();
    for (const pair of Object.values(data)) {
      for (const type of ['qp','ms']) {
        assert.ok(pair[type].clips.length);
        for (const clip of pair[type].clips) {
          images.add(clip.image);
          const bytes = await readFile(path.join(local,'papers',clip.image));
          assert.ok(clip.page > 0);
          assert.equal(createHash('sha256').update(bytes).digest('hex'), clip.sha256, clip.image);
        }
      }
    }
    assert.equal(images.size, 37);
  });

  test('when both archives are supplied, each displayed extract traces to the original PDF bytes', {
    skip: !process.env.AS9618_PAST_PAPER_ROOT || !process.env.AS9618_PAST_PAPER_PUBLIC_ROOT
      ? 'Set both AS9618_PAST_PAPER_ROOT and AS9618_PAST_PAPER_PUBLIC_ROOT for original PDF checks.' : false
  }, async () => {
    const data = JSON.parse(await readFile(path.join(local,'papers/sources.json')));
    for (const {qp,ms} of Object.values(data)) {
      for (const {file,sha256} of [qp,ms]) {
        const [,session,year] = /9618_([sw])(\d{2})_/.exec(file);
        const term = session === 's' ? 'May-June' : 'Oct-Nov';
        const folder = year === '22' ? process.env.AS9618_PAST_PAPER_PUBLIC_ROOT :
          path.join(process.env.AS9618_PAST_PAPER_ROOT,'20'+year+'-'+term);
        const bytes = await readFile(path.join(folder,file));
        assert.equal(createHash('sha256').update(bytes).digest('hex'), sha256, file);
      }
    }
  });

  test('the reviewed sequence retains its demonstrations, recaps, independent work and valid bookmarks', async () => {
    const context = {window:{}};
    for (const script of ['systems','libraries','development','papers','sequence']) {
      runInNewContext(await readFile(path.join(local,script+'.js'),'utf8'), context);
    }
    const {slides, papers} = context.window.SoftwareChapter;
    const ids = Array.from(slides, slide=>slide.id);
    assert.equal(ids.length, 74);
    assert.equal(new Set(ids).size, ids.length);
    const page = id => slides[ids.indexOf(id)];
    assert.match(page('os-purpose-summary').visual,/error checking and recovery.*pauses.*resumes/i);
    const frames = id => page(id).frames.map(f => f.html).join(' ');
    assert.match(frames('os-process'), /priorities.*fair access.*device interrupt.*shared buffer/);
    assert.match(frames('os-files'), /NTFS.*file naming rules.*permissions.*Search by/);
    assert.match(page('os-hardware').visual, /installs drivers.*keyboard input/);
    assert.match(page('library-reuse').visual,/another language.*compatible/);
    assert.match(page('library-reuse').visual, /easy to read.*unsuitable/);
    assert.match(page('translator-choice-summary').visual, /resume.*without translation.*neither source nor compiler/);
    assert.match(frames('ide-prompts'), /undeclared name/);
    assert.match(page('libraries-summary').visual,/drawback.*break the call/);
    assert.match(page('ide-prompts').frames.at(-1).html,/Auto-correct.*OUPTUT.*OUTPUT/);
    assert.match(page('ide-editor-summary').visual,/Auto-correct.*spelling/);
    assert.ok(ids.indexOf('ide-editor-summary')<ids.indexOf('transfer-editor-view'));
    assert.match(page('transfer-editor-view').task.sample,/Auto-correct.*ELSE/);
    assert.equal(slides.filter(slide => slide.frames || slide.frameCount).length, 25);
    assert.equal(slides.filter(slide => slide.task).length, 11);
    assert.deepEqual(Array.from(slides.filter(slide => slide.summary), slide => slide.id), [
      'os-purpose-summary', 'os-resource-summary', 'os-management-summary', 'utility-disk-summary',
      'utility-choice-summary', 'libraries-summary', 'translator-types-summary', 'translator-choice-summary',
      'java-summary', 'ide-editor-summary', 'debugger-summary', 'software-review'
    ]);
    assert.deepEqual(Array.from(slides.filter(slide => slide.paper), slide => slide.paper).sort(), Object.keys(papers).sort());
    assert.equal(Object.keys(papers).length, 14);
    assert.equal(Object.values(papers).reduce((total, paper) => total + paper.marks, 0), 47);
    const sources = JSON.parse(await readFile(path.join(local, 'papers/sources.json')));
    assert.deepEqual(Object.keys(sources).sort(), Object.keys(papers).sort());
    for (const [id, paper] of Object.entries(papers)) {
      for (const type of ['qp', 'ms']) {
        assert.deepEqual(Array.from(paper[type]), sources[id][type].clips.map(clip => 'papers/' + clip.image), id);
      }
    }
    for (const [id, paper] of Object.entries(papers)) {
      const before = ids.indexOf(paper.afterTopic);
      assert.ok(before >= 0 && ids.indexOf('paper-'+id.toLowerCase()) > before, id);
    }
    const contract = JSON.parse(await readFile(new URL('../course-v3-contract.json', import.meta.url)));
    const lessons = contract.lessons.filter(lesson => lesson.section === 5);
    const bookmarks = lessons.flatMap(lesson => [...lesson.knowledgeUnits, ...lesson.pastPaperSlides, ...lesson.practice]);
    assert.deepEqual(new Set(ids), new Set(['opening', ...bookmarks.map(item => item.id)]));
    for (const lesson of lessons) assert.ok(ids.includes(lesson.presentation.split('#')[1]), lesson.presentation);
  });

  async function offline(width, exercise) {
    const page = await browser.newPage({viewport:{width,height:width === 390 ? 844 : 720}, offline:true, reducedMotion:'reduce'});
    const failures = [];
    page.on('requestfailed', request => failures.push(request.url()));
    page.on('request', request => {
      if (!request.url().startsWith(new URL('.', entry).href)) failures.push(request.url());
    });
    page.on('pageerror', error => failures.push(error.message));
    page.setDefaultTimeout(4500);
    try {
      await page.goto(entry);
      assert.ok(await page.evaluate(()=>Boolean(window.SoftwareChapter)), failures.join('\n'));
      await exercise(page);
      assert.deepEqual(failures, []);
    } finally { await page.close(); }
  }
  async function jump(page, id) {
    await page.goto(entry + '#' + id);
    await page.waitForFunction(id => document.querySelector('#stage').dataset.slide === id,id);
  }
  const rows = async (page, selector) => page.locator(selector).evaluateAll(list =>
    list.map(tr => [...tr.cells].map(td => td.textContent.trim())));
  async function key(page, direction) {
    await page.locator('#stage').focus();
    await page.keyboard.press(direction);
  }

  for (const width of [1280,390]) {
    test(width+'px: teaching illustrations enlarge offline without revealing a paper',browserTest,()=>offline(width,async page=>{
      for(const [id,file] of [['opening','classroom-workstation'],['os-purpose-summary','os-purpose'],['utility-backup','backup-devices'],['ide-workspace','intellij-debug-controls']]) {
        await jump(page,id);
        const picture = page.locator('#stage .image-opener');
        const image = picture.locator('img');
        await image.evaluate(img=>img.decode());
        assert.equal(await image.getAttribute('src'),'media/'+file+'.png');
        assert.ok(await image.evaluate(img=>img.getBoundingClientRect().width>=100));
        await picture.click();
        await page.locator('#source[open] .sheet').evaluate(img=>img.decode());
        const caption = await page.locator('#source-sheets').innerText();
        if (id === 'opening') {
          assert.match(caption, /Find the file on the screen and its printed copy/);
          assert.doesNotMatch(caption, /ImageGen|Course illustration/);
        } else {
          assert.match(caption, /Course illustration/);
        }
        await page.locator('#sheet-zoom').click();
        assert.equal(await page.locator('#sheet-zoom').getAttribute('aria-pressed'),'true');
        await page.keyboard.press('Escape');
        assert.equal(await page.locator('#stage').getAttribute('data-slide'),id);
      }
    }));

    test(width+'px: diagrams show the print queue, native build, Java hosts and paused IDE',browserTest,()=>offline(width,async page=>{
      await jump(page,'os-need');
      assert.deepEqual(await rows(page,'.sys-spool tbody tr'),[['Letter','1','Printing'],['Map','2','Waiting']]);
      assert.ok(await page.locator('.sys-peripheral svg').isVisible());
      await jump(page,'why-translators');
      assert.match(await page.locator('.dv-build pre').innerText(),/int trips = 3;[\s\S]*trips \* 2/);
      assert.deepEqual(await page.locator('.dv-transcript code').allInnerTexts(),['$ cc fare.c -o fare','fare','$ ./fare']);
      assert.equal(await page.locator('.dv-transcript samp').innerText(),'6');
      await jump(page,'java-summary');
      const hosts = await rows(page,'.dv-table tbody tr');
      assert.deepEqual(hosts[0],['File copied','Score.class · v2','Score.class · v2']);
      assert.deepEqual(hosts[2],['Physical processor','x86 CPU','ARM CPU']);
      assert.deepEqual(hosts[3],['Console output','9','9']);
      await jump(page,'ide-workspace');
      assert.match(await page.locator('.dv-ide .dv-active').innerText(),/OUTPUT Cost/);
      assert.deepEqual(await rows(page,'.dv-ide tbody tr'),[['Quantity','3'],['Price','4'],['Fee','2'],['Cost','6']]);
      assert.match(await page.locator('.dv-ide footer').innerText(),/Translation succeeded/);
    }));

    test(width+'px: contents, standalone recap, and every slide and step offline',browserTest,()=>offline(width,async page=>{
      await page.locator('#contents').click();
      await page.locator('#summary-filter').click();
      const link = page.locator('#outline-list a[href="#libraries-summary"]');
      assert.ok(await link.isVisible());
      await link.click();
      assert.match(await page.locator('.visual').innerText(), /smaller because/);
      await page.locator('#contents').click();
      await page.locator('#summary-filter').click();
      await page.locator('#outline-list a[href="#utility-choice-summary"]').click();
      const utilities = await rows(page,'.visual tbody tr');
      assert.deepEqual(utilities.map(([name])=>name), [
        'Disk formatter','Virus checker','Defragmentation software','Disk contents analysis',
        'Disk repair','File compression','Back-up software'
      ]);
      assert.match(utilities[3][1],/space|occupies|usage by file or folder/i);
      assert.match(utilities[4][1],/sector|repair|recover/i);
      await page.locator('#contents').click();
      await page.locator('#outline summary').filter({hasText:'Operating systems'}).click();
      await page.locator('#outline a[href="#os-need"]').click();
      assert.match(await page.locator('#stage h1').innerText(), /Why/);
      await page.locator('.identity').click();
      await page.waitForFunction(()=>document.querySelector('#stage').dataset.slide === 'opening');
      const errors = await page.evaluate(({width}) => {
        const issues = [];
        const {slides} = window.SoftwareChapter;
        for (const slide of slides) {
          const steps = slide.frameCount?.(document.querySelector('.visual')) ?? slide.frames?.length ?? 1;
          for (let step=0; step<steps; step++) {
            const label = slide.id + '/' + step;
            if (document.querySelector('#stage').dataset.slide !== slide.id) issues.push(label+' routing');
            if (document.documentElement.scrollWidth > innerWidth + 1) issues.push(label+' horizontal');
            const visual = document.querySelector('.visual');
            if (visual && visual.scrollWidth > visual.clientWidth+1) issues.push(label+' visual overflow');
            if (width===1280 && document.querySelector('.lesson')?.getBoundingClientRect().bottom >
                document.querySelector('.controls').getBoundingClientRect().top+2) issues.push(label+' projection');
            const feedback = document.querySelector('[data-phase-current]');
            if ((slide.paper || slide.task) && feedback?.dataset.phaseCurrent!=='0') issues.push(label+' revealed');
            const count = document.querySelector('.step-count');
            if (slide.frames && count?.textContent !== 'Step ' + (step+1) + ' / ' + steps) issues.push(label+' step');
            document.querySelector('#next').click();
          }
        }
        return issues;
      },{width});
      assert.deepEqual(errors,[]);
      assert.ok(await page.locator('#outline').isVisible());
    }));

    test(width+'px: every paper opens both local originals and only reveals on teacher action', browserTest,()=>offline(width,async page=>{
      await page.locator('#contents').click();
      await jump(page,'paper-e043');
      assert.equal(await page.locator('dialog[open]').count(),0);
      await page.getByRole('button',{name:'View original question'}).click();
      await jump(page,'os-management-summary');
      assert.equal(await page.locator('dialog[open]').count(),0);
      const assessments = await page.evaluate(()=>window.SoftwareChapter.slides.filter(s=>s.paper||s.task).map(s=>({id:s.id,paper:s.paper})));
      for (const {id,paper} of assessments) {
        await jump(page,id);
        assert.equal(await page.locator('[data-phase-current]').getAttribute('data-phase-current'),'0');
        assert.equal(await page.locator('.sample,[data-phase="2"]').count(),0,id);
        assert.equal(await page.evaluate(id => {
          const {slides,papers} = window.SoftwareChapter;
          const slide = slides.find(s=>s.id===id);
          const task = papers[slide.paper] || slide.task;
          const visible = document.querySelector('.question-box').innerText;
          return [task.sample,...task.points].some(answer=>visible.includes(answer));
        },id),false,id+' answer text visible in question');
        for (let phase=0;phase<2;phase++) {
          if (paper) {
            await page.locator('[data-original]').click();
            await page.waitForFunction(()=>[...document.querySelectorAll('#source img')].every(img=>img.complete && img.naturalWidth>0));
            const images = await page.locator('#source img').evaluateAll(list=>list.map(img=>img.src));
            assert.ok(images.length && images.every(url=>url.includes(phase===0?'-qp-':'-ms-')));
            await page.locator('#sheet-zoom').click();
            assert.equal(await page.locator('#sheet-zoom').getAttribute('aria-pressed'),'true');
            await page.keyboard.press('Escape');
          }
          await page.locator('[data-phase="'+(phase+1)+'"]').click();
          assert.equal(await page.locator('[data-phase-current]').getAttribute('data-phase-current'),String(phase+1));
          assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth+1),id+' reveal width');
          if (width===1280) {
            assert.ok(await page.evaluate(() => document.querySelector('.exam').getBoundingClientRect().bottom <=
              document.querySelector('.controls').getBoundingClientRect().top+2),id+' reveal '+(phase+1)+' projection');
          }
        }
        assert.ok((await page.locator('.sample').innerText()).length>15);
        await page.locator('[data-phase="0"]').click();
        assert.equal(await page.locator('.sample').count(),0);
        await key(page,'ArrowLeft');
        await key(page,'ArrowRight');
        assert.equal(await page.locator('[data-phase-current]').getAttribute('data-phase-current'),'0',id);
      }
    }));
  }

  test('keyboard traverses every taught step up to the first independent question of each group',browserTest,()=>offline(1280,async page=>{
    const units = await page.evaluate(()=>window.SoftwareChapter.topics.slice(1).map((_,i)=>
      window.SoftwareChapter.slides.filter(s=>s.unit===i+1).map(s=>({id:s.id, steps:s.frames?.length||1, exam:Boolean(s.task||s.paper)}))));
    for (const group of units) {
      await jump(page,group[0].id);
      for (const s of group) {
        assert.equal(await page.locator('#stage').getAttribute('data-slide'),s.id);
        if (s.exam) {
          assert.equal(await page.locator('[data-phase-current]').getAttribute('data-phase-current'),'0');
          break;
        }
        for (let n=0; n<s.steps; n++) {
          if (s.steps>1) assert.equal(await page.locator('.step-count').innerText(),'Step '+(n+1)+' / '+s.steps);
          await page.keyboard.press('ArrowRight');
        }
      }
    }
  }));

  test('library call, rejection, reverse navigation and bounded reset use the correct branch',browserTest,()=>offline(390,async page=>{
    await jump(page,'library-call');
    const select = page.locator('select[name="area"]');
    const result = async () => (await rows(page,'.lib-registers tbody tr')).map(r=>r[1]);
    for (const [area, root] of [['81','9'],['0','0']]) {
      await select.selectOption(area);
      for (const [i,expected] of [
        ['—','—','—','—'],[area,'—','—','—'],[area,'—','—','—'],[area,'Input '+area,'—','—'],
        [area,'Returns '+root,'—','—'],[area,'Returns '+root,root,'—'],[area,'Returns '+root,root,root]
      ].entries()) {
        if (i) await key(page,'ArrowRight');
        assert.deepEqual(await result(),expected);
      }
    }
    await select.selectOption('-4');
    for (let i=0;i<3;i++) await page.locator('[data-action=advance]').click();
    assert.deepEqual(await result(),['-4','No call','—','Invalid area']);
    await key(page,'ArrowRight');
    assert.equal(await page.locator('#stage').getAttribute('data-slide'),'library-reuse');
    await key(page,'ArrowLeft');
    assert.equal(await page.locator('.step-count').innerText(),'Step 4 / 4');
    assert.deepEqual(await result(),['-4','No call','—','Invalid area']);
    await page.locator('[data-action=reset]').click();
    assert.equal(await select.inputValue(),'81');
    assert.deepEqual(await result(),['—','—','—','—']);
  }));

  for (const width of [1280,390]) {
    test(width+'px: simultaneous DLL returns, update counts and compatibility',browserTest,()=>offline(width,async page=>{
      await jump(page,'dll-update');
      const view=async ()=>(await rows(page,'.lib-updates tbody tr')).map(r=>r.slice(1));
      const history=[];
      for (const expected of [
        [['Room7','Room7'],['Room7','Room7'],['Map v1 · Guide v1','Shared v1'],['0','0'],['0','0']],
        [['Room 7','Room 7'],['Room7','Room 7'],['Map v2 · Guide v1','Shared v2'],['1','1'],['1','0']],
        [['Room 7','Room 7'],['Room 7','Room 7'],['Map v2 · Guide v2','Shared v2'],['2','1'],['2','0']]
      ]) {
        if (history.length) await key(page,'ArrowRight');
        history.push(await view());
        assert.deepEqual(history.at(-1),expected);
        const table = await page.locator('.lib-updates').boundingBox();
        const footer = await page.locator('.controls').boundingBox();
        assert.ok(table.y>=0 && table.y+table.height<=footer.y, 'Both systems and both app results are visible together');
      }
      for (const expected of history.slice(0,-1).reverse()) {
        await key(page,'ArrowLeft');
        assert.deepEqual(await view(),expected);
      }
      await jump(page,'dll-interface');
      await key(page,'ArrowRight');
      assert.deepEqual((await rows(page,'.lib-compare tbody tr')).at(-1),['Result','Ready to call','Lookup failed']);
      await key(page,'ArrowRight');
      assert.deepEqual((await rows(page,'.lib-compare tbody tr')).at(-1),['Result','Room 7','Lookup failed']);
    }));
  }
}
