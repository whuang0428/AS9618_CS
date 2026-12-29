// Refresh the private, file://-safe teaching index from the published decks only.
// AS9618_PLAYWRIGHT_MODULE=/path/to/playwright node teacher/tools/capture.mjs
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const { chromium } = createRequire(import.meta.url)(process.env.AS9618_PLAYWRIGHT_MODULE || 'playwright');
const root = new URL('../../', import.meta.url);
// Supplying an extracted course path compares the rendered pages without updating the snapshot.
const site = process.argv[2] ? pathToFileURL(resolve(process.argv[2])+'/') : root;
const contract = readFileSync(new URL('scripts/course-v3-contract.json', root));
const lessons = JSON.parse(contract).lessons.slice(0, 48);
const objectives = Object.fromEntries(lessons.slice(0,47).flatMap(l => l.objectives.map(o => [o.id, o.description])));
const entries = lessons.slice(0,47).map(l => l.presentation);
const pages = [], review = [], failures = [];
const browser = await chromium.launch({ channel:'chrome', headless:true, chromiumSandbox:true });
const sizes = [{width:1280,height:720},{width:390,height:844}];

async function inspectChapter() {
  const $ = sel => document.querySelector(sel);
  const all = sel => [...document.querySelectorAll(sel)];
  const clean = el => (el?.innerText || '').trim().replace(/\t+/g, ' · ').replace(/\n{2,}/g, '\n');
  const load = async selector => {
    const images = all(selector);
    await Promise.all(images.map(img => img.decode()));
    if (images.some(img => !img.naturalWidth)) throw Error('Image failed at ' + location.hash);
    return images;
  };
  $('#contents').click();
  const links = all('#outline-list a').map(a => [a.hash.slice(1), a.hasAttribute('data-summary')]);
  $('#outline').close();
  const result = [];
  for (const [id, summary] of links) {
    if (id !== (location.hash.slice(1) || 'opening')) throw Error('Slide out of sequence at ' + id);
    const title = clean($('#stage h1'));
    const row = { id, title, summary, words:0, steps:[], media:[], scroll:0, small:0 };
    const types = new Set();
    const measure = async () => {
      await load('#stage img');
      const stage = $('#stage');
      if (document.documentElement.scrollWidth > innerWidth + 2) throw Error('Page overflow at '+id);
      const containers = all('#stage, .lesson-body, .visual, .notes, .question-box, .frame');
      row.scroll = Math.max(row.scroll, document.documentElement.scrollHeight - innerHeight,
        ...containers.map(el => el.scrollHeight - el.clientHeight));
      const count = clean(stage).split(/\s+/).filter(Boolean).length;
      row.words = Math.max(row.words, count);
      for (const el of all('#stage svg text')) {
        const m = el.getScreenCTM();
        if (!el.getClientRects().length || !m || !el.textContent.trim()) continue;
        const size = parseFloat(getComputedStyle(el).fontSize) * Math.hypot(m.c,m.d);
        if (size > 1 && (!row.small || size < row.small)) row.small = Math.round(size*10)/10;
      }
      for (const [tag, name] of [['table','表格'],['img','图片'],['svg','矢量图'],['canvas','画布'],['pre','代码'],['select,input,[data-pick]','可调参数'],['audio,[data-play],[data-audio],[data-sound-play]','音频']]) {
        if ($(tag.split(',').map(t => '#stage '+t).join(','))) types.add(name);
      }
    };
    let preceding = [];
    do {
      await measure();
      // In the sorting trace, a result row already occurs in the input table.
      // The text diff alone misses it. Read the growing result after the prediction.
      const sorted = row.steps.length && clean($('.frame .q8-side > :last-child')).replace(/[\s·—]+$/, '');
      const note = sorted || clean($('.frame-note, .frame .q8-ask')) || clean($('.frame .prompt, .frame .ask, .frame p:last-of-type')) ||
        clean($('.notes')) || clean($('.visual p:last-of-type')) || clean($('.visual')) || clean($('#stage p'));
      const now = clean($('.frame')).split('\n');
      const changes = now.filter(line => !preceding.includes(line) && line.length>1).join(' · ');
      row.steps.push(((row.steps.length && row.steps.includes(note.slice(0,260)) && changes) ? changes : note).slice(0,260));
      preceding = now;
      if ($('#stage .exam')) {
        const q = row.question = {source:clean($('.exam-meta span')),marks:parseInt(clean($('.exam-meta b'))),
          prompt:clean($('.question-text')), images:[]};
        for (const phase of [1,2]) {
          if ($('#stage [data-original]')) {
            $('#stage [data-original]').click();
            const pics = await load('#source-sheets img');
            if (!pics.length) throw Error('No source images '+id);
            q.images.push(pics.map(img => img.getAttribute('src')));
            $('#source').close();
          }
          $('#stage [data-phase="'+phase+'"]').click();
          await measure();
          if (phase===1) q.points = all('.question-box li').map(clean);
          else {
            q.sample = clean($('.sample'));
            q.diagram = !!$('.question-box svg,.question-box img,.question-box canvas');
          }
        }
        $('#stage [data-phase="0"]').click();
      }
      if (row.steps.length > 150) throw Error('No forward progress at '+id);
      if (id===links.at(-1)[0] && !$('#next').textContent.includes('step')) break;
      $('#next').click();
    } while ((location.hash.slice(1) || 'opening') === id);
    row.media = [...types];
    result.push(row);
  }
  return result;
}

