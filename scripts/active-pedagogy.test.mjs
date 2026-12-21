// Audit current teaching and assessment evidence in presentation order, without an archived deck.
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {courseV3Lessons} from './active-course.mjs';
import {courseReleaseSources} from './course-v3-release-sources.mjs';
import {renderChecks} from './active-checks.mjs';

const read = path => readFileSync(new URL('../'+path,import.meta.url));
const contract=JSON.parse(read('scripts/course-v3-contract.json'));
const active=contract.lessons.slice(0,47);
test('Published lessons and resources still match the source and extract register',()=>{
  assert.equal(contract.lessons.length,93);
  for(const lesson of contract.lessons.filter(l=>l.sequenceIndex!==48)) {
    const live=courseV3Lessons[lesson.sequenceIndex-1].contract;
    assert.deepEqual(lesson,JSON.parse(JSON.stringify(live)),lesson.lessonKey);
  }
  assert.ok(courseReleaseSources(contract).questions.length);
  for(const {path,sha256} of contract.assets)
    assert.equal(createHash('sha256').update(read(path)).digest('hex'),sha256,path);
});

test('Every Paper 1 objective is taught before its first check in the live deck or worksheet',async()=>{
  const evidence=new Map();
  let slides=0,questions=0,checks=0,extra=0;
  for(let section=1;section<=8;section++) {
    const adapter=await import(`./course-v3-section${section}-deck-contract.mjs`);
    const deck=adapter[`readSection${section}Deck`]();
    const order=new Map(deck.map((p,i)=>[p.id,i]));
    assert.equal(order.size,deck.length);
    slides+=order.size+(order.has('opening')?0:1);
    const chapter=active.filter(l=>l.section===section);
    const path=`web/course-v3/section-${section}/`;
    assert.match(String(read(path+'index.html')),/href="checks\.html"/);
    assert.equal(String(read(path+'checks.html')),renderChecks(section,active));
    for(const {id} of chapter.flatMap(l=>l.objectives)){
      if(!evidence.has(id)) evidence.set(id,{teach:[],task:[],worksheet:[]});
    }
    const record=(id,kind,ids)=>{
      assert.ok(order.has(id),section+'/'+id);
      for(const goal of ids){
        assert.ok(goal.startsWith('S'+section+'.') && evidence.has(goal),goal);
        evidence.get(goal)[kind].push(order.get(id));
      }
    };
    for(const l of chapter){
      for(const u of l.knowledgeUnits) record(u.id,'teach',u.objectiveIds);
      for(const task of l.practice) {
        questions++;
        record(task.id,'task',task.objectiveIds);
      }
      for(const paper of l.pastPaperQuestions){
        const parts=l.pastPaperSlides?.filter(p=>p.sourceId===paper.id)
          ?? deck.filter(p=>p.paper===paper.id);
        assert.ok(parts.length,paper.id);
        for(const part of parts){
          questions++;
          record(part.id,'task',part.objectiveIds??paper.objectiveIds);
        }
      }
      for (const row of l.independentChecks) {
        assert.ok(row.prompt.trim() && !('answer' in row));
        checks++;
        if(row.objective) {
          record(row.after,'worksheet',[row.objective]);
          extra++;
        }
      }
    }
  }
  for(const [id,{teach,task,worksheet}] of evidence){
    assert.ok(teach.length && (task.length||worksheet.length),'Missing evidence for '+id);
    assert.ok(Math.min(...teach)<Math.min(...task),'Premature assessment of '+id);
    for(const page of worksheet) assert.ok(teach.includes(page),id+' review link');
  }
  assert.equal(new Set([...evidence.keys()].map(id=>id.split('.A')[0])).size,84);
  assert.equal(evidence.size,328);
  assert.deepEqual({slides,questions,checks,extra},{slides:823,questions:255,checks:68,extra:43});
});

test('Paper 1 review supplies the logic task before the folded check and keeps the RLE row separate',()=>{
  const review=courseV3Lessons[47];
  const unit=review.units.find(u=>u.syllabusId==='REVIEW-1-3');
  const prompt=unit.teachingBlocks.find(b=>b.text?.includes('Z = (NOT P OR Q) XOR (R NOR Q)'));
  assert.ok(prompt);
  const html=read('web/course-v3/lesson-048/index.html').toString();
  const question=html.indexOf(prompt.text);
  const reveal=html.indexOf('<details class="unit-extension">',question);
  assert.ok(question>=0 && reveal>question);
  const table=unit.extensions[0].materials[0];
  const rows=Array.from({length:8},(_,i)=>{
    const [p,q,r]=i.toString(2).padStart(3,'0').split('').map(Number);
    const left=Number(!p||q),right=Number(!(r||q));
    return [p,q,r,left,right,left^right].map(String);
  });
  assert.deepEqual(table.rows,rows);
  assert.match(review.practice[1].prompt,/separate monochrome row of 18 pixels, one bit per pixel/);
  assert.match(review.practice[1].answerPoints.at(-1),/27 bits.*9 bits/);
});

