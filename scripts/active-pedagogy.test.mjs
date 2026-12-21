// Audit current teaching and assessment evidence in presentation order, without an archived deck.
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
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