function assign(section, rows) {
  const group = lessons.filter(l => l.section === section);
  const firstPapers = group.flatMap(l=>l.pastPaperQuestions);
  let serial = 0;
  for (const [index,row] of rows.entries()) {
    const paper = row.question?.images.length;
    const sourceId = paper && (section===1 ? firstPapers[serial++].id :
      group.flatMap(l=>l.pastPaperSlides || []).find(p=>p.id===row.id)?.sourceId);
    let owner, record;
    for (const l of group) {
      const found = paper ? l.pastPaperQuestions.find(q=>q.id===sourceId) :
        (row.question ? l.practice : l.knowledgeUnits).find(q=>q.id===row.id);
      if (found) { owner=l; record=found; break; }
    }
    if (row.id==='opening') owner = group[0];
    if (row.id==='one-byte-revisited') owner = group.at(-1);
    assert.ok(owner, 'Unmapped '+section+' '+row.id);
    // A source may span several slides, each with its own objectives and marks.
    if (paper) record=owner.pastPaperSlides?.find(q=>q.id===row.id && q.marks) ?? record;
    Object.assign(row,{s:section,n:index+1,l:owner.sequenceIndex, goals:record?.objectiveIds || []});
    if (row.question) {
      const q=row.question;
      q.code=record.sourceId??record.id;
      q.command=record.commandWord;
      assert.equal(q.marks,record.marks,record.id);
      assert.ok(q.points.length && (q.sample || q.diagram),row.id);
      assert.equal(q.images.length,paper ? 2:0);
    }
  }
}

try {
  for (const [view,viewport] of sizes.entries()) {
    const context = await browser.newContext({ offline:true, viewport });
    for (let s=1;s<=8;s++) {
      const page=await context.newPage();
      const base=new URL('web/course-v3/section-'+s+'/',site);
      page.on('request', r=>{ if (!r.url().startsWith(base.href) && !/^(data|blob):/.test(r.url())) failures.push(r.url()); });
      page.on('pageerror', e=>failures.push(e.message));
      page.on('requestfailed', r=>failures.push(r.url()));
      await page.goto(new URL('index.html',base).href);
      const rows=await page.evaluate(inspectChapter);
      assign(s,rows);
      if (!view) pages.push(...rows);
      else {
        const first=pages.filter(p=>p.s===s);
        assert.deepEqual(rows.map(p=>[p.id,p.steps.length,p.question?.marks]),first.map(p=>[p.id,p.steps.length,p.question?.marks]));
        rows.forEach((p,i)=>Object.assign(first[i],{mobileScroll:p.scroll,mobileSmall:p.small}));
      }
      console.log(viewport.width, 'S'+s, rows.length, 'pages', rows.reduce((a,p)=>a+p.steps.length+(p.question?2:0),0),'states');
      await page.close();
    }
    await context.close();
  }
  const page=await browser.newPage({offline:true});
  page.on('pageerror', e=>failures.push(e.message));
  page.on('requestfailed', r=>failures.push(r.url()));
  await page.goto(new URL(lessons[47].route,site).href);
  const raw = await page.evaluate(()=>[...document.querySelectorAll('.practice-question,.exam-question')].map(el=>{
    const text=selector=>[...el.querySelectorAll(selector)].map(e=>e.cells ?
      Array.from(e.cells, cell=>cell.textContent.trim()).join(' | ') : e.textContent.trim()).join('\n');
    const exam=el.classList.contains('exam-question');
    return {id:el.dataset.questionId,title:text(exam?'h3':'.question-prompt'),anchor:el.id || 'practice',
      material:exam?'':text(':scope > .question-code p, :scope > .question-code pre, :scope > .material-table h4, :scope > .material-table tr'),
      error:exam?'':text('.common-error'),
      sample:text(exam?'[data-exam-role="solution"] p, [data-exam-role="solution"] pre, [data-exam-role="solution"] tr':'details li'),
      points:text('[data-exam-role="marking-explanation"] p'),diagram:!!el.querySelector('svg')};
  }));
  const r=lessons[47];
  for (const item of raw) {
    const q=[...r.practice,...r.optionalPractice,...r.pastPaperQuestions].find(x=>x.id===item.id);
    assert.ok(q,item.id);
    const s = Number(q.objectiveIds[0].match(/^S(\d+)/)[1]);
    review.push({...item,s,command:q.commandWord,marks:q.marks,
      source:q.sourceRef,optional:r.optionalPractice.includes(q)});
  }
} finally { await browser.close(); }
assert.deepEqual(failures,[]);
assert.equal(review.length,36);
assert.equal(pages.length,823);
assert.equal(Object.keys(objectives).length,328);
assert.equal(pages.filter(p=>p.question).length,255);
assert.equal(pages.flatMap(p=>p.question?.images.flat() || []).length,416);
const hash=createHash('sha256').update(contract).digest('hex');
const target=new URL('../course-data.js',import.meta.url);
const data='// Generated from published English lessons by teacher/tools/capture.mjs.\nwindow.teacherCourse = '+
  JSON.stringify({hash,entries,objectives,pages,review})+';\n';
if(process.argv[2]){
  assert.ok(readFileSync(target,'utf8')===data,'The offline pages differ from the teaching snapshot');
  console.log('All 823 pages, 416 source images and 36 review questions match.');
}else writeFileSync(target,data);