test('The review opens on a task and every practice shortcut keeps its whole-lesson number',()=>{
  const review=courseV3Lessons[47];
  const html=read(contract.lessons[47].route).toString();
  const entry=read('web/course-v3/index.html').toString().split('href="lesson-048/index.html"')[1].split('</a>')[0];
  assert.match(entry,/REV-P1 · Sections 1–8/);
  assert.ok(entry.includes(review.guidingQuestion));
  assert.match(html,/<details class="diagnostic" open>.*<details><summary>Check your answer/);
  assert.ok(html.indexOf('id="lesson-contents"')<html.indexOf('<details class="objective-ledger">'));
  for(const [index,unit] of review.units.entries()){
    assert.ok(html.includes(`href="#unit-${index+1}"`) && html.includes(`id="unit-${index+1}"`));
    const links=(unit.teachingBlocks??[]).flatMap(b=>b.practiceLinks??[]);
    if(index===1 || index===2)assert.equal(links.length,index===1?4:3);
    for(const [id,topic] of links){
      const core=review.practice.some(q=>q.id===id);
      const tasks=core?review.practice:review.optionalPractice;
      const n=tasks.findIndex(q=>q.id===id);
      assert.ok(tasks[n].objectiveIds.some(o=>unit.objectiveIds.includes(o)),id);
      const label=(core?'Core ':'Optional ')+(n+1);
      assert.ok(html.includes(`href="#${id}">${label} · ${topic}</a>`));
      assert.ok(html.includes(`<article class="practice-question" id="${id}"`));
      const card=html.split(`<article class="practice-question" id="${id}"`)[1].split('</article>')[0];
      assert.ok(card.includes(`<span>${label} · Command word:`));
    }
  }
});

test('The file lab models writing digits before students save the two totals',()=>{
  const html=read('web/resources/practical-labs/index.html').toString();
  const example=html.indexOf('writer.write(Integer.toString(count));\nwriter.newLine();');
  assert.ok(example>html.indexOf('id="files"') && example<html.indexOf('Delayed transfer check'));
});

const runtime=process.env.AS9618_PLAYWRIGHT_MODULE;
test('Review bookmarks and filtered practice lead to the same unanswered task',
  {skip:!runtime && 'Set AS9618_PLAYWRIGHT_MODULE to check lesson 048 offline.'},async t=>{
    const {chromium}=createRequire(import.meta.url)(runtime);
    const browser=await chromium.launch({channel:'chrome'});
    t.after(()=>browser.close());
    const url=new URL('../'+contract.lessons[47].route,import.meta.url).href;
    for(const viewport of [{width:1280,height:720},{width:390,height:844}]){
      const page=await browser.newPage({offline:true,viewport,reducedMotion:'reduce'});
      page.setDefaultTimeout(5000);
      await page.goto(url+'#unit-2');
      await page.click('[data-classroom-toggle]');
      assert.equal(await page.inputValue('#classroom-unit'),'1');
      for(const [unit,core,optional,target] of [[2,1,3,'REV-P1-S2-HARDWARE'],[3,2,1,'REV-P1-S3-MEMORY']]){
        await page.selectOption('#classroom-unit',String(unit-1));
        await page.click('[data-unit-stage="visual-and-core"]');
        await page.click(`#unit-${unit} a[href="#${target}"]`);
        await page.locator('#'+target).waitFor();
        assert.equal(await page.locator('.practice-stack .practice-question:visible').count(),core);
        assert.equal(await page.locator('.optional-practice .practice-question:visible').count(),optional);
        assert.equal(await page.locator('.practice-question details[open]').count(),0);
        const top=await page.locator('#'+target+' header').evaluate(h=>h.getBoundingClientRect().top);
        assert.ok(top>=await page.locator('.site-header').evaluate(h=>h.getBoundingClientRect().bottom));
      }
      await page.reload();
      await page.click('[data-classroom-toggle]');
      assert.equal(await page.inputValue('#classroom-unit'),'2');
      assert.ok(await page.locator('#REV-P1-S3-MEMORY').isVisible());
      await page.close();
    }
  });
